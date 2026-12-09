import express from "express";
import "dotenv/config";
import cors from "cors";
import cookieParser from "cookie-parser";
import { connectDB } from "./config/db.js";
import authRouter from "./routes/authRouter.js";

const app = express();
const PORT = process.env.PORT || 3000;

const allowedOrigins = ["http://127.0.0.1:5504"];

// Middlewares
app.use(cors({ credentials: true, origin: allowedOrigins }));
app.use(express.json());
app.use(cookieParser());

// routes
app.use("/api/auth", authRouter);

app.get("/", (req, res) => {
  res.send(`Server is running on: http://localhost:${PORT}`);
});

// app.get("/getuserscores", (req, res) => {
//   const data = readUsers();
//   const users = data.users;
//   res.send(users);
// });

// app.post("/updateuserscore", (req, res) => {
//   const data = readUsers();
//   const { Id, newScore } = req.body;
//   const user = data.users.find((user) => user.id == Id);
//   user.score = newScore;
//   writeUsers(data);
//   res.json({ message: "Score saved succesifully" });
// });

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running at https://localhost:${PORT}`);
  });
});
