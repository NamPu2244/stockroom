import { Pool } from "pg";
import { createStore, problem } from "./store.js";

let store;

export function productionStore() {
  if (store) return store;

  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!connectionString) throw problem(503, "database-unconfigured");
  const pool = new Pool({ connectionString, max: 3, connectionTimeoutMillis: 5000, idleTimeoutMillis: 10000 });
  pool.on("error", (error) => console.error("Stockroom database connection", error.code ?? error.name));

  store = createStore({
    query: (sql, params) => pool.query(sql, params),
    async transaction(action) {
      const client = await pool.connect();
      let failure;
      try {
        await client.query("BEGIN");
        const result = await action(client);
        await client.query("COMMIT");
        return result;
      } catch (error) {
        try {
          await client.query("ROLLBACK");
        } catch (rollbackError) {
          failure = rollbackError;
        }
        throw error;
      } finally {
        client.release(failure);
      }
    },
  });

  return store;
}
