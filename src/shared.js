import { readBanner, bannerStorageKey } from "./banner.js";
import { readProducts, storageKey } from "./inventory.js";
import { prepareImage, readImage } from "./images.js";

const endpoint = "/api/stockroom";

const errors = {
  "database-unconfigured": "ยังไม่ได้เชื่อมฐานข้อมูลกลางของร้าน",
  "editor-unconfigured": "ยังไม่ได้ตั้งรหัสผู้ดูแลใน Vercel",
  "storage-unavailable": "เชื่อมข้อมูลกลางไม่ได้ โปรดลองอีกครั้ง",
  "conflict": "มีคนแก้ข้อมูลกลางแล้ว โปรดปิดหน้าต่างและเปิดรายการอีกครั้ง",
  "login": "รหัสผู้ดูแลไม่ถูกต้อง",
  "unauthorized": "โปรดเข้าสู่โหมดจัดการอีกครั้ง",
  "missing": "รายการนี้ถูกนำออกจากข้อมูลกลางแล้ว",
  "quantity": "จำนวนสินค้านี้เกินช่วงที่ระบบรองรับ",
  "invalid-image": "ใช้รูปนี้ไม่ได้ ลองเลือกรูปอื่นที่ไฟล์เล็กลง",
  "invalid-fields": "ข้อมูลไม่ถูกต้อง โปรดตรวจฟอร์มแล้วลองอีกครั้ง",
  "invalid-import": "ข้อมูลเดิมบางรายการนำเข้าไม่ได้",
  "import-closed": "ระบบกลางมีข้อมูลแล้ว จึงปิดการนำเข้าครั้งแรก",
  "import-image-missing": "ไม่พบรูปเดิมบางรูปในเบราว์เซอร์นี้ ข้อมูลกลางยังไม่ได้เปลี่ยน",
  "body-limit": "รายการที่ส่งมีขนาดเกินที่ระบบรองรับ",
};

export function apiError(code) {
  return Object.assign(new Error(errors[code] ?? errors["storage-unavailable"]), { code });
}

export const photoUrl = (id) => id ? `${endpoint}?photo=${encodeURIComponent(id)}` : null;

async function call(input, signal) {
  try {
    const response = await fetch(endpoint, input ? {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input), signal,
    } : { cache: "no-store", signal });
    const result = await response.json();
    if (!response.ok) throw apiError(result.error);
    return result;
  } catch (error) {
    if (error.code || error.name === "AbortError") throw error;
    throw apiError("storage-unavailable");
  }
}

export const readShared = (signal) => call(null, signal);
export const sendShared = (input) => call(input);

export async function encodePhoto(blob) {
  if (!blob) return blob;
  const body = blob.size > 2 * 1024 * 1024 ? await prepareImage(new File([blob], "stockroom-image", { type: blob.type }), 1280) : blob;
  if (body.size > 2 * 1024 * 1024) throw apiError("invalid-image");
  const encoded = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",", 2)[1]);
    reader.onerror = () => reject(apiError("invalid-image"));
    reader.readAsDataURL(body);
  });
  return { mime: body.type, data: encoded };
}

export function legacyInventory() {
  try {
    const products = localStorage.getItem(storageKey) === null ? [] : readProducts().filter((product) => !product.sample);
    const customBanner = localStorage.getItem(bannerStorageKey) !== null;
    if (!products.length && !customBanner) return null;
    return { products, banner: readBanner(), customBanner };
  } catch {
    return null;
  }
}

export async function importLegacy(legacy, onProgress) {
  const batch = crypto.randomUUID();

  async function stage(record) {
    if (!record.photoId) return { ...record, photoId: null };
    const blob = await readImage(record.photoId).catch(() => null);
    if (!blob) throw apiError("import-image-missing");
    const { id } = await sendShared({ action: "stage-photo", batch, photo: await encodePhoto(blob) });
    return { ...record, photoId: id };
  }

  const products = [];
  for (const product of legacy.products) {
    products.push(await stage(product));
    onProgress(products.length);
  }
  const banner = await stage(legacy.banner);
  return sendShared({ action: "import", revision: 0, batch, products, banner });
}
