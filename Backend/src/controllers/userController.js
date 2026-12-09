import User from "../models/userModel.js";

export const getScores = async (req, res) => {
  try {
    const users = await User.find().select("username score");

    return res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
    
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateScore = async (req, res) => {
  try {
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
