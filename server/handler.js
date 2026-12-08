import { randomUUID } from "node:crypto";
import { isQuantity, receiveProduct, saveProduct, tones } from "../src/inventory.js";
import { problem } from "./store.js";
import { authenticated, editorCookie, validPassword } from "./session.js";

const uuidPattern = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;
const maxImageBytes = 2 * 1024 * 1024;

function json(value, status = 200, headers = {}) {
  return Response.json(value, {
    status, headers: { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", ...headers },
  });
}

function text(value, max, required = false) {
  if (typeof value !== "string" || value.length > max || (required && !value.trim())) throw problem(400, "invalid-fields");
  return value.trim();
}

function productFields(product = {}) {
  if (!product || !isQuantity(product.quantity) || !isQuantity(product.minimum)) throw problem(400, "invalid-fields");
  return {
    name: text(product.name, 100, true), sku: text(product.sku ?? "", 40), unit: text(product.unit, 24, true),
    quantity: product.quantity, minimum: product.minimum,
  };
}

function bannerFields(banner = {}) {
  if (!banner) throw problem(400, "invalid-fields");
  return { title: text(banner.title, 80, true), description: text(banner.description ?? "", 240) };
}

function parsePhoto(value) {
  if (value === undefined || value === null) return value;
  const { mime, data } = value;
  if (typeof data !== "string" || data.length > Math.ceil(maxImageBytes / 3) * 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) {
    throw problem(400, "invalid-image");
  }
  const body = Buffer.from(data, "base64");
  const imageIsValid = (mime === "image/png" && body.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") ||
    (mime === "image/jpeg" && body.subarray(0, 3).toString("hex") === "ffd8ff") ||
    (mime === "image/webp" && body.subarray(0, 4).toString() === "RIFF" && body.subarray(8, 12).toString() === "WEBP");
  if (!imageIsValid || body.length > maxImageBytes) throw problem(400, "invalid-image");
  return { mime, body };
}

function importId(value) {
  if (typeof value !== "string" || !uuidPattern.test(value)) throw problem(400, "invalid-import");
  return value;
}

function existingProduct(products, id) {
  const row = products.find((product) => product.id === id);
  if (!row) throw problem(404, "missing");
  return row;
}

async function updateState(current, media, input) {
  switch (input.action) {
    case "save-product": {
      const fields = productFields(input.product);
      const previous = input.id ? existingProduct(current.products, input.id) : null;
      const photoId = await media.replace(parsePhoto(input.photo), previous?.photoId);
      return { ...current, products: saveProduct(current.products, previous?.id, { ...fields, photoId }) };
    }
    case "receive": {
      const product = existingProduct(current.products, input.id);
      if (!isQuantity(input.amount) || input.amount === 0 || !isQuantity(product.quantity + input.amount)) {
        throw problem(400, "quantity");
      }
      return { ...current, products: receiveProduct(current.products, product.id, input.amount) };
    }
    case "delete-product": {
      const product = existingProduct(current.products, input.id);
      await media.replace(null, product.photoId);
      return { ...current, products: current.products.filter((row) => row.id !== product.id) };
    }
    case "save-banner": {
      const fields = bannerFields(input.banner);
      const photoId = await media.replace(parsePhoto(input.photo), current.banner.photoId);
      return { ...current, banner: { ...fields, photoId } };
    }
    case "import": {
      if (input.revision !== 0) throw problem(409, "import-closed");
      if (!Array.isArray(input.products)) throw problem(400, "invalid-import");
      const batch = importId(input.batch);
      const ids = [];
      function stagedPhoto(photoId) {
        if (!photoId) return null;
        const id = importId(photoId);
        ids.push(id);
        return id;
      }
      const products = input.products.map((item, index) => ({
        ...productFields(item), id: randomUUID(), tone: tones.includes(item.tone) ? item.tone : tones[index % tones.length],
        photoId: stagedPhoto(item.photoId),
      }));
      const banner = { ...bannerFields(input.banner), photoId: stagedPhoto(input.banner?.photoId) };
      await media.publishImport(batch, ids);
      return { products, banner };
    }
    default:
      throw problem(400, "invalid-action");
  }
}

export function createHandler(getStore, getPassword = () => process.env.STOCKROOM_ADMIN_PASSWORD) {
  return async function handleRequest(request) {
    try {
      const url = new URL(request.url);
      const password = getPassword();
      const editorEnabled = typeof password === "string" && password.length >= 24;
      const canEdit = editorEnabled && authenticated(request, password);

      if (request.method === "GET") {
        if (url.searchParams.has("photo")) {
          const id = url.searchParams.get("photo");
          if (!uuidPattern.test(id)) return json({ error: "missing" }, 404);
          const photo = await getStore().photo(id);
          if (!photo) return json({ error: "missing" }, 404);
          return new Response(photo.body, {
            headers: { "Content-Type": photo.mime, "Cache-Control": "private, max-age=3600", "X-Content-Type-Options": "nosniff" },
          });
        }
        return json({ ...await getStore().read(), canEdit, editorEnabled });
      }

      if (request.method !== "POST") return json({ error: "method" }, 405, { Allow: "GET, POST" });
      if ((request.headers.has("origin") && request.headers.get("origin") !== url.origin) ||
          request.headers.get("sec-fetch-site") === "cross-site") return json({ error: "forbidden" }, 403);
      if (!request.headers.get("content-type")?.startsWith("application/json")) return json({ error: "invalid-fields" }, 415);
      let input;
      try {
        const body = await request.text();
        if (body.length > 3_900_000) return json({ error: "body-limit" }, 413);
        input = JSON.parse(body);
        if (!input || typeof input !== "object") throw new Error("invalid-json");
      } catch {
        return json({ error: "invalid-fields" }, 400);
      }

      if (input.action === "login") {
        if (!editorEnabled) return json({ error: "editor-unconfigured" }, 503);
        if (!validPassword(input.password, password)) return json({ error: "login" }, 401);
        return json({ canEdit: true }, 200, { "Set-Cookie": editorCookie(request, password, true) });
      }
      if (input.action === "logout") {
        return json({ canEdit: false }, 200, { "Set-Cookie": editorCookie(request, password, false) });
      }
      if (!canEdit) return json({ error: "unauthorized" }, 401);

      const store = getStore();
      if (input.action === "stage-photo") {
        const photo = parsePhoto(input.photo);
        if (!photo) throw problem(400, "invalid-image");
        return json({ id: await store.stage(importId(input.batch), photo) });
      }
      if (!Number.isSafeInteger(input.revision) || input.revision < 0) throw problem(400, "invalid-fields");
      const next = await store.change(input.revision, (current, media) => updateState(current, media, input));
      return json({ ...next, canEdit: true, editorEnabled: true });
    } catch (error) {
      if (error.status) return json({ error: error.message }, error.status);
      console.error("Stockroom request failed", error.code ?? error.name);
      return json({ error: "storage-unavailable" }, 503);
    }
  };
}
