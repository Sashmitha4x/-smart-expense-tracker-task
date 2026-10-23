import User from "../models/User.js";
import { signToken } from "../middleware/authMiddleware.js";

const formatUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  isDemo: Boolean(user.isDemo),
  role: user.role || "Personal Finance Admin",
  phone: user.phone ?? "",
  currency: user.currency || "USD",
  monthlyBudget: user.monthlyBudget ?? 2500,
  budgetAlert80: user.budgetAlert80 ?? true,
  weeklyDigest: user.weeklyDigest ?? true,
});

export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, phone, currency } = req.body;
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Name, email, and password are required." });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ success: false, message: "Password must be at least 6 characters." });
    }

    const cleanEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists. Please Sign In instead.",
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password,
      phone: phone ? phone.trim() : "",
      isDemo: false,
      currency: currency || "USD",
    });

    const token = signToken(user._id);
    res.status(201).json({
      success: true,
      token,
      user: formatUserResponse(user),
    });
  } catch (err) {
    next(err);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required." });
    }

    const cleanEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: cleanEmail }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password. If you are new, click 'Create Account' first.",
      });
    }

    const token = signToken(user._id);
    res.status(200).json({
      success: true,
      token,
      user: formatUserResponse(user),
    });
  } catch (err) {
    next(err);
  }
};

export const demoLogin = async (_req, res, next) => {
  try {
    let demoUser = await User.findOne({ email: "demo@auspify.edu" });
    if (!demoUser) {
      demoUser = await User.create({
        name: "Sashmitha N. (Demo Preview)",
        email: "demo@auspify.edu",
        password: "AuspifyDemoPassword2026!",
        isDemo: true,
        role: "Evaluator Demo Workspace",
        phone: "+94 77 123 4567",
        currency: "USD",
        monthlyBudget: 8200,
      });
    } else if (!demoUser.isDemo) {
      demoUser.isDemo = true;
      await demoUser.save();
    }

    const token = signToken(demoUser._id);
    res.status(200).json({
      success: true,
      token,
      user: formatUserResponse(demoUser),
    });
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name, email, role, phone, currency, monthlyBudget, budgetAlert80, weeklyDigest } =
      req.body;
    const user = await User.findById(req.user._id);

    if (name !== undefined) user.name = name.trim();
    if (email !== undefined) user.email = email.toLowerCase().trim();
    if (role !== undefined) user.role = role.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (currency) user.currency = currency;
    if (monthlyBudget !== undefined) user.monthlyBudget = Number(monthlyBudget);
    if (budgetAlert80 !== undefined) user.budgetAlert80 = Boolean(budgetAlert80);
    if (weeklyDigest !== undefined) user.weeklyDigest = Boolean(weeklyDigest);

    await user.save();
    res.status(200).json({
      success: true,
      user: formatUserResponse(user),
    });
  } catch (err) {
    next(err);
  }
};

export const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters long.",
      });
    }

    const user = await User.findById(req.user._id).select("+password");
    if (currentPassword && !(await user.comparePassword(currentPassword))) {
      return res.status(401).json({
        success: false,
        message: "Current master password is incorrect.",
      });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Master password updated and re-encrypted successfully.",
    });
  } catch (err) {
    next(err);
  }
};