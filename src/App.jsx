import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Icon from "./Icon.jsx";
import { BannerDialog, ConfirmDialog, ProductDialog, ReceiveDialog } from "./Dialogs.jsx";
import { InventoryPanel, Overview, ShoppingPanel } from "./InventoryViews.jsx";
import { locale, readProducts, receiveProduct, saveProduct, shoppingProducts, storageKey, updateProducts } from "./inventory.js";
import { bannerStorageKey, defaultBanner, readBanner, updateBanner } from "./banner.js";
import { discardImage, saveWithImage } from "./images.js";

const pages = {
  overview: { label: "ภาพรวม", icon: "dashboard" },
  inventory: { label: "รายการสินค้า", icon: "box", description: "ค้นหา แก้ไขจำนวนคงเหลือ และตั้งขั้นต่ำของสินค้าแต่ละรายการ" },
  shopping: { label: "รายการควรซื้อ", icon: "basket", description: "สินค้าที่เหลือต่ำกว่าขั้นต่ำ พร้อมจำนวนที่ต้องเติมให้ถึงเกณฑ์" },
};

function currentPage() {
  const hash = window.location.hash.slice(1);
  return Object.hasOwn(pages, hash) ? hash : "overview";
}

function loadInventory(previous = []) {
  try {
    return { products: readProducts(), hasError: false };
  } catch {
    return { products: previous, hasError: true };
  }
}

function loadBanner(previous = defaultBanner) {
  try {
    return readBanner();
  } catch {
    return previous;
  }
}

function Sidebar({ page, needed }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <Icon name="logo" className="brand-icon" />
        <span className="wordmark">stockroom<span>.</span><small>จัดการสต็อกร้าน</small></span>
      </div>
      <nav className="nav" aria-label="เมนูหลัก">
        {Object.entries(pages).map(([id, view]) => (
          <a key={id} href={`#${id}`} aria-current={id === page ? "page" : undefined}
            aria-label={id === "shopping" ? `${view.label} ${locale.format(needed)} รายการ` : undefined}>
            <Icon name={view.icon} />
            <span>{view.label}</span>
            {id === "shopping" && needed > 0 && <span className="nav-count">{locale.format(needed)}</span>}
          </a>
        ))}
      </nav>
      <div className="sidebar-foot">
        <span className="storage-dot" />
        <span>บันทึกบนเบราว์เซอร์นี้</span>
      </div>
    </aside>
  );
}

export default function App() {
  const [{ products, hasError }, setInventory] = useState(loadInventory);
  const [banner, setBanner] = useState(loadBanner);
  const [editingBanner, setEditingBanner] = useState(false);
  const [page, setPage] = useState(currentPage);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState(null);
  const [receiving, setReceiving] = useState(null);
  const [confirmation, setConfirmation] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [toast, setToast] = useState("");
  const toastTimer = useRef(null);
  const main = useRef(null);
  const addButton = useRef(null);
  const pendingFocus = useRef(null);
  const needed = shoppingProducts(products);
  const overview = page === "overview";

  useEffect(() => {
    function onHashChange() {
      if (window.location.hash === "#main") return;
      setPage(currentPage());
      main.current.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }

    function onStorage(event) {
      if (event.key === null || event.key === storageKey) {
        setInventory((previous) => loadInventory(previous.products));
      }
      if (event.key === null || event.key === bannerStorageKey) setBanner(loadBanner);
    }

    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("storage", onStorage);
      window.clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle("storage-error", hasError);
    return () => document.body.classList.remove("storage-error");
  }, [hasError]);

  useLayoutEffect(() => {
    const focus = pendingFocus.current;
    if (!focus) return;
    pendingFocus.current = null;
    const button = focus.id
      ? Array.from(main.current.querySelectorAll("[data-item-id]")).find((item) => item.dataset.itemId === focus.id)
      : addButton.current;
    (button || main.current).focus({ preventScroll: true });
  });

  function announce(message) {
    window.clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = window.setTimeout(() => setToast(""), 3400);
  }

  function changeStock(change) {
    const next = updateProducts(change);
    setInventory({ products: next, hasError: false });
  }

  function showFilteredInventory(status) {
    setFilter(status);
    setSearch("");
    window.location.hash = "inventory";
  }

  function openProduct(product = null) {
    setDeleteError("");
    setEditing({ product });
  }

  async function handleBannerSave(values, draft) {
    await saveWithImage(draft, (photoId) => {
      const { current, next } = updateBanner(values, photoId);
      setBanner(next);
      return current.photoId;
    });
    setEditingBanner(false);
    announce("บันทึกแบนเนอร์แล้ว");
  }

  async function handleSave(id, values, draft) {
    await saveWithImage(draft, (photoId) => {
      let previousId;
      changeStock((latest) => {
        previousId = latest.find((product) => product.id === id)?.photoId;
        const nextValues = photoId === undefined ? values : { ...values, photoId };
        return saveProduct(latest, id, nextValues);
      });
      return previousId;
    });
    if (id) pendingFocus.current = { id };
    setEditing(null);
    announce(id ? "บันทึกการแก้ไขแล้ว" : "เพิ่มสินค้าแล้ว");
  }

  function handleReceive(id, amount) {
    changeStock((latest) => receiveProduct(latest, id, amount));
    pendingFocus.current = { id };
    setReceiving(null);
    announce("บันทึกการรับสินค้าเข้าแล้ว");
  }

  function handleDelete() {
    const product = confirmation.product;
    const shouldRemove = (item) => product ? item.id === product.id : item.sample;
    let removed;
    try {
      changeStock((latest) => {
        removed = latest.filter(shouldRemove);
        return latest.filter((item) => !shouldRemove(item));
      });
    } catch {
      setConfirmation(null);
      if (product) setDeleteError("ลบสินค้าไม่ได้ โปรดลองอีกครั้ง");
      else announce("นำข้อมูลตัวอย่างออกไม่ได้ โปรดลองอีกครั้ง");
      return;
    }
    for (const item of removed) void discardImage(item.photoId);
    pendingFocus.current = {};
    setConfirmation(null);
    setEditing(null);
    announce(product ? "ลบสินค้าแล้ว" : "นำข้อมูลตัวอย่างออกแล้ว");
  }

  return (
    <>
      <a className="skip-link" href="#main">ข้ามไปยังเนื้อหา</a>
      <Sidebar page={page} needed={needed.length} />

      <div className="workspace">
        <header className="topbar">
          <div className="breadcrumb"><span>ร้านของฉัน</span><Icon name="chevron-right" /><strong>{pages[page].label}</strong></div>
          <button className="button primary" type="button" ref={addButton} onClick={() => openProduct()}><Icon name="plus" />เพิ่มสินค้า</button>
        </header>

        <main id="main" tabIndex={-1} ref={main}>
          {hasError && (
            <div className="notice" role="alert">เปิดข้อมูลสต็อกไม่ได้ โปรดตรวจสอบว่าเบราว์เซอร์อนุญาตให้เว็บไซต์บันทึกข้อมูล</div>
          )}
          {overview ? (
            <Overview products={products} banner={banner} onEditBanner={() => setEditingBanner(true)} onFilter={showFilteredInventory} />
          ) : (
            <section className="page-heading">
              <h1>{pages[page].label}</h1>
              <p>{pages[page].description}</p>
            </section>
          )}

          {products.some((product) => product.sample) && (
            <div className="sample-strip">
              <Icon name="info" /><span>มีข้อมูลตัวอย่างในสต็อก</span>
              <button className="text-button" type="button" onClick={() => setConfirmation({ product: null })}>นำข้อมูลตัวอย่างออก</button>
            </div>
          )}

          <div className={`content-grid${overview ? "" : " full-view"}`} id="overview-content">
            {page !== "shopping" && (
              <InventoryPanel products={products} search={search} filter={filter} onSearch={setSearch} onFilter={setFilter}
                onAdd={() => openProduct()} onEdit={openProduct} />
            )}
            {page !== "inventory" && (
              <ShoppingPanel needed={needed} hasProducts={products.length > 0} preview={overview} onReceive={setReceiving} />
            )}
          </div>
          <div className="mobile-storage"><span className="storage-dot" /><span>บันทึกบนเบราว์เซอร์นี้</span></div>
        </main>
      </div>

      {editingBanner && (
        <BannerDialog banner={banner} onDismiss={() => setEditingBanner(false)} onSave={handleBannerSave} />
      )}
      {editing && (
        <ProductDialog product={editing.product} deleteError={deleteError}
          onDismiss={() => setEditing(null)} onSave={handleSave} onDelete={(product) => setConfirmation({ product })} />
      )}
      {receiving && (
        <ReceiveDialog product={receiving} onDismiss={() => setReceiving(null)} onReceive={handleReceive} />
      )}
      {confirmation && (
        <ConfirmDialog product={confirmation.product} onDismiss={() => setConfirmation(null)} onConfirm={handleDelete} />
      )}
      <div className={`toast${toast ? " visible" : ""}`} role="status" aria-live="polite">{toast}</div>
    </>
  );
}
