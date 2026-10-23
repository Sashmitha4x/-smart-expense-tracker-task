import React from "react";
import { formatMoney } from "../../constants/financeConstants.js";

export default function KpiSummaryGrid({ metrics, currency = "USD" }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-md animate-fade-up">
      {/* KPI 1: Net Total Balance */}
      <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm border border-outline-variant/25 flex flex-col justify-between gap-space-sm relative overflow-hidden hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <span className="font-label-caps text-label-caps uppercase text-on-surface-variant">
            Net Total Balance
          </span>
          <div className="w-8 h-8 rounded-lg bg-surface-container-low flex items-center justify-center text-primary">
            <span className="material-symbols-outlined text-[20px]">account_balance</span>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-data-lg text-data-lg text-on-surface">
            {formatMoney(metrics.netBalance, currency)}
          </span>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-secondary-fixed/40 text-on-secondary-fixed-variant font-data-sm text-[11px]">
              <span className="material-symbols-outlined text-[14px]">trending_up</span>
              +12.4% vs last mo
            </span>
          </div>
        </div>
        <div className="w-full h-8 pt-1">
          <svg
            className="w-full h-full text-secondary overflow-visible"
            fill="none"
            viewBox="0 0 120 28"
          >
            <path
              d="M0 24 L18 20 L36 22 L54 14 L72 17 L90 8 L108 11 L120 3"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.5"
            />
            <path
              d="M0 24 L18 20 L36 22 L54 14 L72 17 L90 8 L108 11 L120 3 V28 H0 Z"
              fill="currentColor"
              fillOpacity="0.12"
            />
          </svg>
        </div>
      </div>

      {/* KPI 2: Total Income */}
      <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm border border-outline-variant/25 flex flex-col justify-between gap-space-sm hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <span className="font-label-caps text-label-caps uppercase text-on-surface-variant">
            Total Income
          </span>
          <div className="w-8 h-8 rounded-lg bg-secondary-fixed/50 flex items-center justify-center text-secondary">
            <span className="material-symbols-outlined text-[20px]">arrow_downward_alt</span>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-data-lg text-data-lg text-secondary">
            +{formatMoney(metrics.totalIncome, currency)}
          </span>
          <span className="font-data-sm text-data-sm text-on-surface-variant">
            {metrics.incomeCount} income records logged
          </span>
        </div>
        <div className="w-full bg-surface-container-low rounded-full h-1.5 overflow-hidden">
          <div className="bg-secondary h-1.5 rounded-full w-[78%]"></div>
        </div>
      </div>

      {/* KPI 3: Total Expenses */}
      <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm border border-outline-variant/25 flex flex-col justify-between gap-space-sm hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <span className="font-label-caps text-label-caps uppercase text-on-surface-variant">
            Total Expenses
          </span>
          <div className="w-8 h-8 rounded-lg bg-tertiary-fixed/60 flex items-center justify-center text-tertiary">
            <span className="material-symbols-outlined text-[20px]">arrow_upward_alt</span>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-data-lg text-data-lg text-tertiary">
            -{formatMoney(metrics.totalExpense, currency)}
          </span>
          <span className="font-data-sm text-data-sm text-on-surface-variant">
            {metrics.expenseCount} expense records logged
          </span>
        </div>
        <div className="w-full bg-surface-container-low rounded-full h-1.5 overflow-hidden">
          <div
            className="bg-tertiary h-1.5 rounded-full"
            style={{ width: `${Math.min(100, Number(metrics.utilizedRate))}%` }}
          ></div>
        </div>
      </div>

      {/* KPI 4: Monthly Savings Rate & Cap */}
      <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm border border-outline-variant/25 flex flex-col justify-between gap-space-sm hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <span className="font-label-caps text-label-caps uppercase text-on-surface-variant">
            Savings Rate &amp; Cap
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary-fixed/50 text-secondary font-label-caps text-[10px]">
            Safe Buffer
          </span>
        </div>
        <div className="flex items-baseline justify-between">
          <span className="font-data-lg text-data-lg text-primary">{metrics.savingsRate}%</span>
          <span className="font-data-sm text-data-sm text-on-surface-variant">
            {metrics.utilizedRate}% utilized
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <div className="w-full bg-surface-container-low rounded-full h-2 overflow-hidden flex">
            <div
              className="bg-primary h-2 rounded-full"
              style={{ width: `${Math.min(100, Number(metrics.utilizedRate))}%` }}
            ></div>
          </div>
          <div className="flex justify-between font-data-sm text-[11px] text-on-surface-variant">
            <span>{formatMoney(metrics.totalExpense, currency)} spent</span>
            <span>{formatMoney(metrics.totalIncome, currency)} inflow</span>
          </div>
        </div>
      </div>
    </div>
  );
}