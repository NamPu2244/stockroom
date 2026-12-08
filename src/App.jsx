import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Icon from "./Icon.jsx";
import { BannerDialog, ConfirmDialog, ImportDialog, LoginDialog, ProductDialog, ReceiveDialog } from "./Dialogs.jsx";
import { InventoryPanel, Overview, ShoppingPanel } from "./InventoryViews.jsx";
import { locale, shoppingProducts } from "./inventory.js";
import { encodePhoto, importLegacy, legacyInventory } from "./shared.js";
import useSharedStock from "./useSharedStock.js";

const pages = {
  overview: { label: "ภาพรวม", icon: "dashboard" },
  inventory: { label: "รายการสินค้า", icon: "box", description: "ค้นหาและดูจำนวนคงเหลือกับขั้นต่ำของสินค้าแต่ละรายการ" },
  shopping: { label: "รายการควรซื้อ", icon: "basket", description: "สินค้าที่เหลือต่ำกว่าขั้นต่ำ พร้อมจำนวนที่ต้องเติมให้ถึงเกณฑ์" },
};

function currentPage() {
  const hash = window.location.hash.slice(1);
  return Object.hasOwn(pages, hash) ? hash : "overview";
}

function Sidebar({ page, needed, available }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <Icon name="logo" className="brand-icon" />
        <span className="wordmark">stockroom<span>.</span><small>จัดการสต็อกร้าน</small></span>
      </div>
      <nav className="nav" aria-label="เมนูหลัก">
        {Object.entries(pages).map(([id, view]) => (
          <a key={id} href={`#${id}`} aria-current={id === page ? "page" : undefined}
            aria-label={id === "shopping" && available ? `${view.label} ${locale.format(needed)} รายการ` : undefined}>
            <Icon name={view.icon} />
            <span>{view.label}</span>
            {id === "shopping" && needed > 0 && <span className="nav-count">{locale.format(needed)}</span>}
          </a>
        ))}
      </nav>
      <div className="sidebar-foot">
        <span className="storage-dot" />
        <span>{available ? "ข้อมูลสต็อกกลาง" : "รอข้อมูลสต็อก"}</span>
      </div>
    </aside>
  );
}

export default function App() {
  const { stock, error, refresh, apply, write, session } = useSharedStock();
  const [legacy] = useState(legacyInventory);
  const [page, setPage] = useState(currentPage);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [dialog, setDialog] = useState(null);
  const [confirmation, setConfirmation] = useState(null);
  const [toast, setToast] = useState("");
  const toastTimer = useRef(null);
  const main = useRef(null);
  const addButton = useRef(null);
  const pendingFocus = useRef(null);
  const needed = stock ? shoppingProducts(stock.products) : [];
  const overview = page === "overview";
  const canEdit = stock?.canEdit;

  useEffect(() => {
    function onHashChange() {
      if (window.location.hash === "#main") return;
      setPage(currentPage());
      main.current.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }

    window.addEventListener("hashchange", onHashChange);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      window.clearTimeout(toastTimer.current);
    };
  }, []);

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

  function open(kind, product = null) {
    setDialog({ kind, product, banner: stock?.banner, revision: stock?.revision });
  }

  function showFilteredInventory(status) {
    setFilter(status);
    setSearch("");
    window.location.hash = "inventory";
  }

  async function saveProduct(id, product, draft) {
    await write({ action: "save-product", id, product, photo: await encodePhoto(draft), revision: dialog.revision });
    if (id) pendingFocus.current = { id };
    setDialog(null);
    announce(id ? "บันทึกการแก้ไขแล้ว" : "เพิ่มสินค้าแล้ว");
  }

  async function saveBanner(banner, draft) {
    await write({ action: "save-banner", banner, photo: await encodePhoto(draft), revision: dialog.revision });
    setDialog(null);
    announce("บันทึกแบนเนอร์แล้ว");
  }

  async function receive(id, amount) {
    await write({ action: "receive", id, amount, revision: dialog.revision });
    pendingFocus.current = { id };
    setDialog(null);
    announce("บันทึกการรับสินค้าเข้าแล้ว");
  }

  async function deleteProduct() {
    await write({ action: "delete-product", id: confirmation.id, revision: dialog.revision });
    pendingFocus.current = {};
    setConfirmation(null);
    setDialog(null);
    announce("ลบสินค้าแล้ว");
  }

  async function login(password) {
    await session("login", password);
    setDialog(null);
    pendingFocus.current = {};
  }

  async function logout() {
    try {
      await session("logout");
    } catch (failure) {
      announce(failure.message);
    }
  }

  async function migrate(onProgress) {
    apply(await importLegacy(legacy, onProgress));
    setDialog(null);
    announce("นำข้อมูลขึ้นระบบกลางแล้ว");
  }

  const close = () => setDialog(null);

  return (
    <>
      <a className="skip-link" href="#main">ข้ามไปยังเนื้อหา</a>
      <Sidebar page={page} needed={needed.length} available={Boolean(stock && !error)} />

      <div className="workspace">
        <header className="topbar">
          <div className="breadcrumb"><span>ร้านของฉัน</span><Icon name="chevron-right" /><strong>{pages[page].label}</strong></div>
          {stock && (
            <div className="topbar-actions">
              {canEdit ? (
                <>
                  <button className="button secondary" type="button" onClick={logout}>ออกจากโหมดจัดการ</button>
                  <button className="button primary" type="button" ref={addButton} onClick={() => open("product")}><Icon name="plus" />เพิ่มสินค้า</button>
                </>
              ) : stock.editorEnabled && <button className="button secondary" type="button" onClick={() => open("login")}>จัดการสต็อก</button>}
            </div>
          )}
        </header>

        <main id="main" tabIndex={-1} ref={main}>
          {error && (
            <div className="notice" role="alert">
              <span>{error}{stock ? " กำลังแสดงข้อมูลล่าสุดที่โหลดได้" : ""}</span>
              <button className="text-button" type="button" onClick={refresh}>ลองอีกครั้ง</button>
            </div>
          )}
          {!stock && !error && <p className="sync-status" role="status">กำลังโหลดสต็อกกลาง…</p>}
          {stock && (
            <>
              {overview ? (
                <Overview products={stock.products} banner={stock.banner} onEditBanner={canEdit ? () => open("banner") : undefined}
                  onFilter={showFilteredInventory} />
              ) : (
                <section className="page-heading">
                  <h1>{pages[page].label}</h1>
                  <p>{pages[page].description}</p>
                </section>
              )}
              {canEdit && stock.revision === 0 && legacy && (
                <div className="sample-strip">
                  <Icon name="info" /><span>พบข้อมูลสต็อกเดิมในเบราว์เซอร์นี้</span>
                  <button className="text-button" type="button" onClick={() => open("import")}>นำข้อมูลเดิมขึ้นระบบกลาง</button>
                </div>
              )}
              <div className={`content-grid${overview ? "" : " full-view"}`} id="overview-content">
                {page !== "shopping" && (
                  <InventoryPanel products={stock.products} search={search} filter={filter} onSearch={setSearch} onFilter={setFilter}
                    onAdd={canEdit ? () => open("product") : undefined} onEdit={canEdit ? (product) => open("product", product) : undefined} />
                )}
                {page !== "inventory" && (
                  <ShoppingPanel needed={needed} hasProducts={stock.products.length > 0} preview={overview}
                    onReceive={canEdit ? (product) => open("receive", product) : undefined} />
                )}
              </div>
              <div className="mobile-storage"><span className="storage-dot" /><span>ข้อมูลสต็อกกลาง</span></div>
            </>
          )}
        </main>
      </div>

      {dialog?.kind === "login" && <LoginDialog onDismiss={close} onLogin={login} />}
      {dialog?.kind === "import" && <ImportDialog legacy={legacy} onDismiss={close} onImport={migrate} />}
      {dialog?.kind === "banner" && <BannerDialog banner={dialog.banner} onDismiss={close} onSave={saveBanner} />}
      {dialog?.kind === "product" && <ProductDialog product={dialog.product} onDismiss={close} onSave={saveProduct} onDelete={setConfirmation} />}
      {dialog?.kind === "receive" && <ReceiveDialog product={dialog.product} onDismiss={close} onReceive={receive} />}
      {confirmation && <ConfirmDialog product={confirmation} onDismiss={() => setConfirmation(null)} onConfirm={deleteProduct} />}
      <div className={`toast${toast ? " visible" : ""}`} role="status" aria-live="polite">{toast}</div>
    </>
  );
}
