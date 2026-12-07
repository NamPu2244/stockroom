export const storageKey = "stockroom.inventory.v1";
export const maxQuantity = 999999999;
export const tones = ["violet", "green", "peach", "blue", "rose"];
export const statusLabels = { ready: "พร้อมขาย", low: "ใกล้หมด", out: "หมดสต็อก" };
export const locale = new Intl.NumberFormat("th-TH");
const thaiOrder = new Intl.Collator("th");

const sampleProducts = [
  { id: "sample-coffee", name: "กาแฟคั่วกลาง", sku: "CF-001", quantity: 18, minimum: 8, unit: "ถุง", icon: "coffee", tone: "peach", sample: true },
  { id: "sample-milk", name: "นมโอ๊ต", sku: "MK-002", quantity: 4, minimum: 10, unit: "กล่อง", icon: "milk", tone: "green", sample: true },
  { id: "sample-syrup", name: "น้ำเชื่อมวานิลลา", sku: "SY-003", quantity: 12, minimum: 5, unit: "ขวด", icon: "bottle", tone: "violet", sample: true },
  { id: "sample-cup", name: "แก้วกระดาษ 12 ออนซ์", sku: "PK-004", quantity: 0, minimum: 25, unit: "ใบ", icon: "cup", tone: "blue", sample: true },
  { id: "sample-chocolate", name: "ช็อกโกแลตผง", sku: "CH-005", quantity: 8, minimum: 5, unit: "ถุง", icon: "box", tone: "rose", sample: true },
  { id: "sample-tea", name: "ชาเขียวมัทฉะ", sku: "MT-006", quantity: 3, minimum: 6, unit: "ถุง", icon: "leaf", tone: "green", sample: true },
  { id: "sample-lid", name: "ฝาแก้ว 12 ออนซ์", sku: "PK-007", quantity: 36, minimum: 15, unit: "ชิ้น", icon: "lid", tone: "blue", sample: true },
  { id: "sample-tissue", name: "กระดาษทิชชู", sku: "SP-008", quantity: 21, minimum: 10, unit: "แพ็ก", icon: "tissue", tone: "violet", sample: true },
];

export function isQuantity(value) {
  return Number.isInteger(value) && value >= 0 && value <= maxQuantity;
}

function isProduct(item) {
  return item && typeof item.id === "string" && typeof item.name === "string" && item.name.trim() &&
    typeof item.sku === "string" && typeof item.unit === "string" && item.unit.trim() &&
    isQuantity(item.quantity) && isQuantity(item.minimum);
}

export function readProducts() {
  const stored = localStorage.getItem(storageKey);
  if (stored === null) return sampleProducts.slice();
  const parsed = JSON.parse(stored);
  if (!Array.isArray(parsed) || !parsed.every(isProduct)) throw new Error("Invalid inventory data");
  return parsed;
}

export function statusOf(product) {
  if (product.quantity === 0) return "out";
  return product.quantity < product.minimum ? "low" : "ready";
}

export function shoppingProducts(products) {
  return products.filter((product) => product.quantity < product.minimum).sort((first, second) =>
    Number(first.quantity > 0) - Number(second.quantity > 0) ||
    (second.minimum - second.quantity) - (first.minimum - first.quantity) ||
    thaiOrder.compare(first.name, second.name),
  );
}

export function updateProducts(change) {
  const next = change(readProducts());
  localStorage.setItem(storageKey, JSON.stringify(next));
  return next;
}

export function saveProduct(products, id, values) {
  if (!id) {
    return [{ id: crypto.randomUUID(), ...values, tone: tones[products.length % tones.length] }, ...products];
  }

  if (!products.some((product) => product.id === id)) throw new Error("missing");
  return products.map((product) => product.id === id ? { ...product, ...values, sample: false } : product);
}

export function receiveProduct(products, id, amount) {
  const current = products.find((product) => product.id === id);
  if (!current) throw new Error("missing");
  const quantity = current.quantity + amount;
  if (!isQuantity(quantity)) throw new Error("quantity");
  return products.map((product) => product.id === id ? { ...product, quantity, sample: false } : product);
}
