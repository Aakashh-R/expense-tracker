import User from "../models/user.js";
import jwt from "jsonwebtoken";

// POST /api/users/register
// Body is already validated/normalised by Zod (req.validated).
// Password hashing happens in the User model's pre-save hook (not here).
export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.validated;

    const existing = await User.findOne({ email });
    if (existing) {
      return res
        .status(409)
        .json({ success: false, message: "Email already registered" });
    }

    // Race condition (two simultaneous requests) is caught by the unique
    // index -> error code 11000 -> handled in errorHandler as 409.
    const user = await User.create({ name, email, password });

    // toJSON on the model strips the password hash
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/users/login
// Verifies credentials ONLY. No token is issued yet (JWT comes later).
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.validated;

    // Find user and explicitly include password hash
    const user = await User.findOne({ email }).select("+password");

    // Verify password
    const isMatch = user
      ? await user.comparePassword(password)
      : false;

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    // Check JWT configuration
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user._id.toString()
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d"
      }
    );

    // Return token and user details
    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      data: user
    });

  } catch (err) {
    next(err);
  }
};