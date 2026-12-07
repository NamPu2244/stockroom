import { useEffect, useId, useState } from "react";
import Icon from "./Icon.jsx";
import { imageAccept, maxImageMB, prepareImage, readImage } from "./images.js";

export function useImageUrl(image) {
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (!image) return;
    let active = true;
    let url;
    const load = typeof image === "string" ? readImage(image) : Promise.resolve(image);
    load.then((blob) => {
      if (!active || !blob) return;
      url = URL.createObjectURL(blob);
      setPreview({ image, url });
    }).catch(() => {
      if (active) setPreview(null);
    });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [image]);

  return preview?.image === image ? preview?.url : null;
}

export function usePhotoEditor(photoId, maxEdge) {
  const [draft, setDraft] = useState(undefined);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const image = draft === undefined ? photoId : draft;
  const url = useImageUrl(image);

  async function choose(event) {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = "";
    setError("");
    setProcessing(true);
    try {
      setDraft(await prepareImage(file, maxEdge));
    } catch (failure) {
      setError(failure.message);
    } finally {
      setProcessing(false);
    }
  }

  function remove() {
    setDraft(null);
    setError("");
  }

  return { draft, processing, error, hasImage: Boolean(image), url, choose, remove };
}

export default function PhotoField({ label, variant, editor, saving }) {
  const inputId = useId();
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const busy = saving || editor.processing;

  return (
    <div className={`photo-field full photo-field-${variant}`}>
      <span className="photo-label">{label} <span className="optional">(ถ้ามี)</span></span>
      <div className="photo-field-body">
        <div className="photo-preview">
          {editor.url ? <img src={editor.url} alt="" /> : <Icon name="image" />}
        </div>
        <div className="photo-field-controls">
          <div className="photo-actions">
            <input id={inputId} className="sr-only photo-input" type="file" accept={imageAccept} disabled={busy}
              aria-label={label} aria-describedby={editor.error ? `${hintId} ${errorId}` : hintId}
              onChange={editor.choose} />
            <label className="button secondary" htmlFor={inputId}>
              <Icon name="image" />{editor.hasImage ? "เปลี่ยนรูป" : "เลือกรูป"}
            </label>
            {editor.hasImage && (
              <button className="text-button danger" type="button" disabled={busy} onClick={editor.remove}>นำรูปออก</button>
            )}
          </div>
          <p className="field-help" id={hintId}>JPG, PNG หรือ WebP ไม่เกิน {maxImageMB} MB</p>
          {editor.processing && <p className="field-help" role="status">กำลังเตรียมรูป…</p>}
        </div>
      </div>
      {editor.error && <p className="form-error" id={errorId} role="alert">{editor.error}</p>}
    </div>
  );
}
