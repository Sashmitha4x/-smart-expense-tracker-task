import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { formatMoney } from "../../constants/financeConstants.js";

export default function DeleteConfirmModal({
  transaction,
  currency = "USD",
  isDeleting,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!transaction) return;
    const onKey = (e) => {
      if (e.key === "Escape" && !isDeleting) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [transaction, isDeleting, onCancel]);

  if (!transaction) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#0f172a]/45 backdrop-blur-md transition-opacity"
      onClick={() => !isDeleting && onCancel()}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-surface-container-lowest max-w-md w-full p-6 rounded-2xl shadow-[0_24px_60px_rgba(15,23,42,0.22)] border border-outline-variant/40 flex flex-col gap-4 animate-dropdown"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-error-container/80 border border-tertiary/20 flex items-center justify-center text-tertiary shrink-0">
              <span className="material-symbols-outlined text-[26px]">warning</span>
            </div>
            <div className="flex flex-col">
              <h4 className="font-headline-md text-headline-md text-on-surface">
                Delete Financial Record?
              </h4>
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                This action cannot be undone.
              </span>
            </div>
          </div>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
            className="w-8 h-8 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container flex items-center justify-center transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
          This will permanently purge this entry from the MongoDB Atlas production cluster and
          automatically recalculate current monthly cash-flow aggregates.
        </p>

        {/* Record Preview Card */}
        <div className="bg-surface-container-low p-3.5 rounded-xl flex flex-col gap-1 font-data-sm text-data-sm border border-outline-variant/30">
          <div className="flex items-center justify-between text-on-surface-variant text-[11px]">
            <span>#{transaction.transactionId}</span>
            <span>{transaction.date}</span>
          </div>
          <div className="flex items-center justify-between font-headline-sm text-body-sm text-on-surface">
            <span className="truncate pr-2">{transaction.title}</span>
            <span
              className={`font-data-md shrink-0 ${
                transaction.type === "Income" ? "text-secondary" : "text-tertiary"
              }`}
            >
              {formatMoney(transaction.amount, currency, true, transaction.type)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-headline-sm text-body-sm transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            className="px-4 py-2.5 rounded-xl bg-tertiary hover:bg-tertiary-container text-on-tertiary font-headline-sm text-body-sm shadow-[0_4px_14px_rgba(172,0,49,0.3)] transition-all flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[17px]">delete_forever</span>
            <span>{isDeleting ? "Deleting..." : "Yes, Delete Record"}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}