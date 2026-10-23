import React, { useState, useRef, useEffect } from "react";

export default function ExportMenu({
  onExportPDF,
  onExportExcel,
  onExportCSV,
  label = "Export Report",
  variant = "secondary",
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const btnClasses =
    variant === "primary"
      ? "bg-primary-container hover:bg-primary text-on-primary shadow-sm"
      : "bg-surface-container-lowest hover:bg-surface-container-low text-on-surface border border-outline-variant/40 shadow-xs";

  return (
    <div ref={menuRef} className="relative inline-block text-left select-none">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className={`inline-flex items-center gap-1.5 font-headline-sm text-body-sm px-space-md py-2 rounded-lg transition-all ${btnClasses}`}
      >
        <span className="material-symbols-outlined text-[18px]">download</span>
        <span>{label}</span>
        <span
          className={`material-symbols-outlined text-[16px] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        >
          expand_more
        </span>
      </button>

      {open && (
        <div className="animate-dropdown absolute right-0 mt-1.5 w-60 bg-surface-container-lowest rounded-xl border border-outline-variant/40 shadow-[0_14px_34px_rgba(15,23,42,0.14)] py-1.5 z-50">
          <div className="px-3 py-1 border-b border-outline-variant/20">
            <span className="font-label-caps text-[10px] uppercase text-on-surface-variant">
              Select Export Format
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              onExportPDF();
              setOpen(false);
            }}
            className="w-full px-3.5 py-2.5 text-left hover:bg-surface-container-low flex items-center gap-3 transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-[#fff1f2] text-tertiary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]">picture_as_pdf</span>
            </div>
            <div>
              <div className="font-headline-sm text-body-sm text-on-surface">
                PDF Financial Statement
              </div>
              <div className="text-[11px] text-on-surface-variant">
                Print-ready executive report (.pdf)
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              onExportExcel();
              setOpen(false);
            }}
            className="w-full px-3.5 py-2.5 text-left hover:bg-surface-container-low flex items-center gap-3 transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-[#ecfdf5] text-secondary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]">table_view</span>
            </div>
            <div>
              <div className="font-headline-sm text-body-sm text-on-surface">
                Excel Workbook (.xls)
              </div>
              <div className="text-[11px] text-on-surface-variant">
                Formatted spreadsheet with totals
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              onExportCSV();
              setOpen(false);
            }}
            className="w-full px-3.5 py-2.5 text-left hover:bg-surface-container-low flex items-center gap-3 transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-primary-fixed/60 text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]">csv</span>
            </div>
            <div>
              <div className="font-headline-sm text-body-sm text-on-surface">
                CSV Raw Dataset (.csv)
              </div>
              <div className="text-[11px] text-on-surface-variant">
                Sanitized comma-separated values
              </div>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}