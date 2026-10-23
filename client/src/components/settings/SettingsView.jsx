import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { CURRENCIES, getInitials } from "../../constants/financeConstants.js";
import ExportMenu from "../ui/ExportMenu.jsx";

export default function SettingsView({
  user,
  metrics,
  categoriesCount,
  onSaveProfile,
  onSavePassword,
  onExportPDF,
  onExportExcel,
  onExportCSV,
  onResetDemo,
  onLogout,
}) {
  const [name, setName] = useState(user.name || "");
  const [email, setEmail] = useState(user.email || "");
  const [role, setRole] = useState(user.role || "Personal Finance Admin");
  const [phone, setPhone] = useState(user.phone ?? "");

  const [currency, setCurrency] = useState(user.currency || "USD");
  const [monthlyBudget, setMonthlyBudget] = useState(user.monthlyBudget ?? 2500);
  const [budgetAlert80, setBudgetAlert80] = useState(user.budgetAlert80 ?? true);
  const [weeklyDigest, setWeeklyDigest] = useState(user.weeklyDigest ?? true);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  // Confirmation Modal State for Resetting / Clearing Data
  const [showResetConfirmModal, setShowResetConfirmModal] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  // Keep form fields synced whenever the active user changes
  useEffect(() => {
    setName(user.name || "");
    setEmail(user.email || "");
    setRole(user.role || "Personal Finance Admin");
    setPhone(user.phone ?? "");
    setCurrency(user.currency || "USD");
    setMonthlyBudget(user.monthlyBudget ?? 2500);
    setBudgetAlert80(user.budgetAlert80 ?? true);
    setWeeklyDigest(user.weeklyDigest ?? true);
  }, [user]);

  // Close confirmation modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && showResetConfirmModal && !isResetting) {
        setShowResetConfirmModal(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showResetConfirmModal, isResetting]);

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    onSaveProfile(
      {
        name: name.trim(),
        email: email.trim(),
        role: role.trim(),
        phone: phone.trim(),
      },
      "Profile Identity Updated"
    );
  };

  const handlePreferencesSubmit = (e) => {
    e.preventDefault();
    onSaveProfile(
      {
        currency,
        monthlyBudget: Number(monthlyBudget),
        budgetAlert80,
        weeklyDigest,
      },
      "Currency & Budget Preferences Saved"
    );
  };

  const hasTypedConfirm = confirmPassword.length > 0;
  const passwordsMismatch = hasTypedConfirm && newPassword !== confirmPassword;
  const passwordsMatch =
    newPassword.length >= 6 && confirmPassword.length >= 6 && newPassword === confirmPassword;

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError("");

    if (!user?.isDemo && !currentPassword.trim()) {
      setPasswordError("Please enter your Current Password to authorize this change.");
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New Password and Confirm New Password do not match.");
      return;
    }

    const ok = await onSavePassword(currentPassword, newPassword);
    if (ok) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordError("");
    }
  };

  const handleConfirmResetData = async () => {
    setIsResetting(true);
    await onResetDemo();
    setIsResetting(false);
    setShowResetConfirmModal(false);
  };

  return (
    <>
      {/* =========================================================
          FULL-VIEWPORT PORTAL MODAL (Covers Sidebar, Header & Page)
         ========================================================= */}
      {showResetConfirmModal &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#0f172a]/45 backdrop-blur-md transition-opacity"
            onClick={() => !isResetting && setShowResetConfirmModal(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-surface-container-lowest max-w-md w-full p-6 rounded-2xl shadow-[0_24px_60px_rgba(15,23,42,0.22)] border border-outline-variant/40 flex flex-col gap-4 animate-dropdown"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-error-container/80 border border-tertiary/20 flex items-center justify-center text-tertiary shrink-0">
                    <span className="material-symbols-outlined text-[26px]">warning</span>
                  </div>
                  <div className="flex flex-col">
                    <h4 className="font-headline-md text-headline-md text-on-surface">
                      {user?.isDemo
                        ? "Reset Demo Sample Data?"
                        : "Clear Personal Ledger Data?"}
                    </h4>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      Please confirm before modifying your database records.
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isResetting}
                  onClick={() => setShowResetConfirmModal(false)}
                  className="w-8 h-8 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container flex items-center justify-center transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                {user?.isDemo
                  ? "Are you sure you want to reset the Demo workspace? Any custom changes you made during this preview session will be replaced with the 8 default 2026 sample transactions."
                  : `Are you sure you want to permanently delete all ${metrics.totalCount} transaction records from your personal MongoDB Atlas ledger? This action cannot be undone.`}
              </p>

              {/* Impact Summary Box */}
              <div className="bg-surface-container-low p-3.5 rounded-xl flex items-center justify-between gap-3 font-data-sm text-data-sm border border-outline-variant/30">
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] font-label-caps text-on-surface-variant uppercase tracking-wider">
                    Target Workspace
                  </span>
                  <span className="font-headline-sm text-body-sm text-on-surface truncate mt-0.5">
                    {user.name} ({user.email})
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-error-container/70 text-tertiary font-semibold text-xs shrink-0">
                  {metrics.totalCount} {metrics.totalCount === 1 ? "Record" : "Records"} Affected
                </span>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={isResetting}
                  onClick={() => setShowResetConfirmModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-headline-sm text-body-sm transition-colors"
                >
                  Cancel, Keep My Data
                </button>
                <button
                  type="button"
                  disabled={isResetting}
                  onClick={handleConfirmResetData}
                  className="px-4 py-2.5 rounded-xl bg-tertiary hover:bg-tertiary-container text-on-tertiary font-headline-sm text-body-sm shadow-[0_4px_14px_rgba(172,0,49,0.3)] transition-all flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[17px]">
                    {user?.isDemo ? "history" : "delete_forever"}
                  </span>
                  <span>
                    {isResetting
                      ? "Processing..."
                      : user?.isDemo
                      ? "Yes, Reset Demo Data"
                      : "Yes, Clear All Data"}
                  </span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      <div className="flex flex-col w-full animate-fade-up">
        {/* Top Meta Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md mb-space-lg">
          <div className="flex flex-col">
            <div className="flex items-center gap-space-xs mb-1">
              <span className="font-label-caps text-label-caps text-primary tracking-widest uppercase">
                System Control Center
              </span>
              <span className="text-outline-variant font-data-sm text-data-sm">•</span>
              <span className="font-data-sm text-data-sm text-on-surface-variant font-medium">
                FINCORE_v3.4.1
              </span>
            </div>
            <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
              Account Settings &amp; Preferences
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant mt-0.5">
              Manage your personal profile, regional currency settings, security credentials, and
              financial workspace preferences.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
          {/* LEFT COLUMN (4 Cols): Profile Snapshot Card */}
          <div className="lg:col-span-4 flex flex-col gap-space-lg">
            <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/25 p-space-lg flex flex-col">
              <div className="flex items-start gap-space-md mb-space-md">
                <div className="w-16 h-16 rounded-xl bg-gradient-to-tr from-primary to-primary-container flex items-center justify-center text-on-primary font-headline-lg text-headline-lg shadow-md shrink-0">
                  {getInitials(user.name)}
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="inline-flex items-center gap-1.5 bg-surface-container px-2 py-0.5 rounded-full mb-1 w-fit">
                    <span className="material-symbols-outlined text-secondary text-[14px]">
                      verified
                    </span>
                    <span className="font-label-caps text-label-caps text-on-secondary-container uppercase">
                      {user?.isDemo ? "Demo Preview Account" : "Verified Admin Account"}
                    </span>
                  </div>
                  <h2 className="font-headline-md text-headline-md text-on-surface truncate">
                    {user.name}
                  </h2>
                  <p className="font-data-sm text-data-sm text-on-surface-variant truncate">
                    {user.email}
                  </p>
                  {user.phone && (
                    <p className="font-data-sm text-[11px] text-primary mt-0.5 truncate">
                      {user.phone}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 py-space-sm mb-space-md bg-surface-container rounded-lg p-2 text-center">
                <div className="flex flex-col">
                  <span className="font-label-caps text-label-caps uppercase text-on-surface-variant">
                    Entries
                  </span>
                  <span className="font-data-lg text-data-lg text-on-surface font-bold">
                    {metrics.totalCount}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-label-caps text-label-caps uppercase text-on-surface-variant">
                    Envelopes
                  </span>
                  <span className="font-data-lg text-data-lg text-primary font-bold">
                    {categoriesCount}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-label-caps text-label-caps uppercase text-on-surface-variant">
                    Savings
                  </span>
                  <span className="font-data-lg text-data-lg text-secondary font-bold">
                    {metrics.savingsRate}%
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-on-surface-variant pt-2 border-t border-outline-variant/20">
                <span className="font-body-sm text-body-sm flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-secondary text-[16px]">
                    lock_reset
                  </span>
                  Key rotation active
                </span>
                <span className="font-data-sm text-data-sm">256-bit AES</span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (8 Cols): Stacked Settings Cards */}
          <div className="lg:col-span-8 flex flex-col gap-space-lg">
            {/* CARD 1: Personal Identity & Contact Information */}
            <form
              onSubmit={handleProfileSubmit}
              className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/25 p-space-lg flex flex-col"
            >
              <div className="flex items-start justify-between pb-space-sm mb-space-md">
                <div className="flex items-center gap-space-sm">
                  <div className="w-9 h-9 rounded-lg bg-surface-container text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]">account_circle</span>
                  </div>
                  <div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">
                      Personal Identity &amp; Contact Information
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Update your public ledger author name and personal contact details.
                    </p>
                  </div>
                </div>
                <span className="font-label-caps text-label-caps uppercase bg-surface-container text-primary px-2 py-1 rounded-md">
                  Primary Profile
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md mb-space-lg">
                {/* Full Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-headline-sm text-body-sm text-on-surface">
                    Full Display Name
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full h-10 pl-3 pr-9 bg-surface-container-low focus:bg-surface-container-lowest rounded-lg outline-none focus:ring-2 focus:ring-primary-container transition-all"
                    />
                    <span className="material-symbols-outlined text-[18px] text-on-surface-variant absolute right-3 top-2.5 pointer-events-none">
                      badge
                    </span>
                  </div>
                </div>

                {/* Email Address */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-headline-sm text-body-sm text-on-surface">
                    Email Address
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full h-10 pl-3 pr-9 bg-surface-container-low focus:bg-surface-container-lowest rounded-lg outline-none focus:ring-2 focus:ring-primary-container transition-all"
                    />
                    <span className="material-symbols-outlined text-[18px] text-on-surface-variant absolute right-3 top-2.5 pointer-events-none">
                      mail
                    </span>
                  </div>
                </div>

                {/* Account Role / Title */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-headline-sm text-body-sm text-on-surface">
                    Account Role / Title
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="e.g., Personal Finance Admin"
                      className="w-full h-10 pl-3 pr-9 bg-surface-container-low focus:bg-surface-container-lowest rounded-lg outline-none focus:ring-2 focus:ring-primary-container transition-all"
                    />
                    <span className="material-symbols-outlined text-[18px] text-on-surface-variant absolute right-3 top-2.5 pointer-events-none">
                      workspace_premium
                    </span>
                  </div>
                </div>

                {/* Personal Contact Phone */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-headline-sm text-body-sm text-on-surface">
                    Contact Phone Number
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Add your phone number (e.g. +94 71 234 5678)"
                      className="w-full h-10 pl-3 pr-9 bg-surface-container-low focus:bg-surface-container-lowest font-data-md rounded-lg outline-none focus:ring-2 focus:ring-primary-container transition-all placeholder:font-body-sm"
                    />
                    <span className="material-symbols-outlined text-[18px] text-on-surface-variant absolute right-3 top-2.5 pointer-events-none">
                      phone_iphone
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-space-md bg-surface-container-low -mx-space-lg -mb-space-lg px-space-lg py-space-md rounded-b-xl">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-space-md py-2 rounded-lg bg-primary-container hover:bg-primary active:scale-[0.98] text-on-primary font-headline-sm text-body-sm shadow-sm transition-all"
                >
                  <span className="material-symbols-outlined text-[18px]">check</span>
                  <span>Save Profile Changes</span>
                </button>
              </div>
            </form>

            {/* CARD 2: Regional, Currency & Budget Parameters */}
            <form
              onSubmit={handlePreferencesSubmit}
              className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/25 p-space-lg flex flex-col"
            >
              <div className="flex items-start justify-between pb-space-sm mb-space-md">
                <div className="flex items-center gap-space-sm">
                  <div className="w-9 h-9 rounded-lg bg-surface-container text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]">currency_exchange</span>
                  </div>
                  <div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">
                      Regional, Currency &amp; Budget Parameters
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Define global valuation units and automated buffer alerts.
                    </p>
                  </div>
                </div>
                <span className="font-data-sm text-data-sm bg-surface-container text-secondary font-semibold px-2 py-0.5 rounded">
                  Active Node: {currency}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-space-xs mb-space-md">
                {Object.values(CURRENCIES).map((c) => {
                  const active = currency === c.code;
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => setCurrency(c.code)}
                      className={`flex flex-col text-left p-space-sm rounded-lg transition-all ${
                        active
                          ? "bg-primary-container text-on-primary shadow-sm ring-2 ring-primary-container"
                          : "bg-surface-container-low hover:bg-surface-container text-on-surface"
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="font-data-lg text-data-lg font-bold">{c.symbol}</span>
                        {active && (
                          <span className="material-symbols-outlined text-[18px]">check_circle</span>
                        )}
                      </div>
                      <span className="font-headline-sm text-body-sm mt-1">{c.name}</span>
                      <span className="font-data-sm text-[11px] opacity-80">{c.subtitle}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-sm bg-surface-container-low p-space-md rounded-xl mb-space-md">
                <div>
                  <label className="font-headline-sm text-body-sm text-on-surface">
                    Monthly Expense Budget Target (Base USD)
                  </label>
                  <p className="font-body-sm text-on-surface-variant text-[12px]">
                    Used to compute Safe Buffer percentage metrics and automated warnings.
                  </p>
                </div>
                <input
                  type="number"
                  value={monthlyBudget}
                  onChange={(e) => setMonthlyBudget(e.target.value)}
                  className="w-full md:w-48 h-11 px-3 bg-surface-container-lowest text-on-surface font-data-lg text-data-lg font-semibold rounded-lg text-right outline-none focus:ring-2 focus:ring-primary-container"
                />
              </div>

              {/* Interactive Toggles */}
              <div className="flex flex-col gap-space-sm mb-space-md">
                <div className="flex items-center justify-between gap-3 p-3.5 bg-surface-container-low rounded-xl">
                  <span className="font-headline-sm text-body-sm text-on-surface leading-snug">
                    Show Budget Alert Banner when spending exceeds 80%
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={budgetAlert80}
                    onClick={() => setBudgetAlert80((p) => !p)}
                    className={`w-11 h-6 rounded-full p-0.5 shrink-0 inline-flex items-center transition-colors duration-200 focus:outline-none ${
                      budgetAlert80 ? "bg-primary-container" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-200 ${
                        budgetAlert80 ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3 p-3.5 bg-surface-container-low rounded-xl">
                  <span className="font-headline-sm text-body-sm text-on-surface leading-snug">
                    Send Weekly Financial Summary Digest via Email
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={weeklyDigest}
                    onClick={() => setWeeklyDigest((p) => !p)}
                    className={`w-11 h-6 rounded-full p-0.5 shrink-0 inline-flex items-center transition-colors duration-200 focus:outline-none ${
                      weeklyDigest ? "bg-primary-container" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-200 ${
                        weeklyDigest ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="flex justify-end pt-space-md bg-surface-container-low -mx-space-lg -mb-space-lg px-space-lg py-space-md rounded-b-xl">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-space-md py-2 rounded-lg bg-primary-container hover:bg-primary active:scale-[0.98] text-on-primary font-headline-sm text-body-sm shadow-sm transition-all"
                >
                  <span className="material-symbols-outlined text-[18px]">save</span>
                  <span>Save Preferences</span>
                </button>
              </div>
            </form>

            {/* CARD 3: Security & Password Change (With Live Validation) */}
            <form
              onSubmit={handlePasswordSubmit}
              className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/25 p-space-lg flex flex-col"
            >
              <div className="flex items-center gap-space-sm mb-space-md">
                <div className="w-9 h-9 rounded-lg bg-surface-container text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">shield_person</span>
                </div>
                <div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface">
                    Security Credentials &amp; Password Change
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Update master passphrase with 256-bit bcrypt encryption.
                  </p>
                </div>
              </div>

              {/* Submit Error Alert Box */}
              {passwordError && (
                <div className="mb-4 p-3 rounded-xl bg-[#fff1f2] border border-[#fecdd3] text-tertiary flex items-center gap-2.5 text-body-sm animate-dropdown">
                  <span className="material-symbols-outlined text-[18px] shrink-0">error</span>
                  <span className="font-medium">{passwordError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md mb-space-md items-start">
                {/* Current Password */}
                <div>
                  <label className="font-headline-sm text-body-sm text-on-surface block mb-1">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrentPass ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => {
                        setCurrentPassword(e.target.value);
                        setPasswordError("");
                      }}
                      placeholder="••••••••"
                      className="w-full h-10 pl-3 pr-9 bg-surface-container-low focus:bg-surface-container-lowest rounded-lg font-data-md outline-none focus:ring-2 focus:ring-primary-container"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPass((p) => !p)}
                      className="absolute right-2.5 top-2.5 text-on-surface-variant hover:text-on-surface"
                      title={showCurrentPass ? "Hide password" : "Show password"}
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        {showCurrentPass ? "visibility_off" : "visibility"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* New Secure Password */}
                <div>
                  <label className="font-headline-sm text-body-sm text-on-surface block mb-1">
                    New Secure Password
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPass ? "text" : "password"}
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                        setPasswordError("");
                      }}
                      placeholder="Min. 6 characters"
                      className="w-full h-10 pl-3 pr-9 bg-surface-container-low focus:bg-surface-container-lowest rounded-lg font-data-md outline-none focus:ring-2 focus:ring-primary-container"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPass((p) => !p)}
                      className="absolute right-2.5 top-2.5 text-on-surface-variant hover:text-on-surface"
                      title={showNewPass ? "Hide password" : "Show password"}
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        {showNewPass ? "visibility_off" : "visibility"}
                      </span>
                    </button>
                  </div>
                  {newPassword.length > 0 && newPassword.length < 6 && (
                    <span className="text-[11px] text-amber-600 font-medium mt-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[13px]">info</span>
                      Minimum 6 characters required
                    </span>
                  )}
                </div>

                {/* Confirm New Password with Live Match / Mismatch Indicator */}
                <div>
                  <label className="font-headline-sm text-body-sm text-on-surface block mb-1">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPass ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setPasswordError("");
                      }}
                      placeholder="Match new password"
                      className={`w-full h-10 pl-3 pr-9 bg-surface-container-low focus:bg-surface-container-lowest rounded-lg font-data-md outline-none transition-all ${
                        passwordsMismatch
                          ? "ring-2 ring-tertiary/60 bg-[#fff1f2]/50"
                          : passwordsMatch
                          ? "ring-2 ring-secondary/50"
                          : "focus:ring-2 focus:ring-primary-container"
                      }`}
                    />
                    {passwordsMatch && (
                      <span className="material-symbols-outlined text-[18px] text-secondary absolute right-2.5 top-2.5">
                        check_circle
                      </span>
                    )}
                    {passwordsMismatch && (
                      <span className="material-symbols-outlined text-[18px] text-tertiary absolute right-2.5 top-2.5">
                        error
                      </span>
                    )}
                  </div>

                  {/* Live Mismatch / Match Helper Message */}
                  {passwordsMismatch && (
                    <span className="font-body-sm text-tertiary text-[11px] font-medium mt-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[13px]">cancel</span>
                      Passwords do not match
                    </span>
                  )}
                  {passwordsMatch && (
                    <span className="font-body-sm text-secondary text-[11px] font-medium mt-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[13px]">check_circle</span>
                      Passphrases match perfectly
                    </span>
                  )}
                </div>
              </div>

              <div className="flex justify-end pt-space-md bg-surface-container-low -mx-space-lg -mb-space-lg px-space-lg py-space-md rounded-b-xl">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-space-md py-2 rounded-lg bg-primary-container hover:bg-primary active:scale-[0.98] text-on-primary font-headline-sm text-body-sm shadow-sm transition-all"
                >
                  <span className="material-symbols-outlined text-[18px]">lock_reset</span>
                  <span>Update Password</span>
                </button>
              </div>
            </form>

            {/* CARD 4: Data Governance & Session Actions */}
            <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/25 p-space-lg flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  Data Governance &amp; Session Actions
                </h3>
                <span className="font-label-caps text-label-caps uppercase bg-tertiary-fixed text-on-tertiary-fixed-variant px-2 py-0.5 rounded-md">
                  Safety Protocols
                </span>
              </div>

              {/* Row 1: Multi-Format Export (PDF / Excel / CSV) */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-space-md bg-surface-container-low rounded-xl">
                <div>
                  <div className="font-headline-sm text-body-sm text-on-surface">
                    Export Account Financial Ledger
                  </div>
                  <div className="text-xs text-on-surface-variant">
                    Download your complete transaction history in PDF, Excel (.xls), or CSV format.
                  </div>
                </div>
                <ExportMenu
                  label="Export PDF / Excel / CSV"
                  onExportPDF={onExportPDF}
                  onExportExcel={onExportExcel}
                  onExportCSV={onExportCSV}
                />
              </div>

              {/* Row 2: Protected Reset / Clear Ledger Button */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-space-md bg-surface-container-low rounded-xl">
                <div>
                  <div className="font-headline-sm text-body-sm text-on-surface">
                    {user?.isDemo
                      ? "Reset Demo Sample Data"
                      : "Clear Personal Ledger Data"}
                  </div>
                  <div className="text-xs text-on-surface-variant">
                    {user?.isDemo
                      ? "Re-seed the demo workspace with the default 2026 sample transactions."
                      : "Permanently remove all logged transactions from your personal account (requires confirmation)."}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowResetConfirmModal(true)}
                  className="px-3.5 py-2 rounded-lg bg-surface-container-lowest hover:bg-error-container hover:text-tertiary font-headline-sm text-body-sm border border-outline-variant/40 shadow-xs flex items-center gap-1.5 transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    {user?.isDemo ? "history" : "delete_sweep"}
                  </span>
                  <span>
                    {user?.isDemo ? "Reset Sample Data" : "Clear All Ledger Data"}
                  </span>
                </button>
              </div>

              {/* Row 3: Active Session & Sign Out */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-space-md bg-surface-container-low rounded-xl">
                <div>
                  <div className="font-headline-sm text-body-sm text-on-surface">
                    Active Session &amp; Authentication
                  </div>
                  <div className="font-data-sm text-xs text-on-surface-variant">
                    Authenticated as {user.email}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  className="px-4 py-2 rounded-lg bg-tertiary hover:bg-tertiary-container active:scale-[0.98] text-on-tertiary font-headline-sm text-body-sm shadow-sm flex items-center gap-1.5 transition-all"
                >
                  <span className="material-symbols-outlined text-[18px]">power_settings_new</span>
                  <span>Sign Out of Account</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}