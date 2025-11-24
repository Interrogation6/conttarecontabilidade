import { query } from "../config/database.js";
import crypto from 'crypto';

export const appointmentsRepository = {
  // Listar todos os agendamentos com filtros opcionais
  async list(filters = {}) {
    let sql = `
      SELECT 
        a.id,
        a.cliente_id as "clientId",
        a.titulo as "title",
        a.descricao as "description",
        a.data_agendamento as date,
        a.duracao_minutos as duration,
        a.status,
        a.created_at as "createdAt",
        a.updated_at as "updatedAt"
      FROM agendamentos a
      WHERE 1=1
    `;

    const params = [];

    // Filtro por status
    if (filters.status) {
      sql += ` AND a.status = $${params.length + 1}`;
      params.push(filters.status);
    }

    // Filtro por cliente
    if (filters.clientId) {
      sql += ` AND a.cliente_id = $${params.length + 1}`;
      params.push(filters.clientId);
    }

    // Filtro por data inicial
    if (filters.startDate) {
      sql += ` AND DATE(a.data_agendamento) >= $${params.length + 1}`;
      params.push(filters.startDate);
    }

    // Filtro por data final
    if (filters.endDate) {
      sql += ` AND DATE(a.data_agendamento) <= $${params.length + 1}`;
      params.push(filters.endDate);
    }

    sql += ` ORDER BY a.data_agendamento DESC`;

    const result = await query(sql, params);
    return result.rows;
  },

  // Buscar agendamento por ID
  async getById(id) {
    const sql = `
      SELECT 
        a.id,
        a.cliente_id as "clientId",
        a.titulo as "title",
        a.descricao as "description",
        a.data_agendamento as date,
        a.duracao_minutos as duration,
        a.status,
        a.created_at as "createdAt",
        a.updated_at as "updatedAt"
      FROM agendamentos a
      WHERE a.id = $1
    `;

    const result = await query(sql, [id]);
    return result.rows[0] || null;
  },

  // Criar novo agendamento
  async create(appointmentData) {
    const {
      clientId,
      titulo,
      descricao,
      data_agendamento,
      duracao_minutos,
      status = "pendente",
    } = appointmentData;

    // Garantir que o id seja gerado se a coluna não tiver DEFAULT no banco
    const id = appointmentData.id || (crypto && crypto.randomUUID ? crypto.randomUUID() : null);

    // Se geramos um id, inserimos explicitamente na tabela para evitar erro de NOT NULL
    const sql = id ? `
      INSERT INTO agendamentos (
        id,
        cliente_id,
        titulo,
        descricao,
        data_agendamento,
        duracao_minutos,
        status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    ` : `
      INSERT INTO agendamentos (
        cliente_id,
        titulo,
        descricao,
        data_agendamento,
        duracao_minutos,
        status
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const params = id ? [
      id,
      clientId,
      titulo,
      descricao,
      data_agendamento,
      duracao_minutos || 60,
      status,
    ] : [
      clientId,
      titulo,
      descricao,
      data_agendamento,
      duracao_minutos || 60,
      status,
    ];

    const result = await query(sql, params);
    const created = result.rows[0];

    // Retornar com mapeamento de nomes
    return this.getById(created.id);
  },

  // Atualizar agendamento
  async update(id, updateData) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    const allowedFields = {
      clientId: "cliente_id",
      titulo: "titulo",
      descricao: "descricao",
      data_agendamento: "data_agendamento",
      duracao_minutos: "duracao_minutos",
      status: "status",
    };

    Object.entries(updateData).forEach(([key, value]) => {
      if (allowedFields[key] !== undefined) {
        fields.push(`${allowedFields[key]} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    });

    if (fields.length === 0) {
      return this.getById(id);
    }

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const sql = `
      UPDATE agendamentos
      SET ${fields.join(", ")}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await query(sql, values);

    if (result.rows.length === 0) {
      return null;
    }

    return this.getById(id);
  },

  // Remover agendamento
  async remove(id) {
    const sql = `DELETE FROM agendamentos WHERE id = $1 RETURNING id`;
    const result = await query(sql, [id]);
    return result.rows.length > 0;
  },

  // Verificar se existe agendamento na mesma data (simples verificação)
  async checkDateAvailability(data_agendamento) {
    const sql = `
      SELECT COUNT(*) as count
      FROM agendamentos
      WHERE data_agendamento = $1
      AND status != 'cancelado'
    `;

    const result = await query(sql, [data_agendamento]);
    return result.rows[0].count;
  },

  // Obter agendamentos de um cliente
  async getClientAppointments(clientId) {
    const sql = `
      SELECT 
        a.id,
        a.cliente_id as "clientId",
        a.titulo as "title",
        a.descricao as "description",
        a.data_agendamento as date,
        a.duracao_minutos as duration,
        a.status,
        a.created_at as "createdAt",
        a.updated_at as "updatedAt"
      FROM agendamentos a
      WHERE a.cliente_id = $1
      ORDER BY a.data_agendamento DESC
    `;

    const result = await query(sql, [clientId]);
    return result.rows;
  },
};
