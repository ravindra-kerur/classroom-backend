import express, { Request, Response } from "express";
import { toNodeHandler } from "better-auth/node";
import cors from "cors";
import subjectsRouter from "./routes/subjects";
import { auth } from "./lib/auth";

const app = express();
const PORT = 8000;

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  }),
);

app.all("/api/auth/*splat", toNodeHandler(auth));

// Middleware
app.use(express.json());

app.use("/api/subjects", subjectsRouter);

// Routes
app.get("/", (req: Request, res: Response) => {
  res.json({ message: "Express server is running 🚀" });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server started at http://localhost:${PORT}`);
});
