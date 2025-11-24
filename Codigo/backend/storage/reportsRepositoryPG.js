import pool from '../config/database.js';

export const reportsRepositoryPG = {
  async getServiceExecutions(filters = {}) {
    try {
      let query = `
        SELECT 
          se.id,
          se.status,
          se.value,
          se.execution_date,
          se.start_date,
          se.end_date,
          se.notes,
          se.created_at,
          se.updated_at,
          c.nome as client_name,
          c.empresa as client_company,
          c.email as client_email,
          c.telefone as client_phone,
          e.name as employee_name,
          e.role as employee_role,
          s.nome as service_name,
          s.categoria as service_category,
          s.descricao as service_description
        FROM service_executions se
        LEFT JOIN clients c ON se.client_id = c.id
        LEFT JOIN employees e ON se.employee_id::uuid = e.id
        LEFT JOIN services s ON se.service_id::uuid = s.id
        WHERE 1=1
      `;
      
      const queryParams = [];
      let paramIndex = 1;

      // Filtros
      if (filters.client) {
        query += ` AND (LOWER(c.nome) LIKE LOWER($${paramIndex}) OR LOWER(c.empresa) LIKE LOWER($${paramIndex}))`;
        queryParams.push(`%${filters.client}%`);
        paramIndex++;
      }

      if (filters.service) {
        query += ` AND LOWER(s.nome) LIKE LOWER($${paramIndex})`;
        queryParams.push(`%${filters.service}%`);
        paramIndex++;
      }

      if (filters.status && filters.status !== 'todos') {
        query += ` AND se.status = $${paramIndex}`;
        queryParams.push(filters.status);
        paramIndex++;
      }

      if (filters.employee) {
        query += ` AND LOWER(e.name) LIKE LOWER($${paramIndex})`;
        queryParams.push(`%${filters.employee}%`);
        paramIndex++;
      }

      if (filters.dateFrom) {
        query += ` AND se.execution_date >= $${paramIndex}`;
        queryParams.push(filters.dateFrom);
        paramIndex++;
      }

      if (filters.dateTo) {
        query += ` AND se.execution_date <= $${paramIndex}`;
        queryParams.push(filters.dateTo);
        paramIndex++;
      }

      query += ` ORDER BY se.execution_date DESC, se.created_at DESC`;

      const result = await pool.query(query, queryParams);
      return result.rows;
    } catch (error) {
      console.error('Erro ao buscar execuções de serviços:', error);
      throw error;
    }
  },

  async getServiceExecutionsSummary(filters = {}) {
    try {
      let query = `
        SELECT 
          COUNT(*) as total_services,
          COUNT(CASE WHEN se.status = 'Concluído' THEN 1 END) as concluded_services,
          COUNT(CASE WHEN se.status = 'Em Andamento' THEN 1 END) as in_progress_services,
          COUNT(CASE WHEN se.status = 'Pendente' THEN 1 END) as pending_services,
          COALESCE(SUM(se.value), 0) as total_value,
          COALESCE(SUM(CASE WHEN se.status = 'Concluído' THEN se.value ELSE 0 END), 0) as concluded_value
        FROM service_executions se
        LEFT JOIN clients c ON se.client_id = c.id
        LEFT JOIN employees e ON se.employee_id::uuid = e.id
        LEFT JOIN services s ON se.service_id::uuid = s.id
        WHERE 1=1
      `;
      
      const queryParams = [];
      let paramIndex = 1;

      // Aplicar os mesmos filtros
      if (filters.client) {
        query += ` AND (LOWER(c.nome) LIKE LOWER($${paramIndex}) OR LOWER(c.empresa) LIKE LOWER($${paramIndex}))`;
        queryParams.push(`%${filters.client}%`);
        paramIndex++;
      }

      if (filters.service) {
        query += ` AND LOWER(s.nome) LIKE LOWER($${paramIndex})`;
        queryParams.push(`%${filters.service}%`);
        paramIndex++;
      }

      if (filters.status && filters.status !== 'todos') {
        query += ` AND se.status = $${paramIndex}`;
        queryParams.push(filters.status);
        paramIndex++;
      }

      if (filters.employee) {
        query += ` AND LOWER(e.name) LIKE LOWER($${paramIndex})`;
        queryParams.push(`%${filters.employee}%`);
        paramIndex++;
      }

      if (filters.dateFrom) {
        query += ` AND se.execution_date >= $${paramIndex}`;
        queryParams.push(filters.dateFrom);
        paramIndex++;
      }

      if (filters.dateTo) {
        query += ` AND se.execution_date <= $${paramIndex}`;
        queryParams.push(filters.dateTo);
        paramIndex++;
      }

      const result = await pool.query(query, queryParams);
      return result.rows[0];
    } catch (error) {
      console.error('Erro ao buscar resumo de execuções:', error);
      throw error;
    }
  },

  async getServiceExecutionsByPeriod(period = 'month') {
    try {
      let dateFilter = '';
      switch (period) {
        case 'week':
          dateFilter = "AND se.execution_date >= CURRENT_DATE - INTERVAL '7 days'";
          break;
        case 'month':
          dateFilter = "AND se.execution_date >= CURRENT_DATE - INTERVAL '30 days'";
          break;
        case 'year':
          dateFilter = "AND se.execution_date >= CURRENT_DATE - INTERVAL '365 days'";
          break;
        default:
          dateFilter = "AND se.execution_date >= CURRENT_DATE - INTERVAL '30 days'";
      }

      const query = `
        SELECT 
          DATE(se.execution_date) as date,
          COUNT(*) as services_count,
          SUM(se.value) as total_value,
          COUNT(CASE WHEN se.status = 'Concluído' THEN 1 END) as concluded_count
        FROM service_executions se
        ${dateFilter}
        GROUP BY DATE(se.execution_date)
        ORDER BY date DESC
      `;

      const result = await pool.query(query);
      return result.rows;
    } catch (error) {
      console.error('Erro ao buscar execuções por período:', error);
      throw error;
    }
  },

  async getTopServices(limit = 10) {
    try {
      const query = `
        SELECT 
          s.nome as service_name,
          s.categoria as service_category,
          COUNT(se.id) as execution_count,
          SUM(se.value) as total_revenue
        FROM service_executions se
        LEFT JOIN services s ON se.service_id = s.id
        GROUP BY s.id, s.nome, s.categoria
        ORDER BY execution_count DESC, total_revenue DESC
        LIMIT $1
      `;

      const result = await pool.query(query, [limit]);
      return result.rows;
    } catch (error) {
      console.error('Erro ao buscar serviços mais executados:', error);
      throw error;
    }
  },

  async getTopEmployees(limit = 10) {
    try {
      const query = `
        SELECT 
          e.name as employee_name,
          e.role as employee_role,
          COUNT(se.id) as services_count,
          SUM(se.value) as total_revenue
        FROM service_executions se
        LEFT JOIN employees e ON se.employee_id = e.id
        GROUP BY e.id, e.name, e.role
        ORDER BY services_count DESC, total_revenue DESC
        LIMIT $1
      `;

      const result = await pool.query(query, [limit]);
      return result.rows;
    } catch (error) {
      console.error('Erro ao buscar funcionários com mais serviços:', error);
      throw error;
    }
  }
};
