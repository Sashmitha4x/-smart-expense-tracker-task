import React, { useState } from "react";
import CustomSelect from "../ui/CustomSelect.jsx";
import {
  PAYMENT_METHODS,
  TIME_HORIZONS,
  formatMoney,
} from "../../constants/financeConstants.js";

export default function TransactionLedger({
  transactions,
  metrics,
  categories,
  currency,
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeChange,
  categoryFilter,
  onCategoryChange,
  timeFilter,
  onTimeChange,
  methodFilter,
  onMethodChange,
  hasActiveFilters,
  onResetFilters,
  onEdit,
  onDelete,
}) {
  const [page, setPage] = useState(1);
  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(transactions.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = transactions.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const categoryOptions = [
    { value: "ALL", label: "All Categories" },
    ...categories.map((c) => ({ value: c.name, label: `${c.emoji || "📁"} ${c.name}` })),
  ];

  const methodOptions = [
    { value: "ALL", label: "All Methods" },
    ...PAYMENT_METHODS.map((m) => ({ value: m, label: m })),
  ];

  return (
    <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm border border-outline-variant/25 flex flex-col gap-space-md animate-fade-up">
      {/* Header & Count */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm">
        <div className="flex items-center gap-space-sm flex-wrap">
          <h2 className="font-headline-md text-headline-md text-on-surface">
            Transaction Activity
          </h2>
          <span className="font-data-sm text-data-sm bg-surface-container px-2.5 py-0.5 rounded-full text-on-surface-variant">
            {transactions.length} Records
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                onResetFilters();
                setPage(1);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-tertiary-fixed/70 hover:bg-tertiary-fixed text-tertiary font-headline-sm text-xs transition-colors"
              title="Reset all active filters"
            >
              <span className="material-symbols-outlined text-[15px]">filter_alt_off</span>
              <span>Clear Filters</span>
            </button>
          )}
        </div>
        <div className="flex items-center gap-1 text-on-surface-variant font-data-sm text-data-sm">
          <span>Showing</span>
          <span className="font-semibold text-on-surface">{paginated.length}</span>
          <span>of {transactions.length}</span>
        </div>
      </div>

      {/* Segmented Type Switcher + Search with Clear Icon */}
      <div className="flex flex-wrap items-center justify-between gap-space-sm">
        <div className="inline-flex bg-surface-container-low p-1 rounded-lg">
          <button
            type="button"
            onClick={() => {
              onTypeChange("ALL");
              setPage(1);
            }}
            className={`px-3 py-1 text-body-sm rounded-md transition-all ${
              typeFilter === "ALL"
                ? "bg-surface-container-lowest text-primary font-headline-sm shadow-sm"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            All ({metrics.totalCount})
          </button>
          <button
            type="button"
            onClick={() => {
              onTypeChange("Income");
              setPage(1);
            }}
            className={`px-3 py-1 text-body-sm rounded-md transition-all ${
              typeFilter === "Income"
                ? "bg-surface-container-lowest text-secondary font-headline-sm shadow-sm"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            Income ({metrics.incomeCount})
          </button>
          <button
            type="button"
            onClick={() => {
              onTypeChange("Expense");
              setPage(1);
            }}
            className={`px-3 py-1 text-body-sm rounded-md transition-all ${
              typeFilter === "Expense"
                ? "bg-surface-container-lowest text-tertiary font-headline-sm shadow-sm"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            Expenses ({metrics.expenseCount})
          </button>
        </div>

        <div className="flex items-center gap-2 bg-surface-container-low rounded-lg px-3 py-1.5 text-on-surface-variant flex-1 min-w-[180px] max-w-xs relative">
          <span className="material-symbols-outlined text-[16px]">search</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              onSearchChange(e.target.value);
              setPage(1);
            }}
            placeholder="Filter ledger entries..."
            className="bg-transparent w-full pr-6 text-on-surface font-body-sm text-body-sm focus:outline-none placeholder:text-on-surface-variant"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                onSearchChange("");
                setPage(1);
              }}
              className="text-on-surface-variant hover:text-tertiary flex items-center"
              title="Clear search"
            >
              <span className="material-symbols-outlined text-[16px]">cancel</span>
            </button>
          )}
        </div>
      </div>

      {/* 3 Custom Dropdowns Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm pt-space-xs">
        <CustomSelect
          label="Category"
          value={categoryFilter}
          onChange={(v) => {
            onCategoryChange(v);
            setPage(1);
          }}
          options={categoryOptions}
          icon="category"
        />
        <CustomSelect
          label="Time Horizon"
          value={timeFilter}
          onChange={(v) => {
            onTimeChange(v);
            setPage(1);
          }}
          options={TIME_HORIZONS}
          icon="date_range"
        />
        <CustomSelect
          label="Payment Method"
          value={methodFilter}
          onChange={(v) => {
            onMethodChange(v);
            setPage(1);
          }}
          options={methodOptions}
          icon="credit_card"
        />
      </div>

      {/* Empty State when no records match or new user account has 0 records */}
      {paginated.length === 0 ? (
        <div className="py-12 px-4 text-center bg-surface-container-low/50 rounded-xl border border-dashed border-outline-variant/50 flex flex-col items-center gap-2">
          <span className="material-symbols-outlined text-[36px] text-primary">
            receipt_long
          </span>
          <h3 className="font-headline-sm text-headline-sm text-on-surface">
            {hasActiveFilters
              ? "No transactions match your active filters"
              : "Your Personal Ledger is Ready"}
          </h3>
          <p className="font-body-sm text-body-sm text-on-surface-variant max-w-md">
            {hasActiveFilters
              ? "Try clearing your search or category filters to view all records."
              : "Use the 'Record Transaction' form to log your first real Income or Expense entry into MongoDB Atlas."}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                onResetFilters();
                setPage(1);
              }}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary-container text-on-primary font-headline-sm text-body-sm shadow-xs"
            >
              <span className="material-symbols-outlined text-[16px]">filter_alt_off</span>
              <span>Reset All Filters</span>
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto rounded-lg border border-outline-variant/20">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low text-on-surface-variant font-label-caps text-label-caps uppercase tracking-wider">
                  <th className="py-3 px-3">Transaction ID</th>
                  <th className="py-3 px-3">Details &amp; Notes</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3">Date &amp; Method</th>
                  <th className="py-3 px-3 text-right">Amount</th>
                  <th className="py-3 px-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20 font-body-sm text-body-sm">
                {paginated.map((txn) => (
                  <tr
                    key={txn.transactionId}
                    className="hover:bg-surface-container-low/70 transition-colors"
                  >
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className="font-data-sm text-[11px] font-semibold text-on-surface bg-surface-container px-2 py-1 rounded inline-flex items-center gap-1">
                        <span className="material-symbols-outlined text-[12px] text-on-surface-variant">
                          lock
                        </span>
                        #{txn.transactionId}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-headline-sm text-body-sm text-on-surface">
                        {txn.title}
                      </div>
                      <div className="font-body-sm text-[11px] text-on-surface-variant truncate max-w-[220px]">
                        {txn.notes || "Verified ledger transaction"}
                      </div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-primary-fixed/70 text-on-primary-fixed-variant text-[11px] font-medium">
                        {txn.category}
                      </span>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      {txn.type === "Income" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-fixed/50 text-secondary font-data-sm text-[11px]">
                          <span className="h-1.5 w-1.5 rounded-full bg-secondary"></span>
                          Income
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tertiary-fixed/50 text-tertiary font-data-sm text-[11px]">
                          <span className="h-1.5 w-1.5 rounded-full bg-tertiary"></span>
                          Expense
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-data-sm text-[11px] text-on-surface">{txn.date}</div>
                      <div className="font-body-sm text-[11px] text-on-surface-variant">
                        {txn.paymentMethod}
                      </div>
                    </td>
                    <td
                      className={`py-3 px-3 text-right whitespace-nowrap font-data-md text-data-md font-semibold ${
                        txn.type === "Income" ? "text-secondary" : "text-tertiary"
                      }`}
                    >
                      {formatMoney(txn.amount, currency, true, txn.type)}
                    </td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit(txn)}
                          className="p-1.5 rounded text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors"
                          title="Edit Entry"
                        >
                          <span className="material-symbols-outlined text-[18px]">edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(txn.transactionId)}
                          className="p-1.5 rounded text-on-surface-variant hover:text-tertiary hover:bg-error-container transition-colors"
                          title="Delete Entry"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards View */}
          <div className="flex flex-col gap-space-sm md:hidden">
            {paginated.map((txn) => (
              <div
                key={txn.transactionId}
                className="bg-surface-container-low p-space-sm rounded-lg flex flex-col gap-2 border border-outline-variant/25"
              >
                <div className="flex items-center justify-between">
                  <span className="font-data-sm text-[11px] bg-surface-container px-2 py-0.5 rounded text-on-surface inline-flex items-center gap-1">
                    <span className="material-symbols-outlined text-[11px]">lock</span>#
                    {txn.transactionId}
                  </span>
                  <span
                    className={`font-data-md text-data-md font-semibold ${
                      txn.type === "Income" ? "text-secondary" : "text-tertiary"
                    }`}
                  >
                    {formatMoney(txn.amount, currency, true, txn.type)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-headline-sm text-body-sm text-on-surface">
                      {txn.title}
                    </div>
                    <div className="text-[11px] text-on-surface-variant">{txn.category}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(txn)}
                      className="p-1.5 rounded bg-surface-container-lowest text-primary"
                    >
                      <span className="material-symbols-outlined text-[16px]">edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(txn.transactionId)}
                      className="p-1.5 rounded bg-error-container text-tertiary"
                    >
                      <span className="material-symbols-outlined text-[16px]">delete</span>
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[11px] font-data-sm text-on-surface-variant border-t border-outline-variant/20 pt-1.5">
                  <span>
                    {txn.date} · {txn.paymentMethod}
                  </span>
                  <span
                    className={
                      txn.type === "Income"
                        ? "text-secondary font-semibold"
                        : "text-tertiary font-semibold"
                    }
                  >
                    {txn.type}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Pagination Footer */}
      <div className="flex items-center justify-between pt-space-xs">
        <div className="font-data-sm text-data-sm text-on-surface-variant">
          Page <span className="font-semibold text-on-surface">{currentPage}</span> of{" "}
          <span className="font-semibold text-on-surface">{totalPages}</span>
        </div>
        <div className="inline-flex items-center gap-2">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface font-body-sm text-body-sm disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface font-body-sm text-body-sm disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}