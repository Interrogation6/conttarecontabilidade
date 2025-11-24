import "dotenv/config";
import express from "express";
import cors from "cors";
import { clientsRouter } from "./routes/clients.js";
import { employeesRouter } from "./routes/employees.js";
import { authRouter } from "./routes/auth.js";
import { servicesRouter } from "./routes/services.js";
import { dashboardRouter } from "./routes/dashboard.js";
import reportsRouter from "./routes/reports.js";
import { appointmentsRouter } from "./routes/appointments.js";
import { verifyToken, authorizeRole } from "./middleware/authMiddleware.js";
import { newsRouter } from "./routes/news.js";
// emailjs (browser lib) was imported here but not used on the server.
// Email sending is performed in Middleware/emailSender.js via direct fetch to EmailJS API.

const app = express();

app.use(cors());
app.use(express.json());

// Rota pública de autenticação
app.use("/api/auth", authRouter);

// Rotas protegidas (exemplos de uso do middleware)
app.use("/api/clients", verifyToken, authorizeRole("administrador", "funcionario"), clientsRouter);
app.use("/api/employees", verifyToken, authorizeRole("administrador"), employeesRouter);
app.use("/api/services", verifyToken, authorizeRole("administrador", "funcionario", "cliente"), servicesRouter);
app.use("/api/appointments", verifyToken, authorizeRole("administrador", "funcionario"), appointmentsRouter);
app.use("/api/dashboard", verifyToken, authorizeRole("administrador", "funcionario"), dashboardRouter);
app.use("/api/reports", verifyToken, authorizeRole("administrador", "funcionario"), reportsRouter);
app.use("/api/news", verifyToken, authorizeRole("administrador", "funcionario"), newsRouter);

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

const PORT = Number(process.env.PORT) || 5176;
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});


