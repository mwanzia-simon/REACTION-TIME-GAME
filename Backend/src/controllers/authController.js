import * as authService from "../services/auth/authService.js";

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await authService.login({ email, password },res);
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal Server Error!" });
    console.log(`Error during login: ${error}`);
  }
};

export const signup = async (req, res) => {
  try {
    const { email, password, username } = req.body;

    const user = await authService.signup({ email, password, username },res);
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal Server Error!" });
    console.log(`Error during signup: ${error}`);
  }
};
