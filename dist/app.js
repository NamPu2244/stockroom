"use strict";

const icons = {
  logo: '<path d="m12 2.7 8.4 4.7v9.1L12 21.3l-8.4-4.8V7.4L12 2.7Z"/><path d="m3.6 7.4 8.4 4.9 8.4-4.9M12 12.3v9M7.7 5.1l8.5 4.8"/>',
  dashboard: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  box: '<path d="M21 8.1v7.8a2 2 0 0 1-1 1.7l-7 4a2 2 0 0 1-2 0l-7-4a2 2 0 0 1-1-1.7V8.1a2 2 0 0 1 1-1.7l7-4a2 2 0 0 1 2 0l7 4a2 2 0 0 1 1 1.7Z"/><path d="m3.3 7 8.7 5 8.7-5M12 12v10M7.5 4.4l9 5.2"/>',
  "empty-box": '<rect x="3" y="6" width="18" height="15" rx="2"/><path d="M3 10h18M9 15h6M7 6V3h10v3"/>',
  basket: '<path d="M3 10h18l-2 9a2 2 0 0 1-2 1.5H7A2 2 0 0 1 5 19l-2-9Zm4 0 4-7m6 7-4-7M10 14v3m4-3v3M2 10h20"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m16 16 4.3 4.3"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  "chevron-right": '<path d="m9 6 6 6-6 6"/>',
  alert: '<path d="M10.3 4.5a2 2 0 0 1 3.4 0l7.9 13.8a1.8 1.8 0 0 1-1.5 2.7H3.9a1.8 1.8 0 0 1-1.5-2.7L10.3 4.5ZM12 9v4m0 3.7v.1"/>',
  edit: '<path d="m15.5 5.5 3 3M5 19l4-.8L20 7.3a2.1 2.1 0 0 0-3-3L6 15.2 5 19Z"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8v.1"/>',
  coffee: '<path d="M4 7h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V7Zm13 1h1.5a2.5 2.5 0 0 1 0 5H17M3 21h17M8 3v1m4-1v1"/>',
  milk: '<path d="M7 3h10v5l2 3v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9l2-3V3Zm0 5h10M5 11h14M9 15h6"/>',
  bottle: '<path d="M9 3h6v5l3 3v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-8l3-3V3Zm0 3h6M6 13h12m-12 4h12"/>',
  cup: '<path d="M3 7h18M6 7l2 14h8l2-14M6 7l1-4h10l1 4M8 13h8"/>',
  leaf: '<path d="M20 4C11 4 5 6 5 13a6 6 0 0 0 6 6c7 0 9-6 9-15ZM4 20l10-10"/>',
  lid: '<path d="M5 10a7 7 0 0 1 14 0m-16 4h18v3H3zM8 10h8"/>',
  tissue: '<rect x="3" y="10" width="18" height="10" rx="2"/><path d="M8 14h8M10 10l-2-5 7-2 2 7"/>',
};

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

const pages = {
  overview: { nav: "ภาพรวม" },
  inventory: { nav: "รายการสินค้า", description: "ค้นหา แก้ไขจำนวนคงเหลือ และตั้งขั้นต่ำของสินค้าแต่ละรายการ" },
  shopping: { nav: "รายการควรซื้อ", description: "สินค้าที่เหลือต่ำกว่าขั้นต่ำ พร้อมจำนวนที่ต้องเติมให้ถึงเกณฑ์" },
};
const statusLabels = { ready: "พร้อมขาย", low: "ใกล้หมด", out: "หมดสต็อก" };
const tones = ["violet", "green", "peach", "blue", "rose"];
const maxQuantity = 999999999;
const storageKey = "stockroom.inventory.v1";
const locale = new Intl.NumberFormat("th-TH");
const thaiOrder = new Intl.Collator("th");
const byId = (id) => document.getElementById(id);
const productDialog = byId("product-dialog");
const productForm = byId("product-form");
const receiveDialog = byId("receive-dialog");
const receiveForm = byId("receive-form");
const confirmDialog = byId("confirm-dialog");
let products = [];
let page = "overview";
let editingId = null;
let receivingId = null;
let pendingDelete = null;
let toastTimer;

function icon(name) {
  const paths = Object.hasOwn(icons, name) ? icons[name] : icons.box;
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
}

function escapeMarkup(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function isQuantity(value) {
  return Number.isInteger(value) && value >= 0 && value <= maxQuantity;
}

function isProduct(item) {
  return item && typeof item.id === "string" && typeof item.name === "string" && item.name.trim() &&
    typeof item.sku === "string" && typeof item.unit === "string" && item.unit.trim() &&
    isQuantity(item.quantity) && isQuantity(item.minimum);
}

function readProducts() {
  const stored = localStorage.getItem(storageKey);
  if (stored === null) return sampleProducts.slice();
  const parsed = JSON.parse(stored);
  if (!Array.isArray(parsed) || !parsed.every(isProduct)) throw new Error("Invalid inventory data");
  return parsed;
}

function showStorageIssue(message) {
  const notice = byId("storage-notice");
  notice.textContent = message;
  notice.hidden = !message;
  document.body.classList.toggle("storage-error", Boolean(message));
}

function loadProducts() {
  try {
    products = readProducts();
    showStorageIssue("");
  } catch {
    showStorageIssue("เปิดข้อมูลสต็อกไม่ได้ โปรดตรวจสอบว่าเบราว์เซอร์อนุญาตให้เว็บไซต์บันทึกข้อมูล");
  }
}

function saveProducts(change) {
  const latest = readProducts();
  const next = change(latest);
  localStorage.setItem(storageKey, JSON.stringify(next));
  products = next;
  showStorageIssue("");
}

function statusOf(product) {
  if (product.quantity === 0) return "out";
  return product.quantity < product.minimum ? "low" : "ready";
}

function shoppingProducts() {
  return products.filter((product) => product.quantity < product.minimum).sort((first, second) =>
    Number(first.quantity > 0) - Number(second.quantity > 0) ||
    (second.minimum - second.quantity) - (first.minimum - first.quantity) ||
    thaiOrder.compare(first.name, second.name),
  );
}

function productIcon(product) {
  const tone = tones.includes(product.tone) ? product.tone : "violet";
  return '<span class="product-icon tone-' + tone + '" data-icon="' + escapeMarkup(product.icon || "box") + '">' + icon(product.icon || "box") + '</span>';
}

function emptyMarkup(iconName, title, hint, action = "") {
  return '<span class="empty-icon" data-icon="' + iconName + '">' + icon(iconName) + '</span><strong>' + title + '</strong><p>' + hint + '</p>' + action;
}

function renderInventory() {
  const search = byId("search").value.trim().toLocaleLowerCase("th");
  const filter = byId("status-filter").value;
  const matches = products.filter((product) => {
    const name = product.name.toLocaleLowerCase("th");
    const sku = product.sku.toLocaleLowerCase("th");
    return (name.includes(search) || sku.includes(search)) && (filter === "all" || statusOf(product) === filter);
  });
  byId("inventory-count").textContent = locale.format(products.length);
  byId("product-rows").innerHTML = matches.map((product) => {
    const status = statusOf(product);
    const name = escapeMarkup(product.name);
    const sku = product.sku ? '<small class="product-code">' + escapeMarkup(product.sku) + '</small>' : "";
    return `<tr>
      <td><div class="product">${productIcon(product)}<div><span class="product-name">${name}</span>${sku}</div></div></td>
      <td><span class="qty"><strong>${locale.format(product.quantity)}</strong><small>${escapeMarkup(product.unit)}</small></span></td>
      <td class="minimum">${locale.format(product.minimum)}</td>
      <td><span class="status-pill status-${status}">${statusLabels[status]}</span></td>
      <td class="row-action"><button class="icon-button" data-action="edit" data-id="${escapeMarkup(product.id)}" aria-label="แก้ไข ${name}" type="button">${icon("edit")}</button></td>
    </tr>`;
  }).join("");
  const empty = byId("inventory-empty");
  empty.hidden = matches.length > 0;
  if (matches.length === 0) {
    empty.innerHTML = products.length === 0
      ? emptyMarkup("box", "ยังไม่มีสินค้า", "เพิ่มสินค้าชิ้นแรกเพื่อเริ่มจัดการสต็อก",
        '<button class="button primary" data-action="add" type="button">' + icon("plus") + ' เพิ่มสินค้า</button>')
      : emptyMarkup("search", "ไม่พบสินค้าที่ตรงกัน", "ลองเปลี่ยนคำค้นหาหรือตัวกรอง",
        '<button class="button secondary" data-action="reset-filters" type="button">ล้างตัวกรอง</button>');
  }
  const footer = byId("inventory-footer");
  footer.hidden = matches.length === 0;
  footer.textContent = matches.length === products.length
    ? "ทั้งหมด " + locale.format(products.length) + " รายการ"
    : "แสดง " + locale.format(matches.length) + " จาก " + locale.format(products.length) + " รายการ";
}

function renderShopping(needed) {
  const preview = page === "overview";
  const visible = preview ? needed.slice(0, 4) : needed;
  byId("shopping-summary").textContent = needed.length ? locale.format(needed.length) + " รายการที่ต้องเติม" : "ทุกรายการอยู่ในเกณฑ์";
  byId("shopping-list").innerHTML = visible.map((product) => {
    const name = escapeMarkup(product.name);
    const unit = escapeMarkup(product.unit);
    const shortage = locale.format(product.minimum - product.quantity);
    const receive = preview ? "" : `<button class="button secondary receive" data-action="receive" data-id="${escapeMarkup(product.id)}" aria-label="รับเข้า ${name}" type="button">รับเข้า</button>`;
    return `<li class="shopping-item">
      ${productIcon(product)}
      <div class="shop-info"><span class="product-name">${name}</span><span class="shop-details">เหลือ ${locale.format(product.quantity)} ${unit}${preview ? "" : " · ขั้นต่ำ " + locale.format(product.minimum)}</span></div>
      <span class="shop-amount"><strong>+${shortage}</strong><span>${unit}</span></span>${receive}
    </li>`;
  }).join("");
  const empty = byId("shopping-empty");
  empty.hidden = needed.length > 0;
  if (!needed.length) {
    empty.innerHTML = products.length
      ? emptyMarkup("check", "ไม่มีสินค้าที่ต้องเติม", "จำนวนคงเหลือถึงขั้นต่ำทุกรายการ")
      : emptyMarkup("basket", "ยังไม่มีรายการควรซื้อ", "สินค้าที่ต่ำกว่าขั้นต่ำจะแสดงที่นี่");
  }
  byId("shopping-footer").hidden = !preview || !needed.length;
}

function render() {
  const needed = shoppingProducts();
  byId("total-stat").textContent = locale.format(products.length);
  byId("low-stat").textContent = locale.format(products.filter((product) => statusOf(product) === "low").length);
  byId("out-stat").textContent = locale.format(products.filter((product) => statusOf(product) === "out").length);
  const count = byId("nav-count");
  count.textContent = locale.format(needed.length);
  count.hidden = needed.length === 0;
  document.querySelector('[data-view="shopping"]').setAttribute("aria-label", "รายการควรซื้อ " + locale.format(needed.length) + " รายการ");
  byId("sample-strip").hidden = !products.some((product) => product.sample);
  renderInventory();
  renderShopping(needed);
}

function showPage(nextPage, focus = false) {
  page = nextPage;
  const overview = page === "overview";
  byId("breadcrumb").textContent = pages[page].nav;
  document.querySelectorAll("[data-view]").forEach((link) => {
    if (link.dataset.view === page) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  byId("hero").hidden = !overview;
  byId("stats").hidden = !overview;
  byId("page-heading").hidden = overview;
  byId("page-title").textContent = pages[page].nav;
  byId("page-description").textContent = pages[page].description || "";
  byId("overview-content").classList.toggle("full-view", !overview);
  byId("inventory-panel").hidden = page === "shopping";
  byId("shopping-panel").hidden = page === "inventory";
  render();
  if (focus) {
    byId("main").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

function pageFromHash(focus = false) {
  const hash = window.location.hash.slice(1);
  if (hash === "main") return;
  showPage(Object.hasOwn(pages, hash) ? hash : "overview", focus);
}

function setError(elementId, message) {
  const error = byId(elementId);
  error.textContent = message;
  error.hidden = !message;
}

function announce(message) {
  const toast = byId("toast");
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("visible");
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 3400);
}

function openProduct(product) {
  editingId = product?.id ?? null;
  productForm.elements.name.value = product?.name ?? "";
  productForm.elements.sku.value = product?.sku ?? "";
  productForm.elements.unit.value = product?.unit ?? "ชิ้น";
  productForm.elements.quantity.value = product?.quantity ?? 0;
  productForm.elements.minimum.value = product?.minimum ?? 5;
  productForm.elements.name.setCustomValidity("");
  productForm.elements.unit.setCustomValidity("");
  byId("product-dialog-title").textContent = product ? "แก้ไขสินค้า" : "เพิ่มสินค้า";
  byId("save-product").textContent = product ? "บันทึกการแก้ไข" : "เพิ่มสินค้า";
  byId("delete-product").hidden = !product;
  setError("product-error", "");
  productDialog.showModal();
  productForm.elements.name.focus();
}

function finishUpdate(message, focusId) {
  render();
  announce(message);
  if (!focusId) return;
  const rowButton = Array.from(document.querySelectorAll("[data-id]")).find((button) =>
    button.dataset.id === focusId && button.getClientRects().length > 0,
  );
  (rowButton || byId("main")).focus({ preventScroll: true });
}

productForm.addEventListener("input", (event) => event.target.setCustomValidity(""));
productForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const nameField = productForm.elements.name;
  const unitField = productForm.elements.unit;
  const name = nameField.value.trim();
  const unit = unitField.value.trim();
  if (!name || !unit) {
    nameField.setCustomValidity(name ? "" : "กรอกชื่อสินค้า");
    unitField.setCustomValidity(unit ? "" : "กรอกหน่วยสินค้า");
    productForm.reportValidity();
    return;
  }
  const quantity = productForm.elements.quantity.valueAsNumber;
  const minimum = productForm.elements.minimum.valueAsNumber;
  if (!isQuantity(quantity) || !isQuantity(minimum)) {
    setError("product-error", "กรอกจำนวนคงเหลือและขั้นต่ำเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป");
    return;
  }
  const values = { name, unit, quantity, minimum, sku: productForm.elements.sku.value.trim() };
  const id = editingId || crypto.randomUUID();
  try {
    saveProducts((latest) => {
      if (!editingId) return [{ id, ...values, tone: tones[latest.length % tones.length] }, ...latest];
      if (!latest.some((product) => product.id === id)) throw new Error("missing");
      return latest.map((product) => product.id === id ? { ...product, ...values, sample: false } : product);
    });
  } catch (error) {
    setError("product-error", error.message === "missing"
      ? "ไม่พบสินค้านี้ในสต็อกแล้ว โปรดปิดหน้าต่างแล้วเปิดรายการอีกครั้ง"
      : "บันทึกสินค้าไม่ได้ ตรวจสอบว่าเบราว์เซอร์อนุญาตให้เว็บไซต์บันทึกข้อมูลแล้วลองอีกครั้ง");
    return;
  }
  productDialog.close();
  finishUpdate(editingId ? "บันทึกการแก้ไขแล้ว" : "เพิ่มสินค้าแล้ว", editingId);
});

function openReceive(product) {
  receivingId = product.id;
  byId("receive-description").textContent = product.name + " · เหลือ " + locale.format(product.quantity) + " " + product.unit;
  receiveForm.elements.received.max = maxQuantity - product.quantity;
  receiveForm.elements.received.value = Math.max(1, product.minimum - product.quantity);
  setError("receive-error", "");
  receiveDialog.showModal();
  receiveForm.elements.received.select();
}

receiveForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const amount = receiveForm.elements.received.valueAsNumber;
  if (!isQuantity(amount) || amount === 0) return;
  try {
    saveProducts((latest) => {
      const current = latest.find((product) => product.id === receivingId);
      if (!current) throw new Error("missing");
      if (!isQuantity(current.quantity + amount)) throw new Error("quantity");
      return latest.map((product) => product.id === receivingId
        ? { ...product, quantity: product.quantity + amount, sample: false }
        : product);
    });
  } catch (error) {
    const message = error.message === "missing" ? "ไม่พบสินค้านี้ในสต็อกแล้ว"
      : error.message === "quantity" ? "จำนวนรวมเกินที่ระบบรองรับ" : "บันทึกการรับเข้าไม่ได้ โปรดลองอีกครั้ง";
    setError("receive-error", message);
    return;
  }
  receiveDialog.close();
  finishUpdate("บันทึกการรับสินค้าเข้าแล้ว", receivingId);
});

function openConfirm(product) {
  pendingDelete = product?.id ?? "samples";
  byId("confirm-title").textContent = product ? "ลบสินค้า" : "นำข้อมูลตัวอย่างออก";
  byId("confirm-description").textContent = product
    ? "ยืนยันการลบ “" + product.name + "” ออกจากสต็อก"
    : "ลบรายการตัวอย่างทั้งหมดที่ยังไม่ได้แก้ไข";
  confirmDialog.showModal();
  confirmDialog.querySelector(".secondary").focus();
}

byId("confirm-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const selection = pendingDelete;
  try {
    saveProducts((latest) => latest.filter((product) =>
      selection === "samples" ? !product.sample : product.id !== selection,
    ));
  } catch {
    confirmDialog.close();
    if (productDialog.open) setError("product-error", "ลบสินค้าไม่ได้ โปรดลองอีกครั้ง");
    else announce("นำข้อมูลตัวอย่างออกไม่ได้ โปรดลองอีกครั้ง");
    return;
  }
  confirmDialog.close();
  if (productDialog.open) productDialog.close();
  finishUpdate(selection === "samples" ? "นำข้อมูลตัวอย่างออกแล้ว" : "ลบสินค้าแล้ว");
  byId("add-product").focus({ preventScroll: true });
});

document.querySelectorAll(".close-dialog").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});
byId("add-product").addEventListener("click", () => openProduct());
byId("delete-product").addEventListener("click", () => {
  const product = products.find((item) => item.id === editingId);
  if (product) openConfirm(product);
});
byId("search").addEventListener("input", renderInventory);
byId("status-filter").addEventListener("change", renderInventory);
byId("stats").addEventListener("click", (event) => {
  const stat = event.target.closest("[data-stat]");
  if (!stat) return;
  byId("status-filter").value = stat.dataset.stat;
  byId("search").value = "";
  window.location.hash = "inventory";
});
byId("main").addEventListener("click", (event) => {
  const control = event.target.closest("[data-action]");
  if (!control) return;
  const product = products.find((item) => item.id === control.dataset.id);
  switch (control.dataset.action) {
    case "add": openProduct(); break;
    case "edit": if (product) openProduct(product); break;
    case "receive": if (product) openReceive(product); break;
    case "clear-samples": openConfirm(); break;
    case "reset-filters":
      byId("search").value = "";
      byId("status-filter").value = "all";
      renderInventory();
      byId("search").focus();
      break;
  }
});
window.addEventListener("hashchange", () => pageFromHash(true));
window.addEventListener("storage", (event) => {
  if (event.key !== null && event.key !== storageKey) return;
  loadProducts();
  render();
});

document.querySelectorAll("[data-icon]").forEach((element) => {
  element.innerHTML = icon(element.dataset.icon);
});
loadProducts();
pageFromHash();
