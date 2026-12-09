import express from "express";
import cors from "cors";
import "dotenv/config";
import { connectDB } from "./config/db.js";
import cookieParser from "cookie-parser";

const app = express();
const PORT = process.env.PORT || 3000;

const allowedOrigins = ["http://localhost:5504"];

// Middlewares
app.use(cors({ credentials: true, origin: allowedOrigins }));
app.use(express.json());
app.use(cookieParser());


// routes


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
