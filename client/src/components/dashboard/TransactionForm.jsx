import React from "react";
import { createPortal } from "react-dom";
import CustomSelect from "../ui/CustomSelect.jsx";
import { CURRENCIES, PAYMENT_METHODS } from "../../constants/financeConstants.js";

export default function TransactionForm({
  formRef,
  titleInputRef,
  formMode,
  formData,
  categories,
  currency = "USD",
  onChangeFormData,
  onSubmit,
  onReset,
  mobileModalOpen,
  onCloseMobileModal,
}) {
  const currSymbol = CURRENCIES[currency]?.symbol || "$";
  const categoryNames = categories.map((c) => c.name);

  const renderFields = (isMobile = false) => (
    <form onSubmit={onSubmit} className="flex flex-col gap-space-md">
      {/* Segmented Type Selector */}
      <div className="grid grid-cols-2 gap-2 bg-surface-container-low p-1 rounded-lg">
        <button
          type="button"
          onClick={() => onChangeFormData({ ...formData, type: "Income" })}
          className={`py-2 text-center text-body-sm font-headline-sm rounded-md transition-all ${
            formData.type === "Income"
              ? "bg-secondary-fixed/60 text-secondary shadow-xs"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          Income (+)
        </button>
        <button
          type="button"
          onClick={() => onChangeFormData({ ...formData, type: "Expense" })}
          className={`py-2 text-center text-body-sm font-headline-sm rounded-md transition-all ${
            formData.type === "Expense"
              ? "bg-tertiary-fixed/60 text-tertiary shadow-xs"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          Expense (-)
        </button>
      </div>

      {/* Locked Reference ID (Read-only Auto Generated) */}
      <div className="flex flex-col gap-1">
        <label className="font-label-caps text-label-caps uppercase text-on-surface-variant">
          Transaction Reference ID
        </label>
        <div className="bg-surface-container-low px-3 py-2 rounded-lg flex items-center justify-between font-data-sm text-data-sm text-on-surface shadow-sm border border-outline-variant/30 select-none cursor-not-allowed">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[16px] text-primary">lock</span>
            <span className="font-semibold">#{formData.transactionId}</span>
          </div>
          <span className="font-label-caps text-[9px] bg-primary-fixed text-primary px-1.5 py-0.5 rounded">
            {formMode === "create" ? "AUTO-ID" : "LOCKED"}
          </span>
        </div>
      </div>

      {/* Transaction Title */}
      <div className="flex flex-col gap-1">
        <label className="font-label-caps text-label-caps uppercase text-on-surface-variant">
          Transaction Title
        </label>
        <input
          ref={!isMobile ? titleInputRef : undefined}
          type="text"
          required
          value={formData.title}
          onChange={(e) => onChangeFormData({ ...formData, title: e.target.value })}
          placeholder="e.g., Stripe Payout, AWS Cluster"
          className="bg-surface-container-low px-3 py-2.5 rounded-lg font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container shadow-sm"
        />
      </div>

      {/* Amount */}
      <div className="flex flex-col gap-1">
        <label className="font-label-caps text-label-caps uppercase text-on-surface-variant">
          Amount (Base USD — Displayed in {currency})
        </label>
        <div className="relative flex items-center">
          <span className="absolute left-3 font-data-md text-data-md text-on-surface-variant">
            {currSymbol}
          </span>
          <input
            type="number"
            step="0.01"
            min="0.01"
            required
            value={formData.amount}
            onChange={(e) => onChangeFormData({ ...formData, amount: e.target.value })}
            placeholder="0.00"
            className="w-full bg-surface-container-low pl-9 pr-3 py-2.5 rounded-lg font-data-md text-data-md font-semibold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container shadow-sm"
          />
        </div>
      </div>

      {/* Custom Category Dropdown */}
      <div className="relative z-30">
        <CustomSelect
          label="Category"
          value={formData.category}
          onChange={(category) => onChangeFormData({ ...formData, category })}
          options={categoryNames}
          icon="category"
        />
      </div>

      {/* Custom Payment Method Dropdown */}
      <div className="relative z-20">
        <CustomSelect
          label="Payment Method"
          value={formData.paymentMethod}
          onChange={(paymentMethod) => onChangeFormData({ ...formData, paymentMethod })}
          options={PAYMENT_METHODS}
          icon="account_balance"
        />
      </div>

      {/* Transaction Date */}
      <div className="flex flex-col gap-1">
        <label className="font-label-caps text-label-caps uppercase text-on-surface-variant">
          Transaction Date
        </label>
        <input
          type="date"
          required
          value={formData.date}
          onChange={(e) => onChangeFormData({ ...formData, date: e.target.value })}
          className="w-full bg-surface-container-low px-3 py-2.5 rounded-lg font-data-sm text-data-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container shadow-sm"
        />
      </div>

      {/* Notes & Memo */}
      <div className="flex flex-col gap-1">
        <label className="font-label-caps text-label-caps uppercase text-on-surface-variant">
          Notes &amp; Memo
        </label>
        <textarea
          rows="2"
          value={formData.notes}
          onChange={(e) => onChangeFormData({ ...formData, notes: e.target.value })}
          placeholder="Tax deductible operational expense notes..."
          className="bg-surface-container-low p-3 rounded-lg font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container shadow-sm resize-none"
        />
      </div>

      {/* Submit & Reset Actions */}
      <div className="flex flex-col gap-2 pt-space-xs">
        <button
          type="submit"
          className="w-full bg-primary-container hover:bg-primary text-on-primary font-headline-sm text-body-sm py-2.5 px-4 rounded-lg shadow-sm flex items-center justify-center gap-2 transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">save</span>
          <span>{formMode === "create" ? "Save Transaction" : "Update Transaction"}</span>
        </button>
        <button
          type="button"
          onClick={isMobile ? onCloseMobileModal : onReset}
          className="w-full bg-surface-container-low hover:bg-surface-container text-on-surface-variant font-body-sm text-body-sm py-2 px-3 rounded-lg text-center transition-colors"
        >
          {isMobile ? "Cancel" : "Reset Form"}
        </button>
      </div>
    </form>
  );

  return (
    <>
      {/* Desktop Docked Inspector Form (Hidden on mobile/tablet so there are never 2 forms) */}
      <div
        ref={formRef}
        className="hidden lg:flex bg-surface-container-lowest p-space-md rounded-xl shadow-sm border border-outline-variant/25 flex-col gap-space-md animate-fade-up"
      >
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <h3 className="font-headline-md text-headline-md text-on-surface">
              {formMode === "create" ? "Record Transaction" : "Edit Transaction"}
            </h3>
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              Create and validate double-entry item.
            </span>
          </div>
          <span className="font-label-caps text-[10px] bg-primary-fixed text-on-primary-fixed-variant px-2 py-0.5 rounded-full uppercase">
            {formMode === "create" ? "Entry Mode" : "Edit Mode"}
          </span>
        </div>
        {renderFields(false)}
      </div>

      {/* Mobile & Tablet Slide-Up Sheet Modal (Rendered via Portal at root body) */}
      {mobileModalOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            className="lg:hidden fixed inset-0 z-[100] bg-[#0f172a]/45 backdrop-blur-sm flex flex-col justify-end"
            onClick={onCloseMobileModal}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-surface-container-lowest rounded-t-3xl p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto animate-fade-up"
            >
              <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto mb-3" />
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-outline-variant/25">
                <div className="flex flex-col">
                  <span className="font-headline-md text-headline-md text-on-surface">
                    {formMode === "create" ? "Record Transaction" : "Edit Transaction"}
                  </span>
                  <span className="font-body-sm text-xs text-on-surface-variant">
                    Create and validate double-entry item.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onCloseMobileModal}
                  className="w-8 h-8 rounded-full bg-surface-container text-on-surface-variant hover:text-on-surface flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>
              {renderFields(true)}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}