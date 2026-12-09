import { generateToken } from "../../config/generateToken.js";
import bcrypt from "bcryptjs";
import User from "../../models/userModel.js";

export const login = async ({ email, password }, res) => {
  if (!email || !password) {
    throw new Error("Missing Fields!");
  }

  const user = await User.findOne({ email });

  if (!user) {
    throw new Error("Invalid credentials!");
  }

  const passwordMatch = bcrypt.compareSync(password, user.password);

  if (!passwordMatch) {
    throw new Error("Invalid credentials!");
  }

  //   Generating the json web token
  generateToken(res, user._id);

  return user;
};
export const signup = async ({ email, password, username }, res) => {};
