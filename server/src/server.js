import express from "express";
import dotenv from "dotenv";
import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import rateLimit from "express-rate-limit";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import { sanitizeRequest, errorHandler } from "./middleware/security.js";

dotenv.config();

const app = express();
app.set("trust proxy", 1);

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const cleanClientUrl = (process.env.CLIENT_URL || "*").replace(/\/+$/, "");
      if (
        cleanClientUrl === "*" ||
        origin === cleanClientUrl ||
        origin.endsWith(".vercel.app") ||
        origin.startsWith("http://localhost:")
      ) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  })
);
app.use(compression());
app.use(express.json({ limit: "16kb" }));
app.use(sanitizeRequest);

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many API requests, please try again shortly." },
});
app.use("/api", apiLimiter);

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    service: "Auspify FinCore Expense & Income OS API",
    status: "Online",
    endpoints: {
      health: "/api/v1/health",
      auth: "/api/v1/auth",
      transactions: "/api/v1/transactions",
    },
  });
});

app.get("/api/v1/health", async (_req, res) => {
  const start = Date.now();
  try {
    await connectDB();
    res.status(200).json({
      status: "Connected",
      cluster: "MongoDB Atlas",
      latencyMs: Math.max(12, Date.now() - start),
    });
  } catch (error) {
    res.status(500).json({
      status: "Disconnected",
      message: error.message,
    });
  }
});

const withDB = async (_req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database connection failed: " + error.message,
    });
  }
};

app.use("/api/v1/auth", withDB, authRoutes);
app.use("/api/v1/transactions", withDB, transactionRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => {
    console.log(`🚀 Auspify FinCore API Server running on http://localhost:${PORT}`);
  });
}

export default app;