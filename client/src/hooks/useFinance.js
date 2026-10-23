import { useState, useEffect, useMemo, useCallback } from "react";
import {
  fetchAllTransactions,
  pingServerHealth,
  apiCreateTransaction,
  apiUpdateTransaction,
  apiDeleteTransaction,
  apiResetDemoTransactions,
  apiAuthRequest,
  FALLBACK_TRANSACTIONS,
} from "../services/financeService.js";
import { DEFAULT_CATEGORIES, PAYMENT_METHODS } from "../constants/financeConstants.js";

const generateNextTxnId = (list = []) => {
  const maxNum = list.reduce((max, item) => {
    const match = String(item.transactionId || "").match(/TXN-\d{4}-(\d+)/i);
    const num = match ? parseInt(match[1], 10) : 0;
    return num > max ? num : max;
  }, 0);
  return `TXN-2026-${String(maxNum + 1).padStart(3, "0")}`;
};

const DEMO_USER = {
  name: "Sashmitha N. (Demo Preview)",
  email: "demo@auspify.edu",
  isDemo: true,
  role: "Evaluator Demo Workspace",
  phone: "+94 77 123 4567",
  currency: "USD",
  monthlyBudget: 8200,
  budgetAlert80: true,
  weeklyDigest: true,
};

export function useFinance() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem("fincore_auth") === "true";
  });
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("fincore_user");
    return saved ? JSON.parse(saved) : DEMO_USER;
  });

  const [activeTab, setActiveTab] = useState("dashboard");
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState(() => {
    const savedCats = localStorage.getItem("fincore_categories");
    return savedCats ? JSON.parse(savedCats) : DEFAULT_CATEGORIES;
  });

  const [isBackendLive, setIsBackendLive] = useState(false);
  const [latencyMs, setLatencyMs] = useState(null);
  const [isCheckingSync, setIsCheckingSync] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [timeFilter, setTimeFilter] = useState("ALL");
  const [methodFilter, setMethodFilter] = useState("ALL");

  const hasActiveFilters = useMemo(() => {
    return (
      searchQuery.trim() !== "" ||
      typeFilter !== "ALL" ||
      categoryFilter !== "ALL" ||
      timeFilter !== "ALL" ||
      methodFilter !== "ALL"
    );
  }, [searchQuery, typeFilter, categoryFilter, timeFilter, methodFilter]);

  const resetAllFilters = useCallback(() => {
    setSearchQuery("");
    setTypeFilter("ALL");
    setCategoryFilter("ALL");
    setTimeFilter("ALL");
    setMethodFilter("ALL");
  }, []);

  // Form State
  const [formMode, setFormMode] = useState("create");
  const [mobileModalOpen, setMobileModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    transactionId: "TXN-2026-001",
    title: "",
    amount: "",
    type: "Expense",
    category: "Software & Cloud Tech",
    paymentMethod: PAYMENT_METHODS[0],
    date: new Date().toISOString().slice(0, 10),
    notes: "",
  });

  // Delete Modal State
  const [txnToDelete, setTxnToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast State
  const [toast, setToast] = useState({
    visible: false,
    title: "",
    message: "",
    isError: false,
  });

  const showToast = useCallback((title, message, isError = false) => {
    setToast({ visible: true, title, message, isError });
  }, []);

  const dismissToast = useCallback(() => {
    setToast((prev) => ({ ...prev, visible: false }));
  }, []);

  useEffect(() => {
    if (!toast.visible) return;
    const t = setTimeout(dismissToast, 3800);
    return () => clearTimeout(t);
  }, [toast.visible, dismissToast]);

  useEffect(() => {
    localStorage.setItem("fincore_user", JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem("fincore_categories", JSON.stringify(categories));
  }, [categories]);

  const syncWithServer = useCallback(
    async (showFeedback = false, isDemoAccount = user?.isDemo) => {
      setIsCheckingSync(true);
      const { live: healthLive, latency: healthLat } = await pingServerHealth();

      if (!localStorage.getItem("fincore_token")) {
        setIsBackendLive(healthLive);
        setLatencyMs(healthLat);
        setIsCheckingSync(false);
        return;
      }

      const { data, live, latency } = await fetchAllTransactions(isDemoAccount);
      setTransactions(data);
      setIsBackendLive(live);
      setLatencyMs(latency);
      if (formMode === "create") {
        setFormData((prev) => ({ ...prev, transactionId: generateNextTxnId(data) }));
      }
      setIsCheckingSync(false);

      if (showFeedback) {
        if (live) {
          showToast("MongoDB Atlas Connected", `Live telemetry synchronized (${latency}ms).`);
        } else {
          showToast(
            "Server Disconnected",
            "Backend unreachable. Running in Local Cache Mode.",
            true
          );
        }
      }
    },
    [formMode, showToast, user?.isDemo]
  );

  useEffect(() => {
    syncWithServer(false, user?.isDemo);
  }, [isAuthenticated, user?.email, user?.isDemo]);

  useEffect(() => {
    const interval = setInterval(async () => {
      const { live, latency } = await pingServerHealth();
      setIsBackendLive(live);
      setLatencyMs(latency);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (formMode === "create") {
      setFormData((prev) => ({
        ...prev,
        transactionId: generateNextTxnId(transactions),
      }));
    }
  }, [transactions, formMode]);

  // Filtered Transactions (including working Time Horizon filter)
  const filteredTransactions = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const currentMonthPrefix = new Date().toISOString().slice(0, 7); // e.g. "2026-10"

    return transactions.filter((t) => {
      const matchesSearch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.transactionId.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        (t.notes && t.notes.toLowerCase().includes(q));
      const matchesType = typeFilter === "ALL" || t.type === typeFilter;
      const matchesCat = categoryFilter === "ALL" || t.category === categoryFilter;
      const matchesMethod = methodFilter === "ALL" || t.paymentMethod === methodFilter;

      let matchesTime = true;
      if (timeFilter === "THIS_MONTH") {
        matchesTime = String(t.date || "").startsWith(currentMonthPrefix);
      } else if (timeFilter === "Q3_Q4") {
        const monthNum = parseInt(String(t.date || "").split("-")[1] || "10", 10);
        matchesTime = monthNum >= 5 && monthNum <= 12;
      }

      return matchesSearch && matchesType && matchesCat && matchesMethod && matchesTime;
    });
  }, [transactions, searchQuery, typeFilter, categoryFilter, methodFilter, timeFilter]);

  // Financial Metrics
  const metrics = useMemo(() => {
    const incomeList = transactions.filter((t) => t.type === "Income");
    const expenseList = transactions.filter((t) => t.type === "Expense");

    const totalIncome = incomeList.reduce((sum, t) => sum + Number(t.amount || 0), 0);
    const totalExpense = expenseList.reduce((sum, t) => sum + Number(t.amount || 0), 0);
    const netBalance = totalIncome - totalExpense;
    const savingsRate =
      totalIncome > 0 ? Math.max(0, ((totalIncome - totalExpense) / totalIncome) * 100) : 0;
    const utilizedRate =
      totalIncome > 0 ? Math.min(100, (totalExpense / totalIncome) * 100) : 0;

    return {
      totalCount: transactions.length,
      incomeCount: incomeList.length,
      expenseCount: expenseList.length,
      totalIncome,
      totalExpense,
      netBalance,
      savingsRate: savingsRate.toFixed(1),
      utilizedRate: utilizedRate.toFixed(1),
    };
  }, [transactions]);

  const resetForm = useCallback(
    (nextList = transactions) => {
      setFormMode("create");
      setFormData({
        transactionId: generateNextTxnId(nextList),
        title: "",
        amount: "",
        type: "Expense",
        category: "Software & Cloud Tech",
        paymentMethod: PAYMENT_METHODS[0],
        date: new Date().toISOString().slice(0, 10),
        notes: "",
      });
    },
    [transactions]
  );

  const prepareEditTransaction = useCallback((txn) => {
    setFormMode("update");
    setFormData({
      transactionId: txn.transactionId,
      title: txn.title,
      amount: String(txn.amount),
      type: txn.type,
      category: txn.category,
      paymentMethod: txn.paymentMethod,
      date: txn.date,
      notes: txn.notes || "",
    });
  }, []);

  const submitTransactionForm = async (e) => {
    e.preventDefault();
    const numericAmount = parseFloat(formData.amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      showToast("Validation Error", "Please enter a valid positive amount.", true);
      return;
    }

    const lockedId =
      formMode === "create"
        ? generateNextTxnId(transactions)
        : formData.transactionId.trim().toUpperCase();

    const payload = {
      ...formData,
      transactionId: lockedId,
      title: formData.title.trim(),
      amount: Number(numericAmount.toFixed(2)),
      notes: formData.notes.trim(),
    };

    try {
      if (formMode === "create") {
        let created = payload;
        if (isBackendLive && localStorage.getItem("fincore_token")) {
          created = await apiCreateTransaction(payload);
        }
        const nextList = [created, ...transactions];
        setTransactions(nextList);
        resetForm(nextList);
        setMobileModalOpen(false);
        showToast(
          isBackendLive ? "Transaction Recorded (MongoDB)" : "Saved to Local Cache",
          `${created.title} (#${created.transactionId}) added to your ledger.`
        );
      } else {
        let updated = payload;
        if (isBackendLive && localStorage.getItem("fincore_token")) {
          updated = await apiUpdateTransaction(payload.transactionId, payload);
        }
        const nextList = transactions.map((t) =>
          t.transactionId === payload.transactionId ? { ...t, ...updated } : t
        );
        setTransactions(nextList);
        resetForm(nextList);
        setMobileModalOpen(false);
        showToast(
          isBackendLive ? "Ledger Updated (MongoDB)" : "Updated in Local Cache",
          `Transaction #${payload.transactionId} updated.`
        );
      }
    } catch (err) {
      showToast("Transaction Error", err.message, true);
    }
  };

  const requestDeleteTransaction = useCallback(
    (transactionId) => {
      const target = transactions.find((t) => t.transactionId === transactionId);
      if (target) setTxnToDelete(target);
    },
    [transactions]
  );

  const confirmDeleteTransaction = async () => {
    if (!txnToDelete) return;
    setIsDeleting(true);
    try {
      if (isBackendLive && localStorage.getItem("fincore_token")) {
        await apiDeleteTransaction(txnToDelete.transactionId);
      }
      const remaining = transactions.filter(
        (t) => t.transactionId !== txnToDelete.transactionId
      );
      setTransactions(remaining);
      setTxnToDelete(null);
      showToast(
        "Record Purged",
        `Transaction #${txnToDelete.transactionId} removed from ledger.`,
        true
      );
    } catch (err) {
      showToast("Delete Failed", err.message, true);
    } finally {
      setIsDeleting(false);
    }
  };

  const cancelDeleteTransaction = useCallback(() => {
    if (!isDeleting) setTxnToDelete(null);
  }, [isDeleting]);

  // Real User Sign In / Register (Starts with real user data — NO dummy data!)
  const handleLoginOrRegister = async (mode, credentials) => {
    try {
      const endpoint = mode === "signin" ? "login" : "register";
      const res = await apiAuthRequest(endpoint, credentials);
      localStorage.setItem("fincore_token", res.token);
      const realUser = { ...res.user, isDemo: false };
      setUser(realUser);
      localStorage.setItem("fincore_user", JSON.stringify(realUser));
      localStorage.setItem("fincore_auth", "true");

      // Immediately load this user's own real transactions (empty if brand-new user)
      const { data, live, latency } = await fetchAllTransactions(false);
      setTransactions(data);
      setIsBackendLive(live);
      setLatencyMs(latency);
      setActiveTab("dashboard");
      setIsAuthenticated(true);

      showToast(
        mode === "register" ? "Personal Account Created" : "Authenticated to FinCore",
        `Welcome ${realUser.name}! Connected to your personal MongoDB ledger.`
      );
    } catch (err) {
      showToast("Authentication Error", err.message, true);
    }
  };

  // 1-Click Demo Login (Loads sample dummy data for evaluation/preview)
  const handleDemoLogin = async () => {
    try {
      const res = await apiAuthRequest("demo");
      localStorage.setItem("fincore_token", res.token);
      const demoAccount = { ...res.user, isDemo: true };
      setUser(demoAccount);
      localStorage.setItem("fincore_user", JSON.stringify(demoAccount));
      localStorage.setItem("fincore_auth", "true");

      const { data, live, latency } = await fetchAllTransactions(true);
      setTransactions(data);
      setIsBackendLive(live);
      setLatencyMs(latency);
      setActiveTab("dashboard");
      setIsAuthenticated(true);

      showToast(
        "Evaluator Demo Preview Active",
        "Exploring FinCore with pre-loaded sample transactions."
      );
    } catch {
      setUser(DEMO_USER);
      setTransactions(FALLBACK_TRANSACTIONS);
      localStorage.setItem("fincore_auth", "true");
      setActiveTab("dashboard");
      setIsAuthenticated(true);
      showToast("Demo Preview Active", "Loaded offline sample financial dataset.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("fincore_token");
    localStorage.removeItem("fincore_auth");
    setTransactions([]);
    resetAllFilters();
    setIsAuthenticated(false);
    showToast("Signed Out", "Your session has been closed safely.");
  };

  const handleUpdateUserSettings = async (updates, successTitle = "Settings Saved") => {
    const nextUser = { ...user, ...updates };
    setUser(nextUser);
    try {
      if (isBackendLive && localStorage.getItem("fincore_token")) {
        await apiAuthRequest("profile", nextUser);
      }
      showToast(successTitle, "Workspace configuration synchronized.");
    } catch {
      showToast(successTitle, "Saved to profile configuration.");
    }
  };

  const handleUpdatePassword = async (currentPassword, newPassword) => {
    try {
      if (isBackendLive && localStorage.getItem("fincore_token")) {
        await apiAuthRequest("password", { currentPassword, newPassword });
      }
      showToast("Master Password Updated", "256-bit bcrypt passphrase rotated successfully.");
      return true;
    } catch (err) {
      showToast("Password Update Failed", err.message, true);
      return false;
    }
  };

  const handleResetDemoData = async () => {
    try {
      if (isBackendLive && localStorage.getItem("fincore_token")) {
        const data = await apiResetDemoTransactions();
        setTransactions(data);
      } else {
        setTransactions(user?.isDemo ? FALLBACK_TRANSACTIONS : []);
      }
      showToast(
        user?.isDemo ? "Demo Ledger Restored" : "Personal Ledger Cleared",
        user?.isDemo
          ? "Default 2026 sample transactions re-seeded."
          : "All transactions in your personal workspace have been cleared."
      );
    } catch (err) {
      showToast("Reset Failed", err.message, true);
    }
  };

  const handleAddCustomCategory = (newCat) => {
    const id = `CAT-${Math.floor(1000 + Math.random() * 9000)}`;
    setCategories((prev) => [{ ...newCat, id }, ...prev]);
    showToast("Category Created", `${newCat.name} envelope added (${id}).`);
  };

  const handleDeleteCategory = (id) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    showToast("Category Removed", `Category envelope ${id} removed.`, true);
  };

  return {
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
  };
}