import express from "express";
import {
  getData,
  login,
  logout,
  signup,
} from "../controllers/authController.js";

import userAuth from "../middleware/userAuth.js";

const authRouter = express.Router();

authRouter.route("/login").post(login);
authRouter.route("/signup").post(signup);
authRouter.route("/logout").post(logout);
authRouter.route("/me").get(userAuth, getData);

export default authRouter;
