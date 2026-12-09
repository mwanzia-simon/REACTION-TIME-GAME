import express from "express";
import "dotenv/config";
import cors from "cors";
import cookieParser from "cookie-parser";
import { connectDB } from "./config/db.js";
import authRouter from "./routes/authRouter.js";
import userRouter from "./routes/userRouter.js";

const app = express();
const PORT = process.env.PORT || 3000;

const allowedOrigins = ["http://127.0.0.1:5504"];

// Middlewares
app.use(cors({ credentials: true, origin: allowedOrigins }));
app.use(express.json());
app.use(cookieParser());

// routes
app.use("/api/auth", authRouter);
app.use("/api/user",userRouter)

app.get("/", (req, res) => {
  res.send(`Server is running on: http://localhost:${PORT}`);
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running at https://localhost:${PORT}`);
  });
});
