import express from "express";
import { getScores, updateScore } from "../controllers/userController.js";
import userAuth from "../middleware/userAuth.js";

const userRouter = express.Router();

userRouter.route("/get-scores").get(userAuth, getScores);
userRouter.route("/update-score").patch(userAuth, updateScore);

export default userRouter;
