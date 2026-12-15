import { useCallback, useEffect, useRef, useState } from "react";
import { TriangleAlert, CircleHelp } from "lucide-react";

import { ConfirmContext } from "../utils/confirm";
import "../styles/confirm.css";

const DEFAULTS = {
  title: "Konfirmasi",
  message: "",
  confirmText: "Ya, lanjutkan",
  cancelText: "Batal",
  tone: "primary",
};

function ConfirmProvider({ children }) {
  const [dialog, setDialog] = useState(null);

  const resolverRef = useRef(null);
  const cancelRef = useRef(null);
  const confirmRef = useRef(null);

  const close = useCallback((result) => {
    resolverRef.current?.(result);
    resolverRef.current = null;
    setDialog(null);
  }, []);

  const confirm = useCallback((options = {}) => {
    const config =
      typeof options === "string" ? { message: options } : options;

    // Jika masih ada dialog yang terbuka, anggap dibatalkan
    resolverRef.current?.(false);

    return new Promise((resolve) => {
      resolverRef.current = resolve;
      setDialog({ ...DEFAULTS, ...config });
    });
  }, []);

  // Fokus, tombol keyboard, dan kunci scroll saat dialog terbuka
  useEffect(() => {
    if (!dialog) return undefined;

    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    // Untuk aksi berbahaya, fokus awal di tombol Batal
    const initialButton =
      dialog.tone === "danger" ? cancelRef.current : confirmRef.current;

    initialButton?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close(false);
        return;
      }

      // Fokus tetap berada di antara dua tombol
      if (event.key === "Tab") {
        const buttons = [cancelRef.current, confirmRef.current];
        const index = buttons.indexOf(document.activeElement);

        event.preventDefault();

        if (event.shiftKey) {
          buttons[index <= 0 ? 1 : 0]?.focus();
        } else {
          buttons[index === 0 ? 1 : 0]?.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [dialog, close]);

  const isDanger = dialog?.tone === "danger";

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}

      {dialog && (
        <div
          className="cf-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close(false);
          }}
        >
          <div
            className={`cf-dialog ${isDanger ? "cf-danger" : "cf-primary"}`}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="cf-title"
            aria-describedby="cf-message"
          >
            <span className="cf-icon" aria-hidden="true">
              {isDanger ? (
                <TriangleAlert size={26} />
              ) : (
                <CircleHelp size={26} />
              )}
            </span>

            <h2 id="cf-title" className="cf-title">
              {dialog.title}
            </h2>

            <p id="cf-message" className="cf-message">
              {dialog.message}
            </p>

            <div className="cf-actions">
              <button
                ref={cancelRef}
                type="button"
                className="cf-btn cf-btn-cancel"
                onClick={() => close(false)}
              >
                {dialog.cancelText}
              </button>

              <button
                ref={confirmRef}
                type="button"
                className="cf-btn cf-btn-confirm"
                onClick={() => close(true)}
              >
                {dialog.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export default ConfirmProvider;
