import React from "react";

export default function MobileBottomNav({ activeTab, onSelectTab, onTriggerAdd }) {
  const navBtnClass = (isActive) =>
    `flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl transition-all ${
      isActive
        ? "text-primary font-headline-sm font-bold"
        : "text-on-surface-variant hover:text-on-surface font-medium"
    }`;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-[68px] bg-white/95 backdrop-blur-md shadow-[0_-4px_20px_rgba(15,23,42,0.08)] px-2 grid grid-cols-5 items-center z-40 border-t border-slate-200/80 select-none">
      {/* 1. Overview */}
      <button
        type="button"
        onClick={() => onSelectTab("dashboard")}
        className={navBtnClass(activeTab === "dashboard")}
      >
        <span
          className={`material-symbols-outlined text-[22px] px-2.5 py-0.5 rounded-full transition-colors ${
            activeTab === "dashboard" ? "bg-primary-fixed/70 text-primary" : ""
          }`}
        >
          dashboard
        </span>
        <span className="text-[11px] leading-tight">Overview</span>
      </button>

      {/* 2. Activity */}
      <button
        type="button"
        onClick={() => onSelectTab("transactions")}
        className={navBtnClass(activeTab === "transactions")}
      >
        <span
          className={`material-symbols-outlined text-[22px] px-2.5 py-0.5 rounded-full transition-colors ${
            activeTab === "transactions" ? "bg-primary-fixed/70 text-primary" : ""
          }`}
        >
          receipt_long
        </span>
        <span className="text-[11px] leading-tight">Activity</span>
      </button>

      {/* 3. Center Floating + Action Button */}
      <div className="flex flex-col items-center justify-center">
        <button
          type="button"
          onClick={onTriggerAdd}
          className="w-13 h-13 p-3 rounded-full bg-primary-container hover:bg-primary text-on-primary -mt-7 ring-4 ring-white shadow-[0_8px_20px_rgba(37,99,235,0.38)] flex items-center justify-center active:scale-95 transition-all"
          aria-label="Record Transaction"
        >
          <span className="material-symbols-outlined text-[26px]">add</span>
        </button>
        <span className="text-[10px] font-semibold text-primary mt-0.5 leading-none">
          Record
        </span>
      </div>

      {/* 4. Reports */}
      <button
        type="button"
        onClick={() => onSelectTab("reports")}
        className={navBtnClass(activeTab === "reports" || activeTab === "categories")}
      >
        <span
          className={`material-symbols-outlined text-[22px] px-2.5 py-0.5 rounded-full transition-colors ${
            activeTab === "reports" || activeTab === "categories"
              ? "bg-primary-fixed/70 text-primary"
              : ""
          }`}
        >
          bar_chart
        </span>
        <span className="text-[11px] leading-tight">Reports</span>
      </button>

      {/* 5. Settings */}
      <button
        type="button"
        onClick={() => onSelectTab("settings")}
        className={navBtnClass(activeTab === "settings")}
      >
        <span
          className={`material-symbols-outlined text-[22px] px-2.5 py-0.5 rounded-full transition-colors ${
            activeTab === "settings" ? "bg-primary-fixed/70 text-primary" : ""
          }`}
        >
          settings
        </span>
        <span className="text-[11px] leading-tight">Settings</span>
      </button>
    </nav>
  );
}