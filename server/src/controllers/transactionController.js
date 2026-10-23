import Transaction from "../models/Transaction.js";

const INITIAL_DEMO_TRANSACTIONS = [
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

let legacyIndexDropped = false;
const ensureCleanIndexes = async () => {
  if (legacyIndexDropped) return;
  try {
    // Drop old global transactionId_1 index if present so per-user IDs work cleanly
    await Transaction.collection.dropIndex("transactionId_1");
  } catch {
    // Ignore if already dropped
  }
  try {
    // Remove any legacy orphan documents without a user field
    await Transaction.deleteMany({ user: { $exists: false } });
  } catch {
    // Ignore
  }
  legacyIndexDropped = true;
};

export const getTransactions = async (req, res, next) => {
  try {
    await ensureCleanIndexes();
    const userId = req.user._id;

    // ONLY auto-seed dummy data if this is the Demo Preview account
    if (req.user.isDemo) {
      const count = await Transaction.countDocuments({ user: userId });
      if (count === 0) {
        const docs = INITIAL_DEMO_TRANSACTIONS.map((item) => ({
          ...item,
          user: userId,
        }));
        await Transaction.insertMany(docs);
      }
    }

    const transactions = await Transaction.find({ user: userId })
      .sort({ date: -1, createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: transactions.length,
      data: transactions,
    });
  } catch (err) {
    next(err);
  }
};

export const createTransaction = async (req, res, next) => {
  try {
    await ensureCleanIndexes();
    const { transactionId, title, amount, type, category, paymentMethod, date, notes } = req.body;
    const created = await Transaction.create({
      user: req.user._id,
      transactionId: transactionId.trim().toUpperCase(),
      title,
      amount: Number(amount),
      type,
      category,
      paymentMethod,
      date,
      notes,
    });
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate Transaction ID detected for this account.",
      });
    }
    next(err);
  }
};

export const updateTransaction = async (req, res, next) => {
  try {
    const { transactionId } = req.params;
    const updated = await Transaction.findOneAndUpdate(
      { user: req.user._id, transactionId: transactionId.toUpperCase() },
      { ...req.body, amount: Number(req.body.amount) },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ success: false, message: "Transaction not found." });
    }
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

export const deleteTransaction = async (req, res, next) => {
  try {
    const { transactionId } = req.params;
    const deleted = await Transaction.findOneAndDelete({
      user: req.user._id,
      transactionId: transactionId.toUpperCase(),
    });
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Transaction not found." });
    }
    res.status(200).json({
      success: true,
      message: `Transaction ${transactionId} permanently deleted.`,
    });
  } catch (err) {
    next(err);
  }
};

export const resetDemoTransactions = async (req, res, next) => {
  try {
    await Transaction.deleteMany({ user: req.user._id });
    if (req.user.isDemo) {
      const docs = INITIAL_DEMO_TRANSACTIONS.map((item) => ({
        ...item,
        user: req.user._id,
      }));
      const seeded = await Transaction.insertMany(docs);
      return res.status(200).json({ success: true, data: seeded });
    }
    res.status(200).json({ success: true, data: [] });
  } catch (err) {
    next(err);
  }
};