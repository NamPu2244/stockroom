const imageTypes = ["image/jpeg", "image/png", "image/webp"];
export const imageAccept = imageTypes.join(",");
export const maxImageMB = 15;
let databasePromise;

function openDatabase() {
  databasePromise ??= new Promise((resolve, reject) => {
    const request = indexedDB.open("stockroom.media", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("images");
    request.onsuccess = () => {
      const database = request.result;
      database.onversionchange = () => {
        database.close();
        databasePromise = undefined;
      };
      resolve(database);
    };
    request.onerror = () => reject(request.error);
  }).catch((error) => {
    databasePromise = undefined;
    throw error;
  });
  return databasePromise;
}

async function withImages(mode, makeRequest) {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction("images", mode);
    const request = makeRequest(transaction.objectStore("images"));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = () => reject(transaction.error ?? request.error ?? new Error("image-storage"));
  });
}

export function readImage(id) {
  return withImages("readonly", (images) => images.get(id));
}

export async function discardImage(id) {
  if (!id) return;
  try {
    await withImages("readwrite", (images) => images.delete(id));
  } catch {
    // A cleanup failure must not undo a successful inventory update.
  }
}

// An undefined draft leaves the current reference alone. Null explicitly removes it.
export async function saveWithImage(draft, saveRecord) {
  if (draft === undefined) {
    saveRecord(undefined);
    return;
  }

  const id = draft ? crypto.randomUUID() : null;
  if (id) await withImages("readwrite", (images) => images.add(draft, id));

  try {
    const oldId = saveRecord(id);
    if (oldId !== id) await discardImage(oldId);
  } catch (error) {
    await discardImage(id);
    throw error;
  }
}

export async function prepareImage(file, maxEdge) {
  const supported = imageTypes.includes(file.type) || (!file.type && /\.(jpe?g|png|webp)$/i.test(file.name));
  if (!supported) throw new Error("เลือกไฟล์รูป JPG, PNG หรือ WebP");
  if (file.size > maxImageMB * 1024 * 1024) throw new Error(`รูปต้องมีขนาดไม่เกิน ${maxImageMB} MB`);

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const resized = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.86));
    if (!resized) throw new Error("image-encoding");
    return resized;
  } catch {
    throw new Error("เปิดรูปนี้ไม่ได้ ลองเลือกไฟล์รูปอื่น");
  } finally {
    bitmap?.close();
  }
}
