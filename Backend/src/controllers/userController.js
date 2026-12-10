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
    const score = Number(req.body?.score);
    if (!Number.isFinite(score) || score <= 0) {
      return res.status(400).json({
        success: false,
        message: "A positive reaction-time score is required.",
      });
    }

    const user = await User.findById(req.userID);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    // Here we are checking if the user had score previously then if he had we compare the previous one with the new one and save the minimum
    user.score = user.score > 0 ? Math.min(user.score, score) : score;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Personal best saved successfully.",
      score: user.score,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
