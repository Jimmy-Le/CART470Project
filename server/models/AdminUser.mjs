import mongoose from "mongoose";

// An account allowed to edit the islands (the admin page). Created and reset
// with `npm run create-admin` (createAdmin.mjs), never through the API.
// The password itself is never stored: only its scrypt hash (auth.mjs).
const adminUserSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // "scrypt$<salt hex>$<hash hex>"
    passwordHash: {
      type: String,
      required: true,
    },
    // Sessions signed before this moment are no longer accepted, so resetting
    // a password signs that account out everywhere.
    passwordChangedAt: {
      type: Date,
      default: Date.now,
    },
    lastLoginAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

export default mongoose.model("AdminUser", adminUserSchema);
