import { appointmentsService } from "../services/appointmentsService.js";

export const appointmentsController = {
  // Listar agendamentos com filtros
  async list(req, res) {
    try {
      const filters = {};

      if (req.query.status) filters.status = req.query.status;
      if (req.query.clientId) filters.clientId = req.query.clientId;
      if (req.query.startDate) filters.startDate = req.query.startDate;
      if (req.query.endDate) filters.endDate = req.query.endDate;

      const appointments = await appointmentsService.list(filters);
      res.json(appointments);
    } catch (error) {
      res.status(500).json({ message: error?.message || "Erro ao listar agendamentos" });
    }
  },

  // Buscar agendamento por ID
  async getById(req, res) {
    try {
      const appointment = await appointmentsService.getById(req.params.id);
      res.json(appointment);
    } catch (error) {
      res.status(404).json({ message: error?.message || "Agendamento não encontrado" });
    }
  },

  // Criar novo agendamento
  async create(req, res) {
    try {
      const {
        clientId,
        titulo,
        descricao,
        data_agendamento,
        duracao_minutos,
      } = req.body;

      if (!clientId || !titulo || !data_agendamento) {
        return res.status(400).json({
          message: "Cliente, título e data são obrigatórios",
        });
      }

      const appointment = await appointmentsService.create({
        clientId,
        titulo,
        descricao: descricao || "",
        data_agendamento,
        duracao_minutos: duracao_minutos || 60,
      });

      res.status(201).json(appointment);
    } catch (error) {
      res.status(400).json({ message: error?.message || "Erro ao criar agendamento" });
    }
  },

  // Atualizar agendamento
  async update(req, res) {
    try {
      const appointment = await appointmentsService.update(req.params.id, req.body);
      res.json(appointment);
    } catch (error) {
      const statusCode = error?.message?.includes("não encontrado") ? 404 : 400;
      res.status(statusCode).json({ message: error?.message || "Erro ao atualizar agendamento" });
    }
  },

  // Remover agendamento
  async remove(req, res) {
    try {
      await appointmentsService.remove(req.params.id);
      res.status(204).send();
    } catch (error) {
      const statusCode = error?.message?.includes("não encontrado") ? 404 : 500;
      res.status(statusCode).json({ message: error?.message || "Erro ao remover agendamento" });
    }
  },

  // Atualizar status do agendamento
  async updateStatus(req, res) {
    try {
      const { status } = req.body;

      if (!status) {
        return res.status(400).json({ message: "Status é obrigatório" });
      }

      const appointment = await appointmentsService.updateStatus(req.params.id, status);
      res.json({
        message: `Agendamento marcado como ${status}`,
        appointment,
      });
    } catch (error) {
      const statusCode = error?.message?.includes("não encontrado") ? 404 : 400;
      res.status(statusCode).json({ message: error?.message || "Erro ao atualizar status" });
    }
  },

  // Obter agendamentos de um cliente
  async getClientAppointments(req, res) {
    try {
      const { clientId } = req.params;

      if (!clientId) {
        return res.status(400).json({ message: "ID do cliente é obrigatório" });
      }

      const appointments = await appointmentsService.getClientAppointments(clientId);
      res.json(appointments);
    } catch (error) {
      const statusCode = error?.message?.includes("não encontrado") ? 404 : 500;
      res.status(statusCode).json({ message: error?.message || "Erro ao buscar agendamentos do cliente" });
    }
  },

  // Obter agendamentos de uma data específica
  async getAppointmentsByDate(req, res) {
    try {
      const { data } = req.params;

      if (!data) {
        return res.status(400).json({ message: "Data é obrigatória" });
      }

      const appointments = await appointmentsService.getAppointmentsByDate(data);
      res.json(appointments);
    } catch (error) {
      res.status(500).json({ message: error?.message || "Erro ao buscar agendamentos" });
    }
  },
};
