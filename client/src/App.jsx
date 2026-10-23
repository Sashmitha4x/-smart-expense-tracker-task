import React, { useRef } from "react";
import { useFinance } from "./hooks/useFinance.js";
import {
  exportTransactionsToCSV,
  exportTransactionsToExcel,
  exportTransactionsToPDF,
} from "./services/financeService.js";
import AuthView from "./components/auth/AuthView.jsx";
import Sidebar from "./components/layout/Sidebar.jsx";
import Header from "./components/layout/Header.jsx";
import MobileBottomNav from "./components/layout/MobileBottomNav.jsx";
import KpiSummaryGrid from "./components/dashboard/KpiSummaryGrid.jsx";
import TransactionLedger from "./components/dashboard/TransactionLedger.jsx";
import TransactionForm from "./components/dashboard/TransactionForm.jsx";
import ReportsAndCategoriesView from "./components/reports/ReportsAndCategoriesView.jsx";
import SettingsView from "./components/settings/SettingsView.jsx";
import DeleteConfirmModal from "./components/ui/DeleteConfirmModal.jsx";
import ExportMenu from "./components/ui/ExportMenu.jsx";
import Toast from "./components/ui/Toast.jsx";

export default function App() {
  const {
    isAuthenticated,
    user,
    activeTab,
    setActiveTab,
    transactions,
    filteredTransactions,
    categories,
    metrics,
    isBackendLive,
    latencyMs,
    isCheckingSync,
    syncWithServer,
    searchQuery,
    setSearchQuery,
    typeFilter,
    setTypeFilter,
    categoryFilter,
    setCategoryFilter,
    timeFilter,
    setTimeFilter,
    methodFilter,
    setMethodFilter,
    hasActiveFilters,
    resetAllFilters,
    formMode,
    formData,
    setFormData,
    mobileModalOpen,
    setMobileModalOpen,
    txnToDelete,
    isDeleting,
    toast,
    showToast,
    dismissToast,
    resetForm,
    prepareEditTransaction,
    submitTransactionForm,
    requestDeleteTransaction,
    confirmDeleteTransaction,
    cancelDeleteTransaction,
    handleLoginOrRegister,
    handleDemoLogin,
    handleLogout,
    handleUpdateUserSettings,
    handleUpdatePassword,
    handleResetDemoData,
    handleAddCustomCategory,
    handleDeleteCategory,
  } = useFinance();

  const formRef = useRef(null);
  const titleInputRef = useRef(null);

  const handleTriggerAdd = () => {
    resetForm();
    if (activeTab !== "dashboard" && activeTab !== "transactions") {
      setActiveTab("dashboard");
    }
    if (window.innerWidth < 768) {
      setMobileModalOpen(true);
    } else {
      setTimeout(() => {
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        titleInputRef.current?.focus();
      }, 100);
    }
  };

  const handleEditTransaction = (txn) => {
    prepareEditTransaction(txn);
    if (window.innerWidth < 768) {
      setMobileModalOpen(true);
    } else {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const handleExportCSV = () => {
    exportTransactionsToCSV(filteredTransactions, user.currency);
    showToast("CSV Exported", "Sanitized CSV financial dataset downloaded.");
  };

  const handleExportExcel = () => {
    exportTransactionsToExcel(filteredTransactions, metrics, user);
    showToast("Excel Workbook Downloaded", "Formatted .xls financial statement exported.");
  };

  const handleExportPDF = () => {
    exportTransactionsToPDF(filteredTransactions, metrics, user);
    showToast("PDF Statement Ready", "Executive PDF financial report generated.");
  };

  if (!isAuthenticated) {
    return (
      <>
        <Toast toast={toast} onDismiss={dismissToast} />
        <AuthView
          isBackendLive={isBackendLive}
          latencyMs={latencyMs}
          onSubmitAuth={handleLoginOrRegister}
          onDemoLogin={handleDemoLogin}
        />
      </>
    );
  }

  return (
    <div className="bg-surface font-body-md text-on-surface antialiased min-h-screen">
      <Toast toast={toast} onDismiss={dismissToast} />

      <DeleteConfirmModal
        transaction={txnToDelete}
        currency={user.currency}
        isDeleting={isDeleting}
        onConfirm={confirmDeleteTransaction}
        onCancel={cancelDeleteTransaction}
      />

      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isBackendLive={isBackendLive}
        latencyMs={latencyMs}
        isCheckingSync={isCheckingSync}
        onRetrySync={() => syncWithServer(true)}
      />

      <div className="md:pl-[260px] flex flex-col min-h-screen">
        <Header
          user={user}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          isBackendLive={isBackendLive}
          onRetrySync={() => syncWithServer(true)}
          onChangeCurrency={(currency) =>
            handleUpdateUserSettings({ currency }, `Currency Switched to ${currency}`)
          }
          onTriggerAdd={handleTriggerAdd}
          onOpenSettings={() => setActiveTab("settings")}
        />

        <main className="w-full pt-20 pb-24 md:pb-space-xl px-gutter-mobile md:px-gutter bg-surface flex-1 max-w-[1600px] mx-auto">
          {(activeTab === "dashboard" || activeTab === "transactions") && (
            <div className="flex flex-col w-full gap-space-lg">
              {/* Sub-bar / Page Title */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md bg-surface-container-lowest p-space-md rounded-xl shadow-sm border border-outline-variant/25">
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-space-xs flex-wrap">
                    <h1 className="font-headline-lg text-headline-lg text-on-surface">
                      Financial Command Center
                    </h1>
                    {isBackendLive ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-fixed/50 text-on-secondary-fixed-variant font-label-caps text-label-caps uppercase">
                        <span className="h-1.5 w-1.5 rounded-full bg-secondary animate-pulse"></span>
                        Live Sync ({latencyMs ?? 22}ms)
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => syncWithServer(true)}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tertiary-fixed text-tertiary font-label-caps text-label-caps uppercase"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-tertiary"></span>
                        Server Disconnected • Retry
                      </button>
                    )}
                    {user?.isDemo && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary-fixed text-primary font-label-caps text-label-caps uppercase">
                        Demo Preview Mode
                      </span>
                    )}
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant">
                    {user?.isDemo
                      ? "Exploring interactive Demo Preview with pre-loaded sample data. Sign out to create your personal account."
                      : `Personal Financial Workspace for ${user.name} — All records synced directly to MongoDB Atlas.`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-space-sm">
                  <div className="inline-flex items-center gap-2 bg-surface-container-low px-space-md py-2 rounded-lg text-on-surface font-data-sm text-data-sm">
                    <span className="material-symbols-outlined text-[16px] text-primary">
                      calendar_month
                    </span>
                    <span>Fiscal 2026</span>
                  </div>

                  {/* Multi-Format Export Dropdown (PDF / Excel / CSV) */}
                  <ExportMenu
                    label="Export PDF / Excel / CSV"
                    onExportPDF={handleExportPDF}
                    onExportExcel={handleExportExcel}
                    onExportCSV={handleExportCSV}
                  />
                </div>
              </div>

              {activeTab === "dashboard" && (
                <KpiSummaryGrid metrics={metrics} currency={user.currency} />
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
                <div className="lg:col-span-8">
                  <TransactionLedger
                    transactions={filteredTransactions}
                    metrics={metrics}
                    categories={categories}
                    currency={user.currency}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    typeFilter={typeFilter}
                    onTypeChange={setTypeFilter}
                    categoryFilter={categoryFilter}
                    onCategoryChange={setCategoryFilter}
                    timeFilter={timeFilter}
                    onTimeChange={setTimeFilter}
                    methodFilter={methodFilter}
                    onMethodChange={setMethodFilter}
                    hasActiveFilters={hasActiveFilters}
                    onResetFilters={resetAllFilters}
                    onEdit={handleEditTransaction}
                    onDelete={requestDeleteTransaction}
                  />
                </div>
                <div className="lg:col-span-4">
                  <TransactionForm
                    formRef={formRef}
                    titleInputRef={titleInputRef}
                    formMode={formMode}
                    formData={formData}
                    categories={categories}
                    currency={user.currency}
                    onChangeFormData={setFormData}
                    onSubmit={submitTransactionForm}
                    onReset={() => resetForm()}
                    mobileModalOpen={mobileModalOpen}
                    onCloseMobileModal={() => setMobileModalOpen(false)}
                  />
                </div>
              </div>
            </div>
          )}

          {(activeTab === "reports" || activeTab === "categories") && (
            <ReportsAndCategoriesView
              user={user}
              transactions={transactions}
              categories={categories}
              metrics={metrics}
              currency={user.currency}
              onExportPDF={handleExportPDF}
              onExportExcel={handleExportExcel}
              onExportCSV={handleExportCSV}
              onAddCategory={handleAddCustomCategory}
              onDeleteCategory={handleDeleteCategory}
            />
          )}

          {activeTab === "settings" && (
            <SettingsView
              user={user}
              metrics={metrics}
              categoriesCount={categories.length}
              onSaveProfile={handleUpdateUserSettings}
              onSavePassword={handleUpdatePassword}
              onExportPDF={handleExportPDF}
              onExportExcel={handleExportExcel}
              onExportCSV={handleExportCSV}
              onResetDemo={handleResetDemoData}
              onLogout={handleLogout}
            />
          )}
        </main>
      </div>

      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onTriggerAdd={handleTriggerAdd}
      />
    </div>
  );
}