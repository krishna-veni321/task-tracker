const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");

const {
  generateAccessToken,
  generateRefreshToken,
} = require("../utils/token");

/**
 * Register User
 */
exports.register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      role,
    } = req.body;

    const existingUser =
      await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        status: 400,
        code: "USER_EXISTS",
        message: "User already exists",
      });
    }

    const hashedPassword =
      await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    return res.status(201).json({
      status: 201,
      message:
        "User registered successfully",
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Login User
 */
exports.login = async (req, res, next) => {
  try {
    const {
      email,
      password,
    } = req.body;

    const user =
      await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        status: 401,
        code: "INVALID_CREDENTIALS",
        message:
          "Invalid email or password",
      });
    }

    const isPasswordValid =
      await bcrypt.compare(
        password,
        user.password
      );

    if (!isPasswordValid) {
      return res.status(401).json({
        status: 401,
        code: "INVALID_CREDENTIALS",
        message:
          "Invalid email or password",
      });
    }

    const accessToken =
      generateAccessToken(user);

    const refreshToken =
      generateRefreshToken(user);

    user.refreshToken =
      refreshToken;

    await user.save();

    return res.status(200).json({
      status: 200,
      message: "Login successful",
      accessToken,
      refreshToken,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Refresh Token Rotation
 */
exports.refreshToken =
  async (req, res, next) => {
    try {
      const { refreshToken } =
        req.body;

      if (!refreshToken) {
        return res.status(401).json({
          status: 401,
          code: "TOKEN_REQUIRED",
          message:
            "Refresh token required",
        });
      }

      const decoded = jwt.verify(
        refreshToken,
        process.env.JWT_REFRESH_SECRET
      );

      const user =
        await User.findById(
          decoded.id
        );

      if (
        !user ||
        user.refreshToken !==
          refreshToken
      ) {
        return res.status(401).json({
          status: 401,
          code: "INVALID_REFRESH_TOKEN",
          message:
            "Invalid refresh token",
        });
      }

      const newAccessToken =
        generateAccessToken(user);

      const newRefreshToken =
        generateRefreshToken(user);

      user.refreshToken =
        newRefreshToken;

      await user.save();

      return res.status(200).json({
        status: 200,
        accessToken:
          newAccessToken,
        refreshToken:
          newRefreshToken,
      });
    } catch (error) {
      return res.status(401).json({
        status: 401,
        code: "TOKEN_EXPIRED",
        message:
          "Refresh token expired or invalid",
      });
    }
  };

/**
 * Logout User
 */
exports.logout = async (
  req,
  res,
  next
) => {
  try {
    const user =
      await User.findById(
        req.user.id
      );

    if (user) {
      user.refreshToken = null;
      await user.save();
    }

    return res.status(200).json({
      status: 200,
      message:
        "Logged out successfully",
    });
  } catch (error) {
    next(error);
  }
};