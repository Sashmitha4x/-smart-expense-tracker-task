# Smart Expense & Income Tracker

A full-stack **MERN (MongoDB, Express.js, React 18, Node.js)** financial management web application engineered with the **Daylight FinTech** design system. Built to track personal and business income, categorize expenses, visualize monthly cashflow trends, and export multi-format financial statements (PDF, Excel, CSV).

---

## Key Features

- **256-Bit JWT & Bcrypt Authentication:**
  - Personal Account Registration & Sign-In with isolated MongoDB ledgers per user.
  - **1-Click Evaluator Demo Login** pre-loaded with sample 2026 financial records for instant review.
- **Double-Entry Income & Expense Ledger:**
  - Locked, auto-generated sequential Transaction Reference IDs (`#TXN-2026-001`).
  - Instant search (`Ctrl + K`), segmented type filtering (`All`, `Income`, `Expenses`), custom category/time/payment dropdowns, and 1-click filter reset.
- **Data Visualization & Category Intelligence:**
  - Interactive Monthly Income vs. Expense Cashflow Trend bar chart.
  - Category Outflow Donut Ring & progress bars with automated 85% budget cap alerts.
  - Custom Category Envelope creator.
- **Executive Multi-Format Reporting:**
  - Export filtered or complete financial ledgers as **PDF Financial Statements (`.pdf`)**, **Formatted Excel Workbooks (`.xls`)**, or **Sanitized CSV Datasets (`.csv`)**.
- **Global Multi-Currency Engine & Profile Control:**
  - Real-time currency conversion across **`USD ($)`**, **`LKR (Rs.)`**, **`EUR (€)`**, and **`GBP (£)`**.
  - Profile identity management (Name, Email, Role, Contact Phone), bcrypt password rotation, and modal-protected data governance controls.

---

## Tech Stack & Security Architecture

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend (`client/`)** | React 18, Vite, Tailwind CSS v3, Plus Jakarta Sans & JetBrains Mono, React Portals |
| **Backend (`server/`)** | Node.js, Express.js, Serverless Vercel Node Runtime |
| **Database** | MongoDB Atlas Cloud Cluster & Mongoose v8 ODM |
| **Security** | `bcryptjs` (12-round salt hashing), `jsonwebtoken` (JWT), `helmet`, `cors`, `express-rate-limit`, recursive NoSQL/XSS request sanitization, CSV/Excel formula injection neutralization |

---

## Monorepo Project Structure

```text
Expense Tracker System/
├── client/                     # React 18 + Vite + Tailwind CSS Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/           # Responsive Split-Screen Login & Registration
│   │   │   ├── dashboard/      # KPI Summary Cards, Ledger Table & Inspector Form
│   │   │   ├── layout/         # Desktop Sidebar, Sticky Header & Mobile Bottom Nav
│   │   │   ├── reports/        # Cashflow Charts, Donut Ring & Category Envelopes
│   │   │   ├── settings/       # Profile, Currency, Password & Data Governance
│   │   │   └── ui/             # CustomSelect, DeleteConfirmModal, ExportMenu, Toast
│   │   ├── constants/          # Currency rates, categories & formatting utilities
│   │   ├── hooks/              # Central useFinance state & MongoDB sync hook
│   │   └── services/           # REST API client + PDF/Excel/CSV report generators
├── server/                     # Node.js + Express REST API Backend
│   ├── src/
│   │   ├── config/             # Cached serverless MongoDB Atlas connection
│   │   ├── controllers/        # Auth & per-user Transaction CRUD controllers
│   │   ├── middleware/         # JWT verification & NoSQL/XSS sanitizer
│   │   ├── models/             # User & Transaction Mongoose schemas
│   │   ├── routes/             # /api/v1/auth & /api/v1/transactions routes
│   │   └── server.js           # Express app entry point
│   └── vercel.json             # Vercel serverless build configuration
└── README.md