import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const cookie = "stockroom_editor";
const lifetime = 8 * 60 * 60;

function signature(password, expiry) {
  return createHmac("sha256", password).update(`stockroom-editor:${expiry}`).digest("hex");
}

function digest(value) {
  return createHash("sha256").update(value).digest();
}

export function validPassword(candidate, password) {
  return typeof candidate === "string" && candidate.length <= 256 && Boolean(password) &&
    timingSafeEqual(digest(candidate), digest(password));
}

export function authenticated(request, password) {
  if (!password) return false;
  const raw = request.headers.get("cookie")?.split(";").map((item) => item.trim()).find((item) => item.startsWith(cookie + "="));
  const match = raw?.slice(cookie.length + 1).match(/^(\d{10,12})\.([a-f0-9]{64})$/);
  if (!match || Number(match[1]) <= Date.now() / 1000) return false;
  return timingSafeEqual(Buffer.from(match[2], "hex"), Buffer.from(signature(password, match[1]), "hex"));
}

export function editorCookie(request, password, active) {
  const expiry = Math.floor(Date.now() / 1000) + lifetime;
  const value = active ? `${expiry}.${signature(password, expiry)}` : "";
  const url = new URL(request.url);
  const secure = url.protocol === "https:" || process.env.VERCEL === "1";
  return `${cookie}=${value}; Path=/api/stockroom; HttpOnly; SameSite=Strict; Max-Age=${active ? lifetime : 0}${secure ? "; Secure" : ""}`;
}
