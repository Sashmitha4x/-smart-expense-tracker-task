import React, { useState } from "react";
import CustomSelect from "../ui/CustomSelect.jsx";

const CURRENCY_OPTIONS = [
  { value: "USD", label: "USD ($) — US Dollar" },
  { value: "LKR", label: "LKR (Rs.) — Sri Lankan Rupee" },
  { value: "EUR", label: "EUR (€) — Euro" },
  { value: "GBP", label: "GBP (£) — British Pound" },
];

export default function AuthView({
  isBackendLive,
  latencyMs,
  onSubmitAuth,
  onDemoLogin,
}) {
  const [mode, setMode] = useState("signin");
  const [showPass, setShowPass] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    await onSubmitAuth(mode, { name, email, phone, password, currency });
    setSubmitting(false);
  };

  return (
    <div className="bg-[#f8fafc] text-slate-800 min-h-screen flex flex-col justify-between">
      {/* Top Mobile Minimal Header */}
      <header className="md:hidden flex items-center justify-between px-5 py-4 bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary-container flex items-center justify-center text-white font-bold text-lg shadow-sm">
            A
          </div>
          <div>
            <div className="font-extrabold tracking-tight text-slate-900 leading-none text-base">
              FINCORE
            </div>
            <div className="text-[11px] font-medium text-slate-400">
              Expense &amp; Income OS
            </div>
          </div>
        </div>
        <div
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-data-sm font-semibold ${
            isBackendLive
              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
              : "bg-rose-50 border-rose-200 text-rose-700"
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isBackendLive ? "bg-emerald-500 animate-pulse" : "bg-rose-500"
            }`}
          ></span>
          {isBackendLive ? `Atlas ${latencyMs ?? 18}ms` : "Offline"}
        </div>
      </header>

      <main className="flex-1 flex w-full">
        <div className="w-full max-w-7xl mx-auto flex flex-col-reverse md:flex-row min-h-[calc(100vh-60px)] md:min-h-screen items-stretch">
          {/* BRANDING & TELEMETRY PANEL */}
          <section className="flex w-full md:w-[46%] flex-col justify-between p-6 sm:p-10 lg:p-14 relative overflow-hidden bg-gradient-to-br from-white via-blue-50/30 to-slate-50 border-t md:border-t-0 md:border-r border-slate-200 bg-grid-pattern animate-fade-up">
            <div className="relative z-10">
              <div className="hidden md:flex items-center gap-3.5 mb-8">
                <div className="w-11 h-11 rounded-xl bg-primary-container flex items-center justify-center text-white font-extrabold text-xl shadow-md">
                  A
                </div>
                <div>
                  <div className="text-xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
                    FINCORE
                    <span className="px-2 py-0.5 text-[10px] font-data-sm font-semibold uppercase bg-blue-50 text-primary-container rounded-md border border-blue-100">
                      v3.4.1
                    </span>
                  </div>
                  <div className="text-xs font-medium text-slate-400">
                    Auspify Smart Expense &amp; Income OS
                  </div>
                </div>
              </div>

              <div className="mt-2 md:mt-8 max-w-md">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100/70 border border-blue-200 text-primary text-xs font-semibold mb-4">
                  <span className="material-symbols-outlined text-[16px]">verified_user</span>
                  Next-Gen Treasury &amp; Ledger Control
                </div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  Real-Time Financial Clarity &amp; Expense Intelligence
                </h1>
                <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-slate-500 leading-relaxed">
                  Unified double-entry transaction ledgers, predictive categorical envelope caps,
                  and live cashflow analytics for tech professionals and finance administrators.
                </p>
              </div>
            </div>

            <div className="relative z-10 my-6 md:my-10 space-y-3.5 max-w-md">
              <div className="p-3.5 rounded-xl bg-white/95 border border-slate-200/80 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
                  <span className="material-symbols-outlined text-[20px]">database</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800">
                      Live MongoDB Atlas Sync
                    </span>
                    <span className="text-[10px] font-data-sm font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full shrink-0">
                      {isBackendLive ? `${latencyMs ?? 18}ms` : "Cache Standby"}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">
                    Automated bidirectional replication with resilient local-first fallback
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white/95 border border-slate-200/80 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-blue-50 text-primary-container flex items-center justify-center shrink-0 border border-blue-100">
                  <span className="material-symbols-outlined text-[20px]">
                    enhanced_encryption
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800">
                      256-Bit JWT Encrypted Auth
                    </span>
                    <span className="text-[10px] font-data-sm text-primary-container bg-blue-50 px-2 py-0.5 rounded-md font-semibold shrink-0">
                      BCRYPT / JWT
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">
                    Stateless JWT tokens, bcrypt salt hashing &amp; NoSQL injection protection
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white/95 border border-slate-200/80 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 border border-purple-100">
                  <span className="material-symbols-outlined text-[20px]">monitoring</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800">
                      Automated Cashflow Analytics
                    </span>
                    <span className="text-[10px] font-data-sm text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md font-semibold shrink-0">
                      Multi-Currency
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">
                    Continuous spending velocity tracking with 80% threshold alerts
                  </p>
                </div>
              </div>
            </div>

            <div className="relative z-10 pt-5 border-t border-slate-200/60 flex items-center justify-between text-xs text-slate-400">
              <span>&copy; 2026 Auspify FinCore Labs</span>
              <span>Task 3 — Full-Stack Expense Tracker</span>
            </div>
          </section>

          {/* RIGHT PANEL: Authentication Form Card */}
          <section className="w-full md:w-[54%] flex flex-col justify-center items-center p-4 sm:p-6 lg:p-12 animate-fade-up">
            <div className="w-full max-w-[480px]">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/50 p-6 sm:p-8">
                {/* Segmented Tab Switcher */}
                <div className="flex p-1 bg-slate-100 rounded-xl border border-slate-200/70 mb-6">
                  <button
                    type="button"
                    onClick={() => setMode("signin")}
                    className={`flex-1 py-2.5 px-4 text-xs sm:text-sm font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                      mode === "signin"
                        ? "text-primary-container bg-white shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">login</span>
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("register")}
                    className={`flex-1 py-2.5 px-4 text-xs sm:text-sm font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                      mode === "register"
                        ? "text-primary-container bg-white shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">person_add</span>
                    Create Account
                  </button>
                </div>

                <div className="mb-6">
                  <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                    {mode === "signin"
                      ? "Sign In to Your Personal Ledger"
                      : "Create Your Personal Account"}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    {mode === "signin"
                      ? "Access your private MongoDB financial records and custom categories."
                      : "Register a fresh personal finance workspace with your own real data."}
                  </p>
                </div>

                {/* Form elevated with relative z-30 so dropdowns always render on top of footer dividers */}
                <form onSubmit={handleSubmit} className="space-y-4 relative z-30">
                  {mode === "register" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-700">
                          Full Display Name
                        </label>
                        <div className="relative">
                          <span className="material-symbols-outlined text-[18px] text-slate-400 absolute left-3 top-2.5">
                            badge
                          </span>
                          <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your Full Name"
                            className="block w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50/50 focus:bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-container transition-all"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-700">
                          Contact Phone (Optional)
                        </label>
                        <div className="relative">
                          <span className="material-symbols-outlined text-[18px] text-slate-400 absolute left-3 top-2.5">
                            phone_iphone
                          </span>
                          <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="e.g. +94 71 234 5678"
                            className="block w-full pl-9 pr-3 py-2.5 text-sm font-data-sm bg-slate-50/50 focus:bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-container transition-all"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-semibold text-slate-700">
                        Email Address
                      </label>
                      <span className="text-[10px] font-data-sm text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded font-medium">
                        Personal Workspace
                      </span>
                    </div>
                    <div className="relative">
                      <span className="material-symbols-outlined text-[19px] text-slate-400 absolute left-3.5 top-2.5">
                        mail
                      </span>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="block w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50/50 focus:bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-container transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Master Password
                    </label>
                    <div className="relative">
                      <span className="material-symbols-outlined text-[19px] text-slate-400 absolute left-3.5 top-2.5">
                        lock
                      </span>
                      <input
                        type={showPass ? "text" : "password"}
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimum 6 characters"
                        className="block w-full pl-10 pr-11 py-2.5 text-sm font-data-md bg-slate-50/50 focus:bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-container transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((p) => !p)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                        title={showPass ? "Hide password" : "Show password"}
                      >
                        <span className="material-symbols-outlined text-[19px]">
                          {showPass ? "visibility_off" : "visibility"}
                        </span>
                      </button>
                    </div>
                  </div>

                  {mode === "register" && (
                    <div className="relative z-40">
                      <CustomSelect
                        label="Preferred Default Currency"
                        value={currency}
                        onChange={setCurrency}
                        options={CURRENCY_OPTIONS}
                        icon="currency_exchange"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full mt-2 py-3 px-4 rounded-xl bg-primary-container hover:bg-primary active:scale-[0.99] text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    <span>
                      {submitting
                        ? "Authenticating..."
                        : mode === "signin"
                        ? "Sign In to FinCore"
                        : "Create Personal Account"}
                    </span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                </form>

                {/* Evaluator Quick-Access Divider (z-0 so it stays behind open dropdowns) */}
                <div className="relative z-0 my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200"></div>
                  </div>
                  <div className="relative flex justify-center text-[10px] uppercase font-data-sm tracking-wider">
                    <span className="bg-white px-3 text-slate-400 font-semibold">
                      OR PREVIEW WITH SAMPLE DUMMY DATA
                    </span>
                  </div>
                </div>

                {/* 1-Click Demo Login Button */}
                <button
                  type="button"
                  onClick={onDemoLogin}
                  className="relative z-0 w-full py-3 px-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 active:scale-[0.99] border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold shadow-sm transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-emerald-500 text-white flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[17px]">play_circle</span>
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-slate-900">1-Click Demo Login</div>
                      <div className="text-[11px] text-emerald-700 font-normal">
                        Interactive Preview with Sample Financial Data
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-md bg-white border border-emerald-200 text-[11px] font-data-sm text-emerald-700 font-semibold shrink-0">
                    Instant View &rarr;
                  </span>
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}