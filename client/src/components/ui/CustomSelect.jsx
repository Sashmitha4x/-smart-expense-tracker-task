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
    <div ref={containerRef} className={`relative select-none ${className}`}>
      {label && (
        <label className="block font-label-caps text-label-caps uppercase text-on-surface-variant mb-1">
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={() => setIsOpen((p) => !p)}
        className={`w-full flex items-center justify-between bg-surface-container-low hover:bg-surface-container px-3 py-2 rounded-lg text-on-surface font-body-sm text-body-sm shadow-sm border transition-all text-left ${
          isOpen
            ? "border-primary-container ring-2 ring-primary-container/15 bg-surface-container-lowest"
            : "border-transparent"
        }`}
      >
        <span className="truncate flex items-center gap-1.5 min-w-0">
          {icon && (
            <span className="material-symbols-outlined text-[16px] text-primary shrink-0">
              {icon}
            </span>
          )}
          <span className="truncate font-medium">{displayLabel}</span>
        </span>
        <span
          className={`material-symbols-outlined text-[16px] text-on-surface-variant transition-transform duration-200 shrink-0 ${
            isOpen ? "rotate-180 text-primary" : ""
          }`}
        >
          expand_more
        </span>
      </button>

      {isOpen && (
        <ul className="animate-dropdown absolute left-0 right-0 mt-1.5 py-1 bg-surface-container-lowest rounded-xl border border-outline-variant/40 shadow-[0_12px_32px_rgba(15,23,42,0.12)] z-50 max-h-60 overflow-y-auto">
          {options.map((opt) => {
            const optVal = typeof opt === "object" ? opt.value : opt;
            const optLabel = typeof opt === "object" ? opt.label : opt;
            const isSelected = optVal === value;

            return (
              <li key={optVal}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(optVal);
                    setIsOpen(false);
                  }}
                  className={`w-full px-3 py-2 text-body-sm flex items-center justify-between gap-2 transition-colors text-left ${
                    isSelected
                      ? "bg-primary-fixed/60 text-primary font-semibold"
                      : "text-on-surface hover:bg-surface-container-low"
                  }`}
                >
                  <span className="truncate">{optLabel}</span>
                  {isSelected && (
                    <span className="material-symbols-outlined text-[16px] text-primary shrink-0">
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