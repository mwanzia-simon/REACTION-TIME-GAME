import * as authService from "../services/auth/authService.js";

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
    res.status(500).json({ success: false, message: error.message });
    console.log(`Error during signup: ${error.message}`);
  }
};

export const logout = async (req, res) => {
  try {
    // Clear the token stored in the cookie
    // here
    return res
      .status(200)
      .json({ success: false, message: "Logged out successifully!" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
    console.log(`Error during logout: ${error.message}`);
  }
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
