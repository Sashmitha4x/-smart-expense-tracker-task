import React from "react";

export default function Toast({ toast, onDismiss }) {
  if (!toast.visible) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 max-w-sm w-full animate-dropdown">
      <div
        className={`p-3.5 rounded-xl shadow-xl border flex items-start gap-3 ${
          toast.isError
            ? "bg-[#fff1f2] border-[#fecdd3] text-tertiary"
            : "bg-surface-container-lowest border-outline-variant/40 text-on-surface"
        }`}
      >
        <span
          className={`material-symbols-outlined text-[20px] mt-0.5 ${
            toast.isError ? "text-tertiary" : "text-secondary"
          }`}
        >
          {toast.isError ? "error" : "check_circle"}
        </span>
        <div className="flex-1 min-w-0">
          <p className="font-headline-sm text-body-sm font-bold">{toast.title}</p>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
            {toast.message}
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="text-on-surface-variant hover:text-on-surface"
        >
          <span className="material-symbols-outlined text-[16px]">close</span>
        </button>
      </div>
    </div>
  );
}