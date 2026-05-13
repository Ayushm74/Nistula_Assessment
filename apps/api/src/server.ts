import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { propertiesRouter } from "./routes/properties.js";
import { bookingsRouter } from "./routes/bookings.js";
import { authRouter } from "./routes/auth.js";
import { messagesRouter } from "./routes/messages.js";
import { adminRouter } from "./routes/admin.js";

const app = express();
const httpServer = createServer(app);
const allowedOrigins = [
  process.env.FRONTEND_URL || "http://localhost:3000",
  "http://localhost:3000",
  "http://localhost:3001",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:3001"
];
const corsOptions = {
  origin(origin: string | undefined, callback: (error: Error | null, allow?: boolean) => void) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS blocked origin: ${origin}`));
  }
};
const io = new Server(httpServer, { cors: corsOptions });

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));
app.use(rateLimit({ windowMs: 60_000, limit: 120 }));

app.get("/health", (_req, res) => res.json({ ok: true, service: "nistula-api" }));
app.use("/api/properties", propertiesRouter);
app.use("/api/bookings", bookingsRouter);
app.use("/api/auth", authRouter);
app.use("/api", messagesRouter);
app.use("/", messagesRouter);
app.use("/api/admin", adminRouter);

io.on("connection", (socket) => {
  socket.emit("ai:update", { message: "Connected to Nistula AI monitor", timestamp: new Date().toISOString() });
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(500).json({ error: "Internal server error", detail: process.env.NODE_ENV === "production" ? undefined : err.message });
});

const port = Number(process.env.PORT || 4000);
httpServer.listen(port, () => {
  console.log(`Nistula API listening on http://localhost:${port}`);
});
