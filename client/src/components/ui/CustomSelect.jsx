import React, { useState, useRef, useEffect } from "react";

export default function CustomSelect({
  value,
  onChange,
  options,
  icon = "category",
  label = "",
  className = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedOption = options.find((opt) =>
    typeof opt === "object" ? opt.value === value : opt === value
  );

  const displayLabel =
    typeof selectedOption === "object" ? selectedOption.label : selectedOption || value;

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative select-none ${isOpen ? "z-50" : "z-10"} ${className}`}
    >
      {label && (
        <label className="block font-label-caps text-label-caps uppercase text-on-surface-variant mb-1">
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={() => setIsOpen((p) => !p)}
        className={`w-full flex items-center justify-between bg-surface-container-low hover:bg-surface-container px-3 py-2.5 rounded-lg text-on-surface font-body-sm text-body-sm shadow-sm border transition-all text-left ${
          isOpen
            ? "border-primary-container ring-2 ring-primary-container/20 bg-white"
            : "border-slate-200/80"
        }`}
      >
        <span className="truncate flex items-center gap-2 min-w-0">
          {icon && (
            <span className="material-symbols-outlined text-[17px] text-primary shrink-0">
              {icon}
            </span>
          )}
          <span className="truncate font-medium text-slate-900">{displayLabel}</span>
        </span>
        <span
          className={`material-symbols-outlined text-[18px] text-on-surface-variant transition-transform duration-200 shrink-0 ${
            isOpen ? "rotate-180 text-primary" : ""
          }`}
        >
          expand_more
        </span>
      </button>

      {isOpen && (
        <ul className="animate-dropdown absolute left-0 right-0 mt-1.5 py-1.5 bg-white rounded-xl border border-slate-200 shadow-[0_18px_40px_rgba(15,23,42,0.18)] z-[100] max-h-60 overflow-y-auto divide-y divide-slate-100">
          {options.map((opt) => {
            const optVal = typeof opt === "object" ? opt.value : opt;
            const optLabel = typeof opt === "object" ? opt.label : opt;
            const isSelected = optVal === value;

            return (
              <li key={optVal} className="bg-white">
                <button
                  type="button"
                  onClick={() => {
                    onChange(optVal);
                    setIsOpen(false);
                  }}
                  className={`w-full px-3.5 py-2.5 text-body-sm flex items-center justify-between gap-2 transition-colors text-left ${
                    isSelected
                      ? "bg-[#eff6ff] text-primary font-semibold"
                      : "bg-white text-slate-800 hover:bg-slate-50"
                  }`}
                >
                  <span className="truncate">{optLabel}</span>
                  {isSelected && (
                    <span className="material-symbols-outlined text-[17px] text-primary shrink-0">
                      check
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}