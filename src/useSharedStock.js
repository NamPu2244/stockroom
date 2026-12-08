import { useCallback, useEffect, useRef, useState } from "react";
import { readShared, sendShared } from "./shared.js";

export default function useSharedStock() {
  const [stock, setStock] = useState(null);
  const [error, setError] = useState("");
  const pendingRead = useRef(null);

  const refresh = useCallback(async () => {
    pendingRead.current?.abort();
    const request = new AbortController();
    pendingRead.current = request;
    try {
      const latest = await readShared(request.signal);
      if (request.signal.aborted) return;
      setStock((current) => current && current.revision > latest.revision ? current : latest);
      setError("");
    } catch (failure) {
      if (!request.signal.aborted) setError(failure.message);
    } finally {
      if (pendingRead.current === request) pendingRead.current = null;
    }
  }, []);

  useEffect(() => {
    function whenVisible() {
      if (document.visibilityState === "visible") void refresh();
    }
    void refresh();
    const interval = window.setInterval(whenVisible, 15000);
    window.addEventListener("focus", whenVisible);
    document.addEventListener("visibilitychange", whenVisible);
    return () => {
      pendingRead.current?.abort();
      window.clearInterval(interval);
      window.removeEventListener("focus", whenVisible);
      document.removeEventListener("visibilitychange", whenVisible);
    };
  }, [refresh]);

  function apply(latest) {
    pendingRead.current?.abort();
    setStock((current) => current && current.revision > latest.revision ? current : latest);
    setError("");
  }

  async function write(input) {
    try {
      apply(await sendShared(input));
    } catch (failure) {
      if (["conflict", "unauthorized", "import-closed"].includes(failure.code)) void refresh();
      throw failure;
    }
  }

  async function session(action, password) {
    const result = await sendShared({ action, password });
    pendingRead.current?.abort();
    setStock((current) => current && { ...current, canEdit: result.canEdit });
    void refresh();
  }

  return { stock, error, refresh, apply, write, session };
}
