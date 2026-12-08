import { useLayoutEffect, useRef, useState } from "react";
import Icon from "./Icon.jsx";
import PhotoField, { usePhotoEditor } from "./PhotoField.jsx";
import { isQuantity, locale, maxQuantity } from "./inventory.js";

function Modal({ titleId, onDismiss, saving = false, children }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    const start = dialog.querySelector("[data-initial-focus]");
    start?.focus();
    if (start?.name === "received") start.select();

    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog ref={ref} aria-labelledby={titleId} onCancel={(event) => {
      event.preventDefault();
      if (!saving) onDismiss();
    }}>
      {children}
    </dialog>
  );
}

function DialogHeading({ titleId, title, description, onDismiss, saving = false }) {
  return (
    <header className="dialog-heading">
      <div><h2 id={titleId}>{title}</h2><p>{description}</p></div>
      <button type="button" className="icon-button close-dialog" aria-label="ปิด" disabled={saving} onClick={onDismiss}><Icon name="x" /></button>
    </header>
  );
}

function saveErrorMessage(failure, fallback) {
  return failure.code ? failure.message : fallback;
}

export function BannerDialog({ banner, onDismiss, onSave }) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const photo = usePhotoEditor(banner.photoId, 1600);

  async function submit(event) {
    event.preventDefault();
    if (saving || photo.processing) return;
    const form = event.currentTarget;
    const title = form.elements.bannerTitle.value.trim();
    const description = form.elements.bannerDescription.value.trim();
    if (!title) {
      form.elements.bannerTitle.setCustomValidity("กรอกชื่อแบนเนอร์");
      form.reportValidity();
      return;
    }

    setError("");
    setSaving(true);
    try {
      await onSave({ title, description }, photo.draft);
    } catch (failure) {
      setError(saveErrorMessage(failure, "บันทึกแบนเนอร์ไม่ได้ โปรดตรวจสอบพื้นที่เก็บข้อมูลของเบราว์เซอร์แล้วลองอีกครั้ง"));
      setSaving(false);
    }
  }

  return (
    <Modal titleId="banner-dialog-title" onDismiss={onDismiss} saving={saving}>
      <form onSubmit={submit}>
        <DialogHeading titleId="banner-dialog-title" title="แก้ไขแบนเนอร์" description="ข้อความและรูปที่แสดงในหน้าภาพรวม"
          onDismiss={onDismiss} saving={saving} />
        <div className="form-grid">
          <label className="full">
            ชื่อแบนเนอร์ <span className="required" aria-hidden="true">*</span>
            <input name="bannerTitle" maxLength={80} required defaultValue={banner.title} data-initial-focus
              onInput={(event) => event.target.setCustomValidity("")} readOnly={saving} />
          </label>
          <label className="full">
            รายละเอียดแบนเนอร์
            <textarea name="bannerDescription" maxLength={240} rows={3} defaultValue={banner.description} readOnly={saving} />
          </label>
          <PhotoField label="รูปแบนเนอร์" variant="banner" editor={photo} saving={saving} />
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <footer className="dialog-footer">
          <button type="button" className="button secondary close-dialog" disabled={saving} onClick={onDismiss}>ยกเลิก</button>
          <button type="submit" className="button primary" disabled={saving || photo.processing}>{saving ? "กำลังบันทึก…" : "บันทึกแบนเนอร์"}</button>
        </footer>
      </form>
    </Modal>
  );
}

export function ProductDialog({ product, onDismiss, onSave, onDelete }) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const photo = usePhotoEditor(product?.photoId, 720);
  const title = product ? "แก้ไขสินค้า" : "เพิ่มสินค้า";

  async function submit(event) {
    event.preventDefault();
    if (saving || photo.processing) return;
    const form = event.currentTarget;
    const { name, sku, unit, quantity, minimum } = form.elements;
    const productName = name.value.trim();
    const productUnit = unit.value.trim();

    if (!productName || !productUnit) {
      name.setCustomValidity(productName ? "" : "กรอกชื่อสินค้า");
      unit.setCustomValidity(productUnit ? "" : "กรอกหน่วยสินค้า");
      form.reportValidity();
      return;
    }
    if (!isQuantity(quantity.valueAsNumber) || !isQuantity(minimum.valueAsNumber)) {
      setError("กรอกจำนวนคงเหลือและขั้นต่ำเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป");
      return;
    }

    setError("");
    setSaving(true);
    try {
      await onSave(product?.id, {
        name: productName, unit: productUnit, sku: sku.value.trim(),
        quantity: quantity.valueAsNumber, minimum: minimum.valueAsNumber,
      }, photo.draft);
    } catch (failure) {
      setError(saveErrorMessage(failure, "บันทึกสินค้าไม่ได้ โปรดลองอีกครั้ง"));
      setSaving(false);
    }
  }

  return (
    <Modal titleId="product-dialog-title" onDismiss={onDismiss} saving={saving}>
      <form onSubmit={submit} onInput={(event) => event.target.setCustomValidity("")}>
        <DialogHeading titleId="product-dialog-title" title={title} description="กำหนดจำนวนคงเหลือและขั้นต่ำสำหรับสินค้านี้" onDismiss={onDismiss} saving={saving} />
        <div className="form-grid">
          <label className="full">
            ชื่อสินค้า <span className="required" aria-hidden="true">*</span>
            <input name="name" maxLength={100} required autoComplete="off" placeholder="เช่น กาแฟคั่วกลาง"
              defaultValue={product?.name ?? ""} data-initial-focus readOnly={saving} />
          </label>
          <label>
            รหัสสินค้า <span className="optional"> (ถ้ามี)</span>
            <input name="sku" maxLength={40} autoComplete="off" placeholder="เช่น CF-001" defaultValue={product?.sku ?? ""} readOnly={saving} />
          </label>
          <label>
            หน่วย
            <input name="unit" maxLength={24} required placeholder="เช่น ชิ้น, ถุง, ขวด" defaultValue={product?.unit ?? "ชิ้น"} readOnly={saving} />
          </label>
          <label>
            จำนวนคงเหลือ
            <input name="quantity" type="number" inputMode="numeric" min={0} max={maxQuantity} step={1} required defaultValue={product?.quantity ?? 0} readOnly={saving} />
          </label>
          <label>
            จำนวนขั้นต่ำ
            <input name="minimum" type="number" inputMode="numeric" min={0} max={maxQuantity} step={1} required
              aria-describedby="threshold-help" defaultValue={product?.minimum ?? 5} readOnly={saving} />
          </label>
          <p className="field-help full" id="threshold-help">เมื่อคงเหลือต่ำกว่าขั้นต่ำ สินค้าจะเข้าไปอยู่ในรายการควรซื้อ</p>
          <PhotoField label="รูปสินค้า" variant="product" editor={photo} saving={saving} />
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <footer className="dialog-footer">
          {product && <button type="button" className="text-button danger" disabled={saving} onClick={() => onDelete(product)}>ลบสินค้า</button>}
          <button type="button" className="button secondary close-dialog" disabled={saving} onClick={onDismiss}>ยกเลิก</button>
          <button type="submit" className="button primary" disabled={saving || photo.processing}>
            {saving ? "กำลังบันทึก…" : product ? "บันทึกการแก้ไข" : "เพิ่มสินค้า"}
          </button>
        </footer>
      </form>
    </Modal>
  );
}

function ActionDialog({ id, title, description, label, danger = false, onDismiss, action, children }) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    const values = new FormData(event.currentTarget);
    setError("");
    setSaving(true);
    try {
      await action(values);
    } catch (failure) {
      setError(saveErrorMessage(failure, "บันทึกไม่ได้ โปรดลองอีกครั้ง"));
      setSaving(false);
    }
  }

  return (
    <Modal titleId={id} onDismiss={onDismiss} saving={saving}>
      <form onSubmit={submit}>
        <DialogHeading titleId={id} title={title} description={description} onDismiss={onDismiss} saving={saving} />
        <div className="form-grid">{children}</div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <footer className="dialog-footer">
          <button type="button" className="button secondary close-dialog" onClick={onDismiss} disabled={saving}
            data-initial-focus={danger ? true : undefined}>ยกเลิก</button>
          <button type="submit" className={`button ${danger ? "danger-fill" : "primary"}`} disabled={saving}>
            {saving ? "กำลังบันทึก…" : label}
          </button>
        </footer>
      </form>
    </Modal>
  );
}

export function ReceiveDialog({ product, onDismiss, onReceive }) {
  return (
    <ActionDialog id="receive-title" title="รับสินค้าเข้า" description={`${product.name} · เหลือ ${locale.format(product.quantity)} ${product.unit}`}
      label="บันทึกการรับเข้า" onDismiss={onDismiss} action={(values) => onReceive(product.id, Number(values.get("received")))}>
      <label className="full">
        จำนวนที่รับเข้า
        <input name="received" type="number" inputMode="numeric" min={1} max={maxQuantity - product.quantity} step={1}
          required defaultValue={Math.max(1, product.minimum - product.quantity)} data-initial-focus />
      </label>
    </ActionDialog>
  );
}

export function ConfirmDialog({ product, onDismiss, onConfirm }) {
  return (
    <ActionDialog id="confirm-title" title="ลบสินค้า" description={`ยืนยันการลบ “${product.name}” ออกจากสต็อก`}
      label="ยืนยันการลบ" danger onDismiss={onDismiss} action={onConfirm} />
  );
}

export function LoginDialog({ onDismiss, onLogin }) {
  return (
    <ActionDialog id="login-title" title="จัดการสต็อก" description="กรอกรหัสผู้ดูแลเพื่อแก้ไขข้อมูลสต็อกกลาง"
      label="เข้าสู่โหมดจัดการ" onDismiss={onDismiss} action={(values) => onLogin(values.get("password"))}>
      <label className="full">
        รหัสผู้ดูแล
        <input name="password" type="password" autoComplete="current-password" maxLength={256} required data-initial-focus />
      </label>
    </ActionDialog>
  );
}

export function ImportDialog({ legacy, onDismiss, onImport }) {
  const [progress, setProgress] = useState(null);
  const count = locale.format(legacy.products.length);

  async function start() {
    setProgress(0);
    try {
      await onImport(setProgress);
    } catch (error) {
      setProgress(null);
      throw error;
    }
  }

  return (
    <ActionDialog id="import-title" title="นำข้อมูลเดิมขึ้นระบบกลาง"
      description={`นำเข้าสินค้า ${count} รายการพร้อมรูป${legacy.customBanner ? " และแบนเนอร์" : ""} จากเบราว์เซอร์นี้ ผู้ที่เปิดลิงก์จะเห็นข้อมูลที่นำเข้า`}
      label="นำเข้าข้อมูล" onDismiss={onDismiss} action={start}>
      {progress !== null && <p className="field-help full" role="status">เตรียมสินค้าแล้ว {locale.format(progress)} จาก {count} รายการ</p>}
    </ActionDialog>
  );
}
