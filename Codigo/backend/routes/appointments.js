import express from "express";
import { appointmentsController } from "../controllers/appointmentsController.js";

export const appointmentsRouter = express.Router();

// GET - Listar agendamentos com filtros (status, clientId, startDate, endDate)
appointmentsRouter.get("/", appointmentsController.list);

// GET - Obter agendamentos de uma data específica
appointmentsRouter.get("/date/:data", appointmentsController.getAppointmentsByDate);

// GET - Obter agendamentos de um cliente
appointmentsRouter.get("/client/:clientId", appointmentsController.getClientAppointments);

// GET - Buscar agendamento por ID
appointmentsRouter.get("/:id", appointmentsController.getById);

// POST - Criar novo agendamento
appointmentsRouter.post("/", appointmentsController.create);

// PUT - Atualizar agendamento
appointmentsRouter.put("/:id", appointmentsController.update);

// PATCH - Atualizar status do agendamento
appointmentsRouter.patch("/:id/status", appointmentsController.updateStatus);

// DELETE - Remover agendamento
appointmentsRouter.delete("/:id", appointmentsController.remove);
