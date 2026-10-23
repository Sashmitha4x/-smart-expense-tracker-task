import React, { useState, useRef, useEffect } from "react";
import { CURRENCIES, getInitials } from "../../constants/financeConstants.js";

export default function Header({
  user,
  searchQuery,
  onSearchChange,
  isBackendLive,
  onRetrySync,
  onChangeCurrency,
  onTriggerAdd,
  onOpenSettings,
}) {
  const [currOpen, setCurrOpen] = useState(false);
  const currRef = useRef(null);
  const searchInputRef = useRef(null);
  const activeCurr = CURRENCIES[user.currency] || CURRENCIES.USD;

  useEffect(() => {
    const close = (e) => {
      if (currRef.current && !currRef.current.contains(e.target)) setCurrOpen(false);
    };
    const handleShortcut = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", close);
    window.addEventListener("keydown", handleShortcut);
    return () => {
      document.removeEventListener("mousedown", close);
      window.removeEventListener("keydown", handleShortcut);
    };
  }, []);

  return (
    <header className="fixed top-0 left-0 md:left-[260px] right-0 h-16 bg-surface-container-lowest/90 backdrop-blur-md shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-30 px-gutter-mobile md:px-gutter flex items-center justify-between gap-2 border-b border-outline-variant/20">
      {/* Mobile Brand + Live Status */}
      <div className="flex md:hidden items-center gap-2 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center text-on-primary font-headline-sm font-bold shrink-0">
          A
        </div>
        <div className="flex flex-col min-w-0">
          <span className="font-headline-sm text-body-md text-primary font-bold leading-tight truncate">
            FinCore
          </span>
          <button
            type="button"
            onClick={onRetrySync}
            className="flex items-center gap-1 text-left"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isBackendLive ? "bg-secondary animate-pulse" : "bg-tertiary"
              }`}
            ></span>
            <span
              className={`font-data-sm text-[10px] font-semibold ${
                isBackendLive ? "text-secondary" : "text-tertiary"
              }`}
            >
              {isBackendLive ? "Atlas Live" : "Disconnected"}
            </span>
          </button>
        </div>
      </div>

      {/* Desktop Global Search with Working Ctrl+K / ⌘K Shortcut & Clear Button */}
      <div className="hidden md:flex items-center gap-space-sm w-96 bg-surface-container-low focus-within:bg-surface-container-lowest focus-within:ring-2 focus-within:ring-primary-container/30 rounded-lg px-space-sm py-space-xs text-on-surface-variant transition-all">
        <span className="material-symbols-outlined text-[18px]">search</span>
        <input
          ref={searchInputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search transactions by title, ID, category..."
          className="bg-transparent w-full text-on-surface font-body-sm text-body-sm focus:outline-none placeholder:text-on-surface-variant"
        />
        {searchQuery ? (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            className="text-on-surface-variant hover:text-tertiary flex items-center"
            title="Clear search"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        ) : (
          <kbd
            onClick={() => searchInputRef.current?.focus()}
            title="Press Ctrl+K (or ⌘K) to quick-focus search"
            className="cursor-pointer font-data-sm text-[10px] bg-surface-container px-1.5 py-0.5 rounded text-on-surface-variant shrink-0"
          >
            Ctrl+K
          </kbd>
        )}
      </div>

      {/* Right Controls: Currency Dropdown + Add Button + Admin Profile */}
      <div className="flex items-center gap-2 md:gap-space-md shrink-0">
        <div ref={currRef} className="relative">
          <button
            type="button"
            onClick={() => setCurrOpen((p) => !p)}
            className="flex items-center gap-1 bg-surface-container-low hover:bg-surface-container px-2.5 py-1.5 rounded-lg font-data-sm text-data-sm text-on-surface transition-colors"
          >
            <span>
              {activeCurr.code} ({activeCurr.symbol})
            </span>
            <span className="material-symbols-outlined text-[16px]">expand_more</span>
          </button>

          {currOpen && (
            <div className="animate-dropdown absolute right-0 mt-1.5 w-44 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/40 py-1 z-50">
              {Object.values(CURRENCIES).map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => {
                    onChangeCurrency(c.code);
                    setCurrOpen(false);
                  }}
                  className={`w-full px-3 py-2 text-left font-body-sm text-body-sm flex items-center justify-between hover:bg-surface-container-low ${
                    user.currency === c.code ? "text-primary font-semibold bg-primary-fixed/40" : ""
                  }`}
                >
                  <span>{c.name}</span>
                  <span className="font-data-sm text-xs">{c.symbol}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onTriggerAdd}
          className="bg-primary-container hover:bg-primary active:scale-[0.98] text-on-primary font-headline-sm text-body-sm px-2.5 md:px-space-md py-1.5 md:py-space-sm rounded-lg shadow-sm flex items-center gap-1 transition-all"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span className="hidden sm:inline">Add Transaction</span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className="flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full bg-surface-container-low hover:bg-surface-container border border-outline-variant/30 transition-colors"
          title="Open Profile & Settings"
        >
          <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-primary flex items-center justify-center text-on-primary font-headline-sm text-xs font-bold shrink-0">
            {getInitials(user.name)}
          </div>
          <div className="flex flex-col text-left">
            <span className="font-headline-sm text-[11px] sm:text-body-sm text-on-surface leading-tight max-w-[92px] sm:max-w-[130px] truncate">
              {user.name}
            </span>
            <span className="font-body-sm text-[10px] text-on-surface-variant leading-tight">
              Admin
            </span>
          </div>
        </button>
      </div>
    </header>
  );
}