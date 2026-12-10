import * as authService from "../services/auth/authService.js";
import { clearTokenCookie } from "../config/generateToken.js";

// Login function
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await authService.login({ email, password }, res);
    return res.status(200).json({
      success: true,
      message: "Logged in succesifully!",
      user: {
        username: user.username,
        email: user.email,
        score: user.score,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
    console.log(`Error during login: ${error.message}`);
  }
};

// sign up function
export const signup = async (req, res) => {
  try {
    const { email, password, username } = req.body;
    const user = await authService.signup({ email, password, username }, res);
    return res.status(200).json({
      success: true,
      message: "signed up succesifully!",
      user: {
        username: user.username,
        email: user.email,
        score: user.score,
      },
    });
  } catch (error) {
    const duplicateField = Object.keys(error.keyPattern || {})[0];
    if (error.code === 11000) {
      const message =
        duplicateField === "username"
          ? "Username already exists!"
          : duplicateField === "email"
            ? "Email already exists!"
            : "Username or email already exists!";
      return res.status(409).json({ success: false, message });
    }

    if (
      error.message === "Username already exists!" ||
      error.message === "Email already exists!"
    ) {
      return res.status(409).json({ success: false, message: error.message });
    }

    if (error.message === "Missing Fields!") {
      return res.status(400).json({ success: false, message: error.message });
    }

    console.error(`Error during signup: ${error.message}`);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const logout = (req, res) => {
  clearTokenCookie(res);
  return res
    .status(200)
    .json({ success: true, message: "Logged out successfully." });
};

export const getData = async (req, res) => {
  try {
    const { userID } = req;
    const user = await authService.getData(userID);
    return res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
    console.log(`Error when getting user data: ${error.message}`);
  }
};
