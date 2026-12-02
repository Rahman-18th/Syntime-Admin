import { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";

import type { ConfirmOptions } from "./confirm.types";

interface Props {
  open: boolean;
  options: ConfirmOptions | null;

  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  open,
  options,
  onConfirm,
  onCancel,
}: Props) {
  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCancel();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onCancel]);

  if (!open || !options) {
    return null;
  }

  const danger = options.tone === "danger";

  return (
    <div className="confirm-backdrop" onMouseDown={onCancel}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        className="confirm-dialog"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="confirm-header">
          <div
            className={
              danger ? "confirm-icon confirm-icon-danger" : "confirm-icon"
            }
          >
            <AlertTriangle size={20} />
          </div>

          <button
            type="button"
            className="icon-button"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
          >
            <X size={16} />
          </button>
        </div>

        <div className="confirm-content">
          <h3 id="confirm-dialog-title">{options.title}</h3>

          <p>{options.message}</p>
        </div>

        <div className="confirm-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={onCancel}
          >
            {options.cancelText ?? "Cancel"}
          </button>

          <button
            type="button"
            className={danger ? "danger-button" : "primary-button"}
            onClick={onConfirm}
          >
            {options.confirmText ?? "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}
