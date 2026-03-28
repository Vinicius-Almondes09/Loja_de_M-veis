// src/server.ts
import "dotenv/config";
import express from "express";
import cors from "cors";
import routes from "./routes";

const app  = express();
const PORT = process.env.PORT ?? 3333;

// ── Middlewares globais ───────────────────────────────────────────
app.use(cors({
  origin:      process.env.FRONTEND_URL ?? "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());

// ── Rotas ─────────────────────────────────────────────────────────
app.use("/api", routes);

// ── Health check ──────────────────────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ── Inicia servidor ───────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`📦 API disponível em http://localhost:${PORT}/api`);
  console.log(`🔍 Health check: http://localhost:${PORT}/health\n`);
});

export default app;