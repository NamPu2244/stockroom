import { useRef } from "react";
import Icon from "./Icon.jsx";
import { useImageUrl } from "./PhotoField.jsx";
import { locale, statusLabels, statusOf, tones } from "./inventory.js";

function ProductIcon({ product }) {
  const url = useImageUrl(product.photoId);
  if (url) return <img className="product-icon product-photo" src={url} alt="" loading="lazy" />;
  const tone = tones.includes(product.tone) ? product.tone : "violet";
  return <Icon name={product.icon || "box"} className={`product-icon tone-${tone}`} />;
}

function Empty({ name, title, hint, children }) {
  return (
    <div className="empty">
      <Icon className="empty-icon" name={name} />
      <strong>{title}</strong>
      <p>{hint}</p>
      {children}
    </div>
  );
}

export function Overview({ products, banner, onEditBanner, onFilter }) {
  const photo = useImageUrl(banner.photoId);
  const stats = [
    { id: "all", tone: "violet", icon: "box", label: "สินค้าทั้งหมด", count: products.length },
    { id: "low", tone: "amber", icon: "alert", label: "ใกล้หมด", count: products.filter((product) => statusOf(product) === "low").length },
    { id: "out", tone: "coral", icon: "empty-box", label: "หมดสต็อก", count: products.filter((product) => statusOf(product) === "out").length },
  ];

  return (
    <>
      <section className={`hero${photo ? " hero-with-photo" : ""}`} id="hero" aria-labelledby="hero-title">
        {onEditBanner && (
          <button className="button secondary hero-edit" type="button" onClick={onEditBanner}><Icon name="edit" />แก้ไขแบนเนอร์</button>
        )}
        <div className="hero-copy">
          <h1 id="hero-title">{banner.title}</h1>
          {banner.description && <p>{banner.description}</p>}
        </div>
        {photo ? <img className="hero-photo" src={photo} alt="" /> : (
          <div className="hero-art" aria-hidden="true">
            <div className="art-orbit" />
            <div className="art-spark art-spark-top">✦</div>
            <div className="art-spark art-spark-bottom">✧</div>
            <div className="parcel parcel-yellow"><i /><b /><em /></div>
            <div className="parcel parcel-purple"><i /><b /><em /></div>
            <div className="parcel parcel-light"><i /><b /><em /></div>
          </div>
        )}
      </section>

      <section className="stats" id="stats" aria-label="สรุปสถานะสินค้า">
        {stats.map(({ id, tone, icon, label, count }) => (
          <button className="stat" type="button" key={id} onClick={() => onFilter(id)}>
            <Icon name={icon} className={`stat-icon ${tone}`} />
            <span>
              <span className="stat-label">{label}</span>
              <strong>{locale.format(count)}</strong>
            </span>
          </button>
        ))}
      </section>
    </>
  );
}

export function InventoryPanel({ products, search, filter, onSearch, onFilter, onAdd, onEdit }) {
  const searchInput = useRef(null);
  const query = search.trim().toLocaleLowerCase("th");
  const matches = products.filter((product) => {
    const name = product.name.toLocaleLowerCase("th");
    const sku = product.sku.toLocaleLowerCase("th");
    return (name.includes(query) || sku.includes(query)) && (filter === "all" || statusOf(product) === filter);
  });

  function resetFilters() {
    onSearch("");
    onFilter("all");
    searchInput.current.focus();
  }

  return (
    <section className="panel inventory-panel" id="inventory-panel" aria-labelledby="inventory-heading">
      <div className="panel-heading">
        <div className="panel-title">
          <h2 id="inventory-heading">รายการสินค้า</h2>
          <span className="count-chip">{locale.format(products.length)}</span>
        </div>
        <div className="table-tools" role="search" aria-label="ค้นหาและกรองสินค้า">
          <label className="search">
            <Icon name="search" />
            <span className="sr-only">ค้นหาสินค้า</span>
            <input ref={searchInput} type="search" placeholder="ค้นหาสินค้า..." value={search} onChange={(event) => onSearch(event.target.value)} />
          </label>
          <label className="filter">
            <span className="sr-only">สถานะสินค้า</span>
            <select value={filter} onChange={(event) => onFilter(event.target.value)}>
              <option value="all">ทุกสถานะ</option>
              {Object.entries(statusLabels).map(([status, label]) => <option key={status} value={status}>{label}</option>)}
            </select>
            <Icon name="chevron" />
          </label>
        </div>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">สินค้า</th><th scope="col">คงเหลือ</th><th scope="col">ขั้นต่ำ</th>
              <th scope="col">สถานะ</th>{onEdit && <th scope="col" className="action-column"><span className="sr-only">แก้ไข</span></th>}
            </tr>
          </thead>
          <tbody>
            {matches.map((product) => {
              const status = statusOf(product);
              return (
                <tr key={product.id}>
                  <td>
                    <div className="product">
                      <ProductIcon product={product} />
                      <div>
                        <span className="product-name">{product.name}</span>
                        {product.sku && <small className="product-code">{product.sku}</small>}
                      </div>
                    </div>
                  </td>
                  <td><span className="qty"><strong>{locale.format(product.quantity)}</strong><small>{product.unit}</small></span></td>
                  <td className="minimum">{locale.format(product.minimum)}</td>
                  <td><span className={`status-pill status-${status}`}>{statusLabels[status]}</span></td>
                  {onEdit && (
                    <td className="row-action">
                      <button className="icon-button" data-item-id={product.id} aria-label={`แก้ไข ${product.name}`} type="button" onClick={() => onEdit(product)}>
                        <Icon name="edit" />
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {matches.length > 0 ? (
        <div className="panel-footer">
          {matches.length === products.length
            ? `ทั้งหมด ${locale.format(products.length)} รายการ`
            : `แสดง ${locale.format(matches.length)} จาก ${locale.format(products.length)} รายการ`}
        </div>
      ) : products.length === 0 ? (
        <Empty name="box" title="ยังไม่มีสินค้า" hint="เพิ่มสินค้าชิ้นแรกเพื่อเริ่มจัดการสต็อก">
          {onAdd && <button className="button primary" type="button" onClick={onAdd}><Icon name="plus" /> เพิ่มสินค้า</button>}
        </Empty>
      ) : (
        <Empty name="search" title="ไม่พบสินค้าที่ตรงกัน" hint="ลองเปลี่ยนคำค้นหาหรือตัวกรอง">
          <button className="button secondary" type="button" onClick={resetFilters}>ล้างตัวกรอง</button>
        </Empty>
      )}
    </section>
  );
}

export function ShoppingPanel({ needed, hasProducts, preview, onReceive }) {
  const visible = preview ? needed.slice(0, 4) : needed;

  return (
    <section className="panel shopping-panel" id="shopping-panel" aria-labelledby="shopping-heading">
      <div className="shopping-head">
        <div className="shopping-title">
          <Icon className="shopping-icon" name="basket" />
          <div>
            <h2 id="shopping-heading">รายการควรซื้อ</h2>
            <p>{needed.length ? `${locale.format(needed.length)} รายการที่ต้องเติม` : "ทุกรายการอยู่ในเกณฑ์"}</p>
          </div>
        </div>
      </div>
      <ul className="shopping-list">
        {visible.map((product) => (
          <li className="shopping-item" key={product.id}>
            <ProductIcon product={product} />
            <div className="shop-info">
              <span className="product-name">{product.name}</span>
              <span className="shop-details">
                เหลือ {locale.format(product.quantity)} {product.unit}
                {!preview && ` · ขั้นต่ำ ${locale.format(product.minimum)}`}
              </span>
            </div>
            <span className="shop-amount"><strong>+{locale.format(product.minimum - product.quantity)}</strong><span>{product.unit}</span></span>
            {!preview && onReceive && (
              <button className="button secondary receive" type="button" data-item-id={product.id}
                aria-label={`รับเข้า ${product.name}`} onClick={() => onReceive(product)}>รับเข้า</button>
            )}
          </li>
        ))}
      </ul>
      {!needed.length && (hasProducts ? (
        <Empty name="check" title="ไม่มีสินค้าที่ต้องเติม" hint="จำนวนคงเหลือถึงขั้นต่ำทุกรายการ" />
      ) : (
        <Empty name="basket" title="ยังไม่มีรายการควรซื้อ" hint="สินค้าที่ต่ำกว่าขั้นต่ำจะแสดงที่นี่" />
      ))}
      {preview && needed.length > 0 && (
        <div className="shopping-footer"><a className="button shopping-link" href="#shopping">ดูรายการควรซื้อทั้งหมด</a></div>
      )}
    </section>
  );
}
