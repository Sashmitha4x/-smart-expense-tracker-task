import React from "react";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "dashboard" },
  { id: "transactions", label: "Transactions", icon: "receipt_long" },
  { id: "reports", label: "Reports & Analytics", icon: "bar_chart" },
  { id: "categories", label: "Categories", icon: "category" },
  { id: "settings", label: "Profile & Settings", icon: "settings" },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  isBackendLive,
  latencyMs,
  isCheckingSync,
  onRetrySync,
}) {
  return (
    <aside className="fixed left-0 top-0 h-full w-[260px] bg-surface-container-lowest shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40 hidden md:flex flex-col justify-between p-space-md border-r border-outline-variant/25">
      <div className="flex flex-col gap-space-lg">
        {/* Brand Header */}
        <div className="flex items-center gap-space-sm px-space-xs py-space-xs">
          <div className="w-9 h-9 rounded-xl bg-primary-container flex items-center justify-center text-on-primary font-headline-md font-extrabold shadow-sm shadow-primary/25">
            A
          </div>
          <div className="flex flex-col">
            <span className="font-headline-sm text-headline-sm text-primary tracking-wide leading-tight font-bold">
              FINCORE
            </span>
            <span className="font-body-sm text-body-sm text-on-surface-variant leading-tight">
              Expense &amp; Income OS
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-space-xs">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center gap-space-sm px-space-md py-space-sm rounded-lg transition-colors text-left ${
                  isActive
                    ? "bg-surface-container text-primary font-headline-sm"
                    : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                <span className="font-body-md text-body-md">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Industry-Grade Database Telemetry Card */}
      <div
        className={`flex flex-col gap-space-sm p-space-sm rounded-xl border transition-colors ${
          isBackendLive
            ? "bg-surface-container-low border-outline-variant/25"
            : "bg-[#fff1f2] border-[#fecdd3]"
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="font-label-caps text-label-caps uppercase text-on-surface-variant">
            Telemetry
          </span>
          <span className="flex h-2.5 w-2.5 relative">
            {isBackendLive ? (
              <>
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-secondary"></span>
              </>
            ) : (
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-tertiary"></span>
            )}
          </span>
        </div>

        <div className="flex flex-col gap-space-xs">
          {isBackendLive ? (
            <span className="font-data-sm text-data-sm text-secondary font-semibold">
              Atlas: Connected ({latencyMs ?? 22}ms)
            </span>
          ) : (
            <span className="font-data-sm text-data-sm text-tertiary font-semibold">
              Atlas: Disconnected
            </span>
          )}
          <span className="font-data-sm text-data-sm text-on-surface-variant">
            4.2 MB / 512 MB Used
          </span>
        </div>

        <div className="w-full bg-surface-dim rounded-full h-1">
          <div
            className={`h-1 rounded-full ${
              isBackendLive ? "bg-secondary w-[8%]" : "bg-tertiary w-[100%]"
            }`}
          ></div>
        </div>

        <div className="pt-space-xs flex items-center justify-between text-on-surface-variant font-data-sm text-data-sm">
          <span className="flex items-center gap-1 text-on-surface-variant">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isBackendLive ? "bg-secondary" : "bg-tertiary"
              }`}
            ></span>
            {isBackendLive ? "Cluster Live" : "Offline Cache"}
          </span>
          <button
            type="button"
            onClick={onRetrySync}
            disabled={isCheckingSync}
            className="hover:text-primary transition-colors text-[11px] underline font-semibold"
          >
            {isCheckingSync ? "Syncing..." : "Retry"}
          </button>
        </div>
      </div>
    </aside>
  );
}