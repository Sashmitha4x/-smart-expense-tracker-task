import React, { useState, useMemo } from "react";
import {
  MONTHLY_TREND_DATA,
  formatMoney,
} from "../../constants/financeConstants.js";
import ExportMenu from "../ui/ExportMenu.jsx";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"];

export default function ReportsAndCategoriesView({
  user,
  transactions,
  categories,
  metrics,
  currency = "USD",
  onExportPDF,
  onExportExcel,
  onExportCSV,
  onAddCategory,
  onDeleteCategory,
}) {
  const [catFilter, setCatFilter] = useState("ALL");
  const [showNewCatModal, setShowNewCatModal] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatType, setNewCatType] = useState("Expense");
  const [newCatCap, setNewCatCap] = useState("1500");

  // Compute dynamic monthly bars from user's real transactions (or Demo baseline if in Demo mode)
  const chartData = useMemo(() => {
    if (user?.isDemo) {
      return MONTHLY_TREND_DATA.map((item) =>
        item.current
          ? { ...item, income: metrics.totalIncome, expense: metrics.totalExpense }
          : item
      );
    }

    const buckets = MONTH_LABELS.map((m, idx) => ({
      month: m,
      monthNum: idx + 1,
      income: 0,
      expense: 0,
      current: idx === 9,
    }));

    transactions.forEach((t) => {
      const parts = String(t.date || "").split("-");
      const mNum = parseInt(parts[1] || "10", 10);
      const bucket = buckets.find((b) => b.monthNum === mNum) || buckets[9];
      if (t.type === "Income") bucket.income += Number(t.amount || 0);
      else bucket.expense += Number(t.amount || 0);
    });

    return buckets;
  }, [user?.isDemo, transactions, metrics.totalIncome, metrics.totalExpense]);

  const maxChartVal = useMemo(() => {
    const highest = chartData.reduce(
      (max, d) => Math.max(max, d.income, d.expense),
      0
    );
    return highest > 0 ? highest * 1.15 : 1000;
  }, [chartData]);

  // Calculate spending per category from actual transactions
  const categoryStats = categories.map((cat) => {
    const matching = transactions.filter((t) => t.category === cat.name);
    const total = matching.reduce((sum, t) => sum + Number(t.amount || 0), 0);
    const percent = cat.cap > 0 ? Math.min(100, (total / cat.cap) * 100) : 0;
    return {
      ...cat,
      count: matching.length,
      total,
      percent: Number(percent.toFixed(1)),
      remaining: Math.max(0, cat.cap - total),
    };
  });

  const visibleCategories = categoryStats.filter(
    (c) => catFilter === "ALL" || c.type === catFilter
  );

  const expenseBreakdown = categoryStats
    .filter((c) => c.type === "Expense")
    .map((c) => ({
      ...c,
      share:
        metrics.totalExpense > 0
          ? Math.round((c.total / metrics.totalExpense) * 100)
          : 0,
    }));

  const handleCreateCategory = (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    onAddCategory({
      name: newCatName.trim(),
      type: newCatType,
      icon: newCatType === "Income" ? "payments" : "category",
      emoji: newCatType === "Income" ? "💰" : "📊",
      cap: Number(newCatCap) || 1000,
    });
    setNewCatName("");
    setShowNewCatModal(false);
  };

  return (
    <div className="flex flex-col gap-space-lg w-full animate-fade-up">
      {/* 1. TOP HEADER & EXPORT BAR */}
      <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-space-md bg-surface-container-lowest p-space-md md:p-space-lg rounded-xl shadow-sm border border-outline-variant/25">
        <div className="flex flex-col gap-space-xs">
          <div className="flex items-center gap-space-sm flex-wrap">
            <h1 className="font-headline-lg text-headline-lg text-on-surface">
              Financial Reports &amp; Category Intelligence
            </h1>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full font-label-caps text-label-caps uppercase bg-surface-container text-primary">
              {user?.isDemo ? "Demo Preview Dataset" : "Personal Live Analytics"}
            </span>
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Deep-dive cashflow analytics, monthly margin telemetry, and category budget envelope
            management.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-space-sm">
          <ExportMenu
            label="Export Financial Report"
            variant="primary"
            onExportPDF={onExportPDF}
            onExportExcel={onExportExcel}
            onExportCSV={onExportCSV}
          />
        </div>
      </header>

      {/* 2. TOP ANALYTICS & VISUALIZATION ROW */}
      <div className="grid grid-cols-12 gap-space-lg w-full">
        {/* LEFT: Income vs. Expense Cashflow Trend Bar Chart */}
        <section className="col-span-12 lg:col-span-7 flex flex-col justify-between bg-surface-container-lowest p-space-md md:p-space-lg rounded-xl shadow-sm border border-outline-variant/25">
          <div className="flex flex-col gap-space-sm">
            <div className="flex flex-wrap items-start justify-between gap-space-sm">
              <div>
                <h2 className="font-headline-md text-headline-md text-on-surface">
                  Income vs. Expense Cashflow Trend
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Comparative monthly inflow vs outflow telemetry (2026)
                </p>
              </div>
              <div className="flex items-center gap-space-sm text-on-surface-variant font-label-caps text-label-caps">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-secondary"></span> Income (+)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-tertiary"></span> Expenses (-)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm py-space-sm px-space-md bg-surface-container-low rounded-lg mt-space-xs">
              <div className="flex flex-col">
                <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">
                  Total Inflow
                </span>
                <span className="font-data-md text-data-md text-secondary font-semibold">
                  {formatMoney(metrics.totalIncome, currency)}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">
                  Total Outflow
                </span>
                <span className="font-data-md text-data-md text-tertiary font-semibold">
                  {formatMoney(metrics.totalExpense, currency)}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">
                  Net Savings Margin
                </span>
                <span className="font-data-md text-data-md text-primary font-semibold">
                  +{metrics.savingsRate}%
                </span>
              </div>
            </div>
          </div>

          {/* Grouped Vertical Bar Chart */}
          <div className="relative w-full mt-space-lg pt-4 pb-2">
            <div className="w-full h-60 flex items-end justify-between gap-2 pt-8 px-2 border-b border-outline-variant/40">
              {chartData.map((m) => {
                const incHeight =
                  m.income > 0 ? Math.max(6, Math.round((m.income / maxChartVal) * 100)) : 2;
                const expHeight =
                  m.expense > 0 ? Math.max(6, Math.round((m.expense / maxChartVal) * 100)) : 2;
                return (
                  <div key={m.month} className="flex flex-col items-center gap-1.5 flex-1">
                    <div className="flex items-end gap-1 h-44 w-full justify-center">
                      <div
                        className="w-2.5 sm:w-3.5 bg-secondary rounded-t-sm transition-all hover:brightness-110"
                        style={{ height: `${incHeight}%` }}
                        title={`${m.month} Income: ${formatMoney(m.income, currency)}`}
                      ></div>
                      <div
                        className="w-2.5 sm:w-3.5 bg-tertiary rounded-t-sm transition-all hover:brightness-110"
                        style={{ height: `${expHeight}%` }}
                        title={`${m.month} Expense: ${formatMoney(m.expense, currency)}`}
                      ></div>
                    </div>
                    <span
                      className={`font-data-sm text-[11px] ${
                        m.current ? "text-primary font-bold" : "text-on-surface-variant"
                      }`}
                    >
                      {m.month}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* RIGHT: Expense Breakdown by Category */}
        <section className="col-span-12 lg:col-span-5 flex flex-col justify-between bg-surface-container-lowest p-space-md md:p-space-lg rounded-xl shadow-sm border border-outline-variant/25">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-headline-md text-headline-md text-on-surface">
                  Expense Breakdown by Category
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Allocation across active budget envelopes
                </p>
              </div>
              <span className="material-symbols-outlined text-primary p-2 bg-surface-container rounded-lg">
                donut_small
              </span>
            </div>

            <div className="flex items-center gap-space-lg my-space-md p-space-sm bg-surface-container-low rounded-xl">
              <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <circle
                    className="text-primary-container"
                    cx="18"
                    cy="18"
                    fill="none"
                    r="14"
                    stroke="currentColor"
                    strokeDasharray="38 62"
                    strokeDashoffset="0"
                    strokeWidth="4"
                  />
                  <circle
                    className="text-tertiary-container"
                    cx="18"
                    cy="18"
                    fill="none"
                    r="14"
                    stroke="currentColor"
                    strokeDasharray="22 78"
                    strokeDashoffset="-38"
                    strokeWidth="4"
                  />
                  <circle
                    className="text-primary"
                    cx="18"
                    cy="18"
                    fill="none"
                    r="14"
                    stroke="currentColor"
                    strokeDasharray="18 82"
                    strokeDashoffset="-60"
                    strokeWidth="4"
                  />
                  <circle
                    className="text-secondary"
                    cx="18"
                    cy="18"
                    fill="none"
                    r="14"
                    stroke="currentColor"
                    strokeDasharray="22 78"
                    strokeDashoffset="-78"
                    strokeWidth="4"
                  />
                </svg>
                <span className="material-symbols-outlined text-[18px] text-tertiary absolute">
                  trending_down
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">
                  Total Outflow
                </span>
                <span className="font-data-lg text-data-lg text-on-surface font-bold">
                  {formatMoney(metrics.totalExpense, currency)}
                </span>
                <span className="font-body-sm text-body-sm text-secondary flex items-center gap-1 font-medium">
                  <span className="material-symbols-outlined text-[16px]">verified</span> Real-time
                  category share
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-space-sm">
              {expenseBreakdown.map((item) => (
                <div key={item.id} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-body-sm">
                    <span className="font-headline-sm text-body-sm text-on-surface">
                      {item.emoji} {item.name}
                    </span>
                    <div className="flex items-center gap-2 font-data-sm text-data-sm">
                      <span className="text-on-surface-variant">{item.share}%</span>
                      <span className="font-semibold text-on-surface">
                        {formatMoney(item.total, currency)}
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-container rounded-full"
                      style={{ width: `${Math.min(100, item.share)}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* 3. CATEGORY MANAGEMENT & BUDGET CAPS SECTION */}
      <section className="flex flex-col gap-space-md w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm bg-surface-container-lowest p-space-md rounded-xl shadow-sm border border-outline-variant/25">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-headline-lg text-headline-lg text-on-surface">
                Income &amp; Expense Categories
              </h2>
              <span className="px-2 py-0.5 rounded-full font-label-caps text-label-caps uppercase bg-primary-fixed text-on-primary-fixed">
                {categories.length} Envelopes Active
              </span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Define monthly allocation caps and enforce overspending telemetry alerts
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-space-sm">
            <div className="inline-flex p-1 bg-surface-container-low rounded-lg text-body-sm">
              {["ALL", "Expense", "Income"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setCatFilter(tab)}
                  className={`px-3 py-1 rounded transition-colors ${
                    catFilter === tab
                      ? "bg-surface-container-lowest text-primary font-semibold shadow-xs"
                      : "text-on-surface-variant"
                  }`}
                >
                  {tab === "ALL" ? "All" : tab}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowNewCatModal(true)}
              className="flex items-center gap-1.5 bg-primary-container hover:bg-primary text-on-primary font-headline-sm text-body-sm px-space-md py-2 rounded-lg shadow-sm transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">add_circle</span>
              <span>Create Custom Category</span>
            </button>
          </div>
        </div>

        {showNewCatModal && (
          <form
            onSubmit={handleCreateCategory}
            className="bg-surface-container-lowest p-space-md rounded-xl border border-primary/30 shadow-md grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="block font-label-caps text-label-caps uppercase text-on-surface-variant mb-1">
                Category Name
              </label>
              <input
                type="text"
                required
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="e.g., R&D Hardware"
                className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-body-sm"
              />
            </div>
            <div>
              <label className="block font-label-caps text-label-caps uppercase text-on-surface-variant mb-1">
                Envelope Type
              </label>
              <select
                value={newCatType}
                onChange={(e) => setNewCatType(e.target.value)}
                className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-body-sm"
              >
                <option value="Expense">Expense</option>
                <option value="Income">Income</option>
              </select>
            </div>
            <div>
              <label className="block font-label-caps text-label-caps uppercase text-on-surface-variant mb-1">
                Monthly Cap / Target (USD)
              </label>
              <input
                type="number"
                required
                value={newCatCap}
                onChange={(e) => setNewCatCap(e.target.value)}
                className="w-full h-10 px-3 bg-surface-container-low rounded-lg font-data-sm"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 h-10 bg-primary-container text-on-primary rounded-lg font-headline-sm text-body-sm"
              >
                Save Envelope
              </button>
              <button
                type="button"
                onClick={() => setShowNewCatModal(false)}
                className="px-3 h-10 bg-surface-container-low rounded-lg text-body-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md">
          {visibleCategories.map((cat) => {
            const isHigh = cat.type === "Expense" && cat.percent >= 85;
            return (
              <div
                key={cat.id}
                className="flex flex-col justify-between bg-surface-container-lowest p-space-md rounded-xl shadow-sm border border-outline-variant/25 hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-space-sm">
                      <div className="w-10 h-10 rounded-lg bg-primary-fixed flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined text-[22px]">{cat.icon}</span>
                      </div>
                      <div>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface">
                          {cat.name}
                        </h3>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">
                          {cat.count} transactions logged
                        </span>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full font-label-caps text-label-caps uppercase ${
                        cat.type === "Income"
                          ? "bg-secondary-fixed text-on-secondary-fixed"
                          : "bg-tertiary-fixed text-on-tertiary-fixed"
                      }`}
                    >
                      {cat.type}
                    </span>
                  </div>

                  <div className="mt-space-md flex flex-col gap-1.5">
                    <div className="flex items-center justify-between font-data-sm text-data-sm">
                      <span className="text-on-surface-variant">
                        {cat.type === "Income" ? "Target" : "Cap"}:{" "}
                        {formatMoney(cat.cap, currency)}
                      </span>
                      <span
                        className={`font-bold ${
                          isHigh ? "text-tertiary" : "text-on-surface"
                        }`}
                      >
                        {formatMoney(cat.total, currency)} ({cat.percent}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-surface-container rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          isHigh ? "bg-tertiary-container" : "bg-secondary"
                        }`}
                        style={{ width: `${cat.percent}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-space-md mt-space-md bg-surface-container-low -mx-space-md -mb-space-md px-space-md py-space-xs rounded-b-xl">
                  <span className="font-data-sm text-data-sm text-on-surface-variant">
                    ID: {cat.id}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteCategory(cat.id)}
                    className="p-1 rounded text-on-surface-variant hover:text-tertiary"
                    title="Delete Category"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}