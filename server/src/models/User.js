import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Full display name is required"],
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, "Email address is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
      select: false,
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
    role: {
      type: String,
      default: "Personal Finance Admin",
      trim: true,
    },
    phone: {
      type: String,
      default: "+94 77 123 4567",
      trim: true,
    },
    currency: {
      type: String,
      enum: ["USD", "LKR", "EUR", "GBP"],
      default: "USD",
    },
    monthlyBudget: {
      type: Number,
      default: 2500,
      min: 0,
    },
    budgetAlert80: {
      type: Boolean,
      default: true,
    },
    weeklyDigest: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Mongoose 8 async pre-save hook (no `next` callback needed)
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model("User", userSchema);