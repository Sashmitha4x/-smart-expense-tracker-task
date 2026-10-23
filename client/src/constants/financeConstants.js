export const CURRENCIES = {
  USD: { code: "USD", symbol: "$", name: "USD — Dollar", subtitle: "Base Reference", rate: 1 },
  LKR: { code: "LKR", symbol: "Rs.", name: "LKR — Rupee", subtitle: "Sri Lankan (Central)", rate: 300 },
  EUR: { code: "EUR", symbol: "€", name: "EUR — Euro", subtitle: "European Union", rate: 0.92 },
  GBP: { code: "GBP", symbol: "£", name: "GBP — Pound", subtitle: "British Sterling", rate: 0.79 },
};

export const formatMoney = (amountInUsd, currencyCode = "USD", showSign = false, type = null) => {
  const curr = CURRENCIES[currencyCode] || CURRENCIES.USD;
  const converted = Number(amountInUsd || 0) * curr.rate;
  const formatted = converted.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (showSign && type) {
    return `${type === "Income" ? "+" : "-"}${curr.symbol}${formatted}`;
  }
  return `${curr.symbol}${formatted}`;
};

export const DEFAULT_CATEGORIES = [
  {
    id: "CAT-0491",
    name: "Software & Cloud Tech",
    type: "Expense",
    icon: "cloud_sync",
    emoji: "💻",
    cap: 1500,
  },
  {
    id: "CAT-0102",
    name: "Housing & Rent",
    type: "Expense",
    icon: "corporate_fare",
    emoji: "🏢",
    cap: 3000,
  },
  {
    id: "CAT-0238",
    name: "Food & Dining",
    type: "Expense",
    icon: "restaurant",
    emoji: "🍽️",
    cap: 2200,
  },
  {
    id: "CAT-0774",
    name: "Transport & Travel",
    type: "Expense",
    icon: "directions_car",
    emoji: "🚗",
    cap: 1200,
  },
  {
    id: "CAT-0819",
    name: "Utilities & Bills",
    type: "Expense",
    icon: "bolt",
    emoji: "⚡",
    cap: 1000,
  },
  {
    id: "CAT-0012",
    name: "Salary & Client",
    type: "Income",
    icon: "payments",
    emoji: "💼",
    cap: 16000,
  },
  {
    id: "CAT-0087",
    name: "Consulting & Advisory",
    type: "Income",
    icon: "insights",
    emoji: "⚡",
    cap: 4000,
  },
];

export const PAYMENT_METHODS = [
  "Bank Transfer (SWIFT)",
  "Corporate Card (•4092)",
  "Digital Wallet (Stripe)",
  "Cash / Treasury",
];

export const TIME_HORIZONS = [
  { value: "ALL", label: "All Time (2026 Fiscal)" },
  { value: "THIS_MONTH", label: "This Month (Oct 2026)" },
  { value: "Q3_Q4", label: "Last 6 Months (Q3–Q4)" },
];

export const MONTHLY_TREND_DATA = [
  { month: "Jan", income: 20400, expense: 7500 },
  { month: "Feb", income: 21600, expense: 6900 },
  { month: "Mar", income: 19500, expense: 8100 },
  { month: "Apr", income: 21000, expense: 7200 },
  { month: "May", income: 22200, expense: 6600 },
  { month: "Jun", income: 20700, expense: 7800 },
  { month: "Jul", income: 22800, expense: 7200 },
  { month: "Aug", income: 21300, expense: 7500 },
  { month: "Sep", income: 22500, expense: 6900 },
  { month: "Oct", income: 22450, expense: 7629.5, current: true },
];

export const getInitials = (name = "Sashmitha N.") => {
  const parts = String(name).trim().split(" ");
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};