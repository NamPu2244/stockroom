import { randomUUID } from "node:crypto";
import { defaultBanner } from "../src/banner.js";

export function problem(status, code) {
  return Object.assign(new Error(code), { status });
}

function snapshot(row) {
  return { ...row.data, revision: row.revision };
}

export function createStore(database) {
  let setup;
  function ensureTables() {
    setup ??= database.transaction(async (tx) => {
      await tx.query("SELECT pg_advisory_xact_lock(819531462)");
      await tx.query(`
        CREATE TABLE IF NOT EXISTS stockroom_state (
          id integer PRIMARY KEY CHECK (id = 1),
          revision integer NOT NULL DEFAULT 0,
          data jsonb NOT NULL
        )
      `);
      await tx.query(`
        CREATE TABLE IF NOT EXISTS stockroom_photos (
          id uuid PRIMARY KEY,
          mime text NOT NULL,
          body bytea NOT NULL,
          import_id uuid,
          created_at timestamptz NOT NULL DEFAULT now()
        )
      `);
      await tx.query(
        "INSERT INTO stockroom_state (id, data) VALUES (1, $1) ON CONFLICT DO NOTHING",
        [JSON.stringify({ products: [], banner: defaultBanner })],
      );
    }).catch((error) => {
      setup = undefined;
      throw error;
    });
    return setup;
  }

  async function addPhoto(tx, photo, batch = null) {
    const id = randomUUID();
    await tx.query(
      "INSERT INTO stockroom_photos (id, mime, body, import_id) VALUES ($1, $2, $3, $4)",
      [id, photo.mime, photo.body, batch],
    );
    return id;
  }

  return {
    async read() {
      await ensureTables();
      const { rows } = await database.query("SELECT revision, data FROM stockroom_state WHERE id = 1");
      return snapshot(rows[0]);
    },

    async photo(id) {
      await ensureTables();
      const { rows } = await database.query("SELECT mime, body FROM stockroom_photos WHERE id = $1 AND import_id IS NULL", [id]);
      return rows[0];
    },

    async stage(batch, photo) {
      await ensureTables();
      return database.transaction(async (tx) => {
        const { rows } = await tx.query("SELECT revision FROM stockroom_state WHERE id = 1 FOR UPDATE");
        if (rows[0].revision !== 0) throw problem(409, "import-closed");
        await tx.query("DELETE FROM stockroom_photos WHERE import_id IS NOT NULL AND created_at < now() - interval '1 day'");
        return addPhoto(tx, photo, batch);
      });
    },

    async change(revision, change) {
      await ensureTables();
      return database.transaction(async (tx) => {
        const { rows } = await tx.query("SELECT revision, data FROM stockroom_state WHERE id = 1 FOR UPDATE");
        const current = rows[0];
        if (revision !== current.revision) throw problem(409, "conflict");

        const media = {
          async replace(photo, previous) {
            if (photo === undefined) return previous ?? null;
            const id = photo === null ? null : await addPhoto(tx, photo);
            if (previous) await tx.query("DELETE FROM stockroom_photos WHERE id = $1 AND import_id IS NULL", [previous]);
            return id;
          },

          async publishImport(batch, ids) {
            const result = await tx.query(
              "UPDATE stockroom_photos SET import_id = NULL WHERE import_id = $1 AND id = ANY($2::uuid[]) RETURNING id",
              [batch, ids],
            );
            if (result.rows.length !== ids.length) throw problem(400, "invalid-import");
            await tx.query("DELETE FROM stockroom_photos WHERE import_id IS NOT NULL");
          },
        };

        const data = await change(current.data, media);
        const updated = await tx.query(
          "UPDATE stockroom_state SET data = $1, revision = revision + 1 WHERE id = 1 RETURNING revision, data",
          [JSON.stringify(data)],
        );
        return snapshot(updated.rows[0]);
      });
    },
  };
}
