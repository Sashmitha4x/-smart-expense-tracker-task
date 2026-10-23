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
    <header className="fixed top-0 left-0 md:left-[260px] right-0 h-16 bg-surface-container-lowest/95 backdrop-blur-md shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-30 px-3 sm:px-gutter-mobile md:px-gutter flex items-center justify-between gap-2 border-b border-outline-variant/20">
      {/* Mobile Brand + Live Status (Protected with shrink-0 so it never gets crushed) */}
      <div className="flex md:hidden items-center gap-2 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center text-on-primary font-headline-sm font-bold shadow-xs shrink-0">
          A
        </div>
        <div className="flex flex-col">
          <span className="font-headline-sm text-[14px] text-primary font-extrabold leading-none tracking-tight">
            FinCore
          </span>
          <button
            type="button"
            onClick={onRetrySync}
            className="flex items-center gap-1 text-left mt-1"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                isBackendLive ? "bg-secondary animate-pulse" : "bg-tertiary"
              }`}
            ></span>
            <span
              className={`font-data-sm text-[10px] font-semibold leading-none whitespace-nowrap ${
                isBackendLive ? "text-secondary" : "text-tertiary"
              }`}
            >
              {isBackendLive ? "Atlas Live" : "Offline"}
            </span>
          </button>
        </div>
      </div>

      {/* Desktop Global Search with Working Ctrl+K / ⌘K Shortcut & Clear Button */}
      <div className="hidden md:flex items-center gap-space-sm w-80 lg:w-96 bg-surface-container-low focus-within:bg-surface-container-lowest focus-within:ring-2 focus-within:ring-primary-container/30 rounded-lg px-space-sm py-space-xs text-on-surface-variant transition-all">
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

      {/* Right Controls: Currency Dropdown + Desktop Add Button + Admin Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 md:gap-space-md shrink-0">
        {/* Compact Currency Selector */}
        <div ref={currRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setCurrOpen((p) => !p)}
            className="flex items-center gap-0.5 sm:gap-1 bg-surface-container-low hover:bg-surface-container px-2 sm:px-2.5 py-1.5 rounded-lg font-data-sm text-[11px] sm:text-data-sm text-on-surface border border-outline-variant/25 transition-colors"
          >
            <span className="font-semibold">{activeCurr.code}</span>
            <span className="hidden xs:inline text-on-surface-variant">
              ({activeCurr.symbol})
            </span>
            <span className="material-symbols-outlined text-[15px]">expand_more</span>
          </button>

          {currOpen && (
            <div className="animate-dropdown absolute right-0 mt-1.5 w-44 bg-white rounded-xl shadow-xl border border-slate-200 py-1 z-50">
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

        {/* + Add Transaction Button (Hidden on mobile phones since Bottom Nav has the main + button) */}
        <button
          type="button"
          onClick={onTriggerAdd}
          className="hidden md:flex bg-primary-container hover:bg-primary active:scale-[0.98] text-on-primary font-headline-sm text-body-sm px-space-md py-space-sm rounded-lg shadow-sm items-center gap-1.5 transition-all shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>Add Transaction</span>
        </button>

        {/* Logged-In Admin Pill — Clean & Balanced on Both Mobile and Desktop */}
        <button
          type="button"
          onClick={onOpenSettings}
          className="flex items-center gap-1.5 pl-1 pr-2 sm:pl-1.5 sm:pr-2.5 py-1 rounded-full bg-surface-container-low hover:bg-surface-container border border-outline-variant/30 transition-colors shrink-0"
          title="Open Profile & Settings"
        >
          <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-primary flex items-center justify-center text-on-primary font-headline-sm text-[11px] font-bold shrink-0">
            {getInitials(user.name)}
          </div>
          <div className="flex flex-col text-left">
            <span className="font-headline-sm text-[11px] sm:text-body-sm text-on-surface leading-tight max-w-[78px] sm:max-w-[130px] truncate">
              {user.name}
            </span>
            <span className="font-body-sm text-[9px] sm:text-[10px] text-on-surface-variant leading-tight">
              Admin
            </span>
          </div>
        </button>
      </div>
    </header>
  );
}