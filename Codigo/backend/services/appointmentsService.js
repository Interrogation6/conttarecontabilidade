import { appointmentsRepository } from "../storage/appointmentsRepository.js";
import { clientsRepositoryPG } from "../storage/clientsRepositoryPG.js";

export const appointmentsService = {
  // Listar agendamentos com filtros
  async list(filters = {}) {
    return appointmentsRepository.list(filters);
  },

  // Buscar agendamento por ID
  async getById(id) {
    const appointment = await appointmentsRepository.getById(id);
    if (!appointment) {
      throw new Error("Agendamento não encontrado");
    }
    return appointment;
  },

  // Criar novo agendamento
  async create(appointmentData) {
    // Validações
    const { clientId, titulo, descricao, data_agendamento, duracao_minutos } = appointmentData;

    if (!clientId || !titulo || !data_agendamento) {
      throw new Error("Cliente, título e data são obrigatórios");
    }

    // Validar se o cliente existe e está ativo
    const client = await clientsRepositoryPG.getById(clientId);
    if (!client) {
      throw new Error("Cliente não encontrado");
    }

    if (client.status !== "ativo") {
      throw new Error("O cliente não está ativo no sistema");
    }

    // Validar data (não pode ser no passado)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const appointmentDateObj = new Date(data_agendamento);
    
    if (appointmentDateObj < today) {
      throw new Error("A data do agendamento não pode ser no passado");
    }

    return appointmentsRepository.create({
      clientId,
      titulo,
      descricao,
      data_agendamento,
      duracao_minutos,
    });
  },

  // Atualizar agendamento
  async update(id, updateData) {
    const appointment = await appointmentsRepository.getById(id);
    if (!appointment) {
      throw new Error("Agendamento não encontrado");
    }

    // Se estiver atualizando o cliente, verificar se está ativo
    if (updateData.clientId && updateData.clientId !== appointment.clientId) {
      const client = await clientsRepositoryPG.getById(updateData.clientId);
      if (!client) {
        throw new Error("Cliente não encontrado");
      }
      if (client.status !== "ativo") {
        throw new Error("O cliente não está ativo no sistema");
      }
    }

    // Se estiver alterando data, validar
    if (updateData.data_agendamento) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const newDate = new Date(updateData.data_agendamento);

      if (newDate < today) {
        throw new Error("A data do agendamento não pode ser no passado");
      }
    }

    return appointmentsRepository.update(id, updateData);
  },

  // Remover agendamento
  async remove(id) {
    const appointment = await appointmentsRepository.getById(id);
    if (!appointment) {
      throw new Error("Agendamento não encontrado");
    }

    const removed = await appointmentsRepository.remove(id);
    if (!removed) {
      throw new Error("Erro ao remover agendamento");
    }

    return true;
  },

  // Obter agendamentos de um cliente
  async getClientAppointments(clientId) {
    const client = await clientsRepositoryPG.getById(clientId);
    if (!client) {
      throw new Error("Cliente não encontrado");
    }

    return appointmentsRepository.getClientAppointments(clientId);
  },

  // Mudar status do agendamento
  async updateStatus(id, status) {
    const validStatuses = ["pendente", "concluido", "cancelado"];
    if (!validStatuses.includes(status)) {
      throw new Error("Status inválido");
    }

    const appointment = await appointmentsRepository.getById(id);
    if (!appointment) {
      throw new Error("Agendamento não encontrado");
    }

    return appointmentsRepository.update(id, { status });
  },

  // Obter agendamentos de uma data
  async getAppointmentsByDate(data_agendamento) {
    return appointmentsRepository.list({
      startDate: data_agendamento,
      endDate: data_agendamento,
    });
  },
};
