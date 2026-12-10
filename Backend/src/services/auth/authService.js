import { generateToken } from "../../config/generateToken.js";
import bcrypt from "bcryptjs";
import User from "../../models/userModel.js";

export const login = async ({ email, password }, res) => {
  if (!email || !password) {
    throw new Error("Missing Fields!");
  }
  const user = await User.findOne({ email }).select("+password");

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
export const signup = async ({ email, password, username }, res) => {
  if (!email || !password || typeof username !== "string" || !username.trim()) {
    throw new Error("Missing Fields!");
  }

  const userExists = await User.findOne({ email });
  if (userExists) {
    throw new Error("Email already exists!");
  }

  const normalizedUsername = username.trim();
  const usernameExists = await User.findOne({
    username: normalizedUsername,
  }).collation({ locale: "en", strength: 2 });
  if (usernameExists) {
    throw new Error("Username already exists!");
  }

  //   hashe the password
  const hashedPassword = bcrypt.hashSync(password, 10);
  const newUser = await User.create({
    username: normalizedUsername,
    email,
    password: hashedPassword,
  });
  //   Generating a json web token
  generateToken(res, newUser._id);
  return newUser;
};

export const getData = async (userID) => {
  const user = await User.findById(userID);

  if (!user) {
    throw new Error("User not Found!");
  }
  return {
    username: user.username,
    email: user.email,
    score: user.score,
  };
};
