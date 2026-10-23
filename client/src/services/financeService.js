import { CURRENCIES, formatMoney } from "../constants/financeConstants.js";

const getNormalizedApiRoots = () => {
  let raw = (import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1").trim();
  raw = raw.replace(/\/+$/, "");
  raw = raw.replace(/\/(transactions|students|health|auth)$/, "");
  if (!raw.endsWith("/api/v1")) {
    raw = `${raw}/api/v1`;
  }
  return {
    API_ROOT: raw,
    TXN_URL: `${raw}/transactions`,
    AUTH_URL: `${raw}/auth`,
    HEALTH_URL: `${raw}/health`,
  };
};

const { TXN_URL, AUTH_URL, HEALTH_URL } = getNormalizedApiRoots();

export const FALLBACK_TRANSACTIONS = [
  {
    transactionId: "TXN-2026-001",
    title: "Enterprise Client Retainer",
    notes: "Monthly dev retainer — Auspify Labs",
    category: "Salary & Client",
    type: "Income",
    date: "2026-10-24",
    paymentMethod: "Bank Transfer (SWIFT)",
    amount: 14500.0,
  },
  {
    transactionId: "TXN-2026-002",
    title: "AWS & Kubernetes Cluster",
    notes: "Production cloud infrastructure & MongoDB Atlas",
    category: "Software & Cloud Tech",
    type: "Expense",
    date: "2026-10-23",
    paymentMethod: "Corporate Card (•4092)",
    amount: 1370.0,
  },
  {
    transactionId: "TXN-2026-003",
    title: "Downtown Co-working Space",
    notes: "Monthly office lease + dedicated fiber internet",
    category: "Housing & Rent",
    type: "Expense",
    date: "2026-10-21",
    paymentMethod: "Bank Transfer (SWIFT)",
    amount: 2900.0,
  },
  {
    transactionId: "TXN-2026-004",
    title: "UI/UX Consultation Workshop",
    notes: "FinTech design sprint facilitation & architecture",
    category: "Consulting & Advisory",
    type: "Income",
    date: "2026-10-19",
    paymentMethod: "Digital Wallet (Stripe)",
    amount: 3950.0,
  },
  {
    transactionId: "TXN-2026-005",
    title: "Team Strategy & Client Dining",
    notes: "Q4 product roadmap review & executive catering",
    category: "Food & Dining",
    type: "Expense",
    date: "2026-10-18",
    paymentMethod: "Corporate Card (•4092)",
    amount: 1680.0,
  },
  {
    transactionId: "TXN-2026-006",
    title: "Executive Transit & Flights",
    notes: "Airport transfers & regional client roadshow",
    category: "Transport & Travel",
    type: "Expense",
    date: "2026-10-16",
    paymentMethod: "Digital Wallet (Stripe)",
    amount: 915.0,
  },
  {
    transactionId: "TXN-2026-007",
    title: "SaaS Licensing & API Royalties",
    notes: "Q4 enterprise licensing milestone payout",
    category: "Salary & Client",
    type: "Income",
    date: "2026-10-12",
    paymentMethod: "Bank Transfer (SWIFT)",
    amount: 4000.0,
  },
  {
    transactionId: "TXN-2026-008",
    title: "Fiber Telecom & Power Grid",
    notes: "Redundant ISP lines & backup utility bills",
    category: "Utilities & Bills",
    type: "Expense",
    date: "2026-10-10",
    paymentMethod: "Bank Transfer (SWIFT)",
    amount: 764.5,
  },
];

const getAuthHeaders = () => {
  const token = localStorage.getItem("fincore_token");
  return token
    ? { "Content-Type": "application/json", Authorization: `Bearer ${token}` }
    : { "Content-Type": "application/json" };
};

export const pingServerHealth = async () => {
  const start = performance.now();
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(HEALTH_URL, { signal: controller.signal });
    clearTimeout(timeoutId);
    if (!res.ok) throw new Error("Offline");
    const latency = Math.max(1, Math.round(performance.now() - start));
    return { live: true, latency };
  } catch {
    return { live: false, latency: null };
  }
};

export const fetchAllTransactions = async (isDemo = false) => {
  const start = performance.now();
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);
    const res = await fetch(TXN_URL, {
      headers: getAuthHeaders(),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (!res.ok) throw new Error("API unreachable");
    const json = await res.json();
    const latency = Math.max(1, Math.round(performance.now() - start));
    return { data: json.data, live: true, latency };
  } catch {
    return {
      data: isDemo ? FALLBACK_TRANSACTIONS : [],
      live: false,
      latency: null,
    };
  }
};

export const apiCreateTransaction = async (payload) => {
  const res = await fetch(TXN_URL, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || "Failed to save transaction");
  return json.data;
};

export const apiUpdateTransaction = async (transactionId, payload) => {
  const res = await fetch(`${TXN_URL}/${encodeURIComponent(transactionId)}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || "Failed to update transaction");
  return json.data;
};

export const apiDeleteTransaction = async (transactionId) => {
  const res = await fetch(`${TXN_URL}/${encodeURIComponent(transactionId)}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || "Failed to delete transaction");
  return json;
};

export const apiResetDemoTransactions = async () => {
  const res = await fetch(`${TXN_URL}/reset`, {
    method: "POST",
    headers: getAuthHeaders(),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || "Failed to reset data");
  return json.data;
};

export const apiAuthRequest = async (endpoint, payload = {}) => {
  const res = await fetch(`${AUTH_URL}/${endpoint}`, {
    method: endpoint === "profile" || endpoint === "password" ? "PUT" : "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || "Authentication request failed");
  return json;
};

const sanitizeCell = (val) => {
  const str = String(val ?? "").replace(/"/g, '""');
  if (/^[=+\-@]/.test(str)) return `"'${str}"`;
  return `"${str}"`;
};

// 1. CSV Exporter
export const exportTransactionsToCSV = (transactions, currencyCode = "USD") => {
  const rate = CURRENCIES[currencyCode]?.rate || 1;
  const headers = [
    "Transaction ID",
    "Title",
    "Category",
    "Type",
    "Date",
    "Payment Method",
    `Amount (${currencyCode})`,
    "Notes",
  ];
  const rows = transactions.map((t) =>
    [
      sanitizeCell(t.transactionId),
      sanitizeCell(t.title),
      sanitizeCell(t.category),
      sanitizeCell(t.type),
      sanitizeCell(t.date),
      sanitizeCell(t.paymentMethod),
      sanitizeCell((Number(t.amount || 0) * rate).toFixed(2)),
      sanitizeCell(t.notes),
    ].join(",")
  );
  const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute(
    "download",
    `Auspify_FinCore_Ledger_${new Date().toISOString().slice(0, 10)}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// 2. Excel (.xls) Styled Spreadsheet Exporter
export const exportTransactionsToExcel = (transactions, metrics, user) => {
  const currencyCode = user?.currency || "USD";
  const rate = CURRENCIES[currencyCode]?.rate || 1;
  const symbol = CURRENCIES[currencyCode]?.symbol || "$";

  const rowsHtml = transactions
    .map(
      (t) => `
      <tr>
        <td style="border:1px solid #cbd5e1;padding:6px;font-family:monospace;">#${t.transactionId}</td>
        <td style="border:1px solid #cbd5e1;padding:6px;font-weight:bold;">${t.title}</td>
        <td style="border:1px solid #cbd5e1;padding:6px;">${t.category}</td>
        <td style="border:1px solid #cbd5e1;padding:6px;color:${
          t.type === "Income" ? "#006c49" : "#ac0031"
        };font-weight:bold;">${t.type}</td>
        <td style="border:1px solid #cbd5e1;padding:6px;">${t.date}</td>
        <td style="border:1px solid #cbd5e1;padding:6px;">${t.paymentMethod}</td>
        <td style="border:1px solid #cbd5e1;padding:6px;text-align:right;font-family:monospace;color:${
          t.type === "Income" ? "#006c49" : "#ac0031"
        };font-weight:bold;">${t.type === "Income" ? "+" : "-"}${symbol}${(
        Number(t.amount || 0) * rate
      ).toFixed(2)}</td>
        <td style="border:1px solid #cbd5e1;padding:6px;color:#475569;">${t.notes || ""}</td>
      </tr>`
    )
    .join("");

  const excelTemplate = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
      <head><meta charset="UTF-8"></head>
      <body>
        <h2>Auspify FinCore — Official Financial Statement</h2>
        <p><strong>Account Holder:</strong> ${user?.name || "Admin"} (${
    user?.email || ""
  }) | <strong>Currency:</strong> ${currencyCode} | <strong>Generated:</strong> ${new Date()
    .toISOString()
    .slice(0, 10)}</p>
        <table style="border-collapse:collapse;margin-bottom:16px;">
          <tr>
            <th style="background:#eff6ff;border:1px solid #93c5fd;padding:8px;">Net Total Balance</th>
            <th style="background:#ecfdf5;border:1px solid #6ee7b7;padding:8px;">Total Income</th>
            <th style="background:#fff1f2;border:1px solid #fda4af;padding:8px;">Total Expenses</th>
            <th style="background:#f8fafc;border:1px solid #cbd5e1;padding:8px;">Savings Rate</th>
          </tr>
          <tr>
            <td style="border:1px solid #cbd5e1;padding:8px;font-weight:bold;">${formatMoney(
              metrics.netBalance,
              currencyCode
            )}</td>
            <td style="border:1px solid #cbd5e1;padding:8px;color:#006c49;font-weight:bold;">+${formatMoney(
              metrics.totalIncome,
              currencyCode
            )}</td>
            <td style="border:1px solid #cbd5e1;padding:8px;color:#ac0031;font-weight:bold;">-${formatMoney(
              metrics.totalExpense,
              currencyCode
            )}</td>
            <td style="border:1px solid #cbd5e1;padding:8px;font-weight:bold;">${
              metrics.savingsRate
            }%</td>
          </tr>
        </table>
        <table style="border-collapse:collapse;width:100%;">
          <thead>
            <tr style="background:#2563eb;color:#ffffff;">
              <th style="border:1px solid #1d4ed8;padding:8px;">Transaction ID</th>
              <th style="border:1px solid #1d4ed8;padding:8px;">Title</th>
              <th style="border:1px solid #1d4ed8;padding:8px;">Category</th>
              <th style="border:1px solid #1d4ed8;padding:8px;">Type</th>
              <th style="border:1px solid #1d4ed8;padding:8px;">Date</th>
              <th style="border:1px solid #1d4ed8;padding:8px;">Payment Method</th>
              <th style="border:1px solid #1d4ed8;padding:8px;">Amount (${currencyCode})</th>
              <th style="border:1px solid #1d4ed8;padding:8px;">Notes</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </body>
    </html>
  `;

  const blob = new Blob([excelTemplate], { type: "application/vnd.ms-excel" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute(
    "download",
    `Auspify_FinCore_Statement_${new Date().toISOString().slice(0, 10)}.xls`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// 3. Executive PDF Statement Generator
export const exportTransactionsToPDF = (transactions, metrics, user) => {
  const currencyCode = user?.currency || "USD";
  const printWindow = window.open("", "_blank", "width=1024,height=800");
  if (!printWindow) return;

  const rowsHtml = transactions
    .map(
      (t) => `
      <tr>
        <td class="mono">#${t.transactionId}</td>
        <td><strong>${t.title}</strong><div class="sub">${t.notes || ""}</div></td>
        <td>${t.category}</td>
        <td><span class="pill ${t.type === "Income" ? "inc" : "exp"}">${t.type}</span></td>
        <td class="mono">${t.date}<div class="sub">${t.paymentMethod}</div></td>
        <td class="mono right ${t.type === "Income" ? "inc-text" : "exp-text"}">
          ${formatMoney(t.amount, currencyCode, true, t.type)}
        </td>
      </tr>`
    )
    .join("");

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Auspify_FinCore_Report_${new Date().toISOString().slice(0, 10)}</title>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 32px; }
          .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #2563eb; padding-bottom: 16px; margin-bottom: 24px; }
          .brand { font-size: 22px; font-weight: 800; color: #004ac6; }
          .meta { font-size: 12px; color: #475569; text-align: right; }
          .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
          .kpi { border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px; background: #f8fafc; }
          .kpi-label { font-size: 10px; text-transform: uppercase; color: #64748b; font-weight: 700; }
          .kpi-val { font-size: 18px; font-weight: 700; margin-top: 4px; font-family: monospace; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; }
          th { background: #f1f5f9; color: #334155; text-transform: uppercase; font-size: 10px; padding: 10px 8px; text-align: left; border-bottom: 2px solid #cbd5e1; }
          td { padding: 9px 8px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
          .mono { font-family: monospace; }
          .right { text-align: right; }
          .sub { font-size: 10px; color: #64748b; margin-top: 2px; }
          .pill { padding: 2px 8px; border-radius: 99px; font-size: 10px; font-weight: 700; }
          .inc { background: #dcfce7; color: #006c49; }
          .exp { background: #ffe4e6; color: #ac0031; }
          .inc-text { color: #006c49; font-weight: 700; }
          .exp-text { color: #ac0031; font-weight: 700; }
          @media print { body { margin: 12mm; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand">AUSPIFY FINCORE — FINANCIAL STATEMENT</div>
            <div style="font-size:12px;color:#475569;margin-top:4px;">Account Holder: <strong>${
              user?.name || "Admin"
            }</strong> (${user?.email || ""})</div>
          </div>
          <div class="meta">
            <div>Date: <strong>${new Date().toISOString().slice(0, 10)}</strong></div>
            <div>Currency: <strong>${currencyCode}</strong></div>
            <div>Records: <strong>${transactions.length} Entries</strong></div>
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi">
            <div class="kpi-label">Net Total Balance</div>
            <div class="kpi-val">${formatMoney(metrics.netBalance, currencyCode)}</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">Total Income</div>
            <div class="kpi-val inc-text">+${formatMoney(metrics.totalIncome, currencyCode)}</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">Total Expenses</div>
            <div class="kpi-val exp-text">-${formatMoney(metrics.totalExpense, currencyCode)}</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">Net Savings Rate</div>
            <div class="kpi-val">${metrics.savingsRate}%</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Transaction ID</th>
              <th>Title &amp; Notes</th>
              <th>Category</th>
              <th>Type</th>
              <th>Date &amp; Method</th>
              <th class="right">Amount</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
        <script>
          window.onload = function() {
            setTimeout(function() { window.print(); }, 250);
          };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
};