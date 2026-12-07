export const bannerStorageKey = "stockroom.banner.v1";

export const defaultBanner = {
  title: "ภาพรวมสต็อก",
  description: "เช็กของในร้านและดูว่าต้องซื้ออะไรเพิ่ม",
  photoId: null,
};

export function readBanner() {
  const stored = localStorage.getItem(bannerStorageKey);
  if (stored === null) return defaultBanner;

  const banner = JSON.parse(stored);
  if (typeof banner?.title !== "string" || typeof banner.description !== "string") throw new Error("invalid-banner");
  return { ...banner, photoId: typeof banner.photoId === "string" ? banner.photoId : null };
}

export function updateBanner(values, photoId) {
  const current = readBanner();
  const next = { ...current, ...values };
  if (photoId !== undefined) next.photoId = photoId;
  localStorage.setItem(bannerStorageKey, JSON.stringify(next));
  return { current, next };
}
