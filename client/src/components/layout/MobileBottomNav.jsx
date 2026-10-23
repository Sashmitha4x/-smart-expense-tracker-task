import React from "react";

export default function MobileBottomNav({ activeTab, onSelectTab, onTriggerAdd }) {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-surface-container-lowest shadow-[0_-1px_8px_rgba(0,0,0,0.06)] py-space-xs px-space-md flex items-center justify-around z-40 border-t border-outline-variant/25">
      <button
        type="button"
        onClick={() => onSelectTab("dashboard")}
        className={`flex flex-col items-center text-[11px] ${
          activeTab === "dashboard"
            ? "text-primary font-semibold"
            : "text-on-surface-variant"
        }`}
      >
        <span className="material-symbols-outlined text-[20px]">dashboard</span>
        <span>Overview</span>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab("transactions")}
        className={`flex flex-col items-center text-[11px] ${
          activeTab === "transactions"
            ? "text-primary font-semibold"
            : "text-on-surface-variant"
        }`}
      >
        <span className="material-symbols-outlined text-[20px]">receipt_long</span>
        <span>Activity</span>
      </button>

      <button
        type="button"
        onClick={onTriggerAdd}
        className="bg-primary-container text-on-primary p-space-sm rounded-full -mt-6 shadow-lg flex items-center justify-center active:scale-95 transition-transform"
        aria-label="Add Transaction"
      >
        <span className="material-symbols-outlined text-[24px]">add</span>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab("reports")}
        className={`flex flex-col items-center text-[11px] ${
          activeTab === "reports" || activeTab === "categories"
            ? "text-primary font-semibold"
            : "text-on-surface-variant"
        }`}
      >
        <span className="material-symbols-outlined text-[20px]">bar_chart</span>
        <span>Reports</span>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab("settings")}
        className={`flex flex-col items-center text-[11px] ${
          activeTab === "settings"
            ? "text-primary font-semibold"
            : "text-on-surface-variant"
        }`}
      >
        <span className="material-symbols-outlined text-[20px]">settings</span>
        <span>Settings</span>
      </button>
    </nav>
  );
}