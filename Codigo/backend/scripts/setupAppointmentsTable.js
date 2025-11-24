import pool from "../config/database.js";

async function setupAppointmentsTable() {
  try {
    console.log("Criando tabela de agendamentos...");

    const sql = `
      -- Criação da tabela de agendamentos
      CREATE TABLE IF NOT EXISTS appointments (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
          employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
          service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
          appointment_date DATE NOT NULL,
          start_time TIME NOT NULL,
          end_time TIME NOT NULL,
          duration INTEGER NOT NULL DEFAULT 60,
          status VARCHAR(20) NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'concluido', 'cancelado')),
          notes TEXT,
          observations TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Índices para melhor performance
      CREATE INDEX IF NOT EXISTS idx_appointments_client_id ON appointments(client_id);
      CREATE INDEX IF NOT EXISTS idx_appointments_employee_id ON appointments(employee_id);
      CREATE INDEX IF NOT EXISTS idx_appointments_service_id ON appointments(service_id);
      CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);
      CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);
      CREATE INDEX IF NOT EXISTS idx_appointments_employee_date ON appointments(employee_id, appointment_date);
      CREATE INDEX IF NOT EXISTS idx_appointments_time_slot ON appointments(employee_id, appointment_date, start_time, end_time);
    `;

    const statements = sql.split(";").filter(s => s.trim());
    
    for (const statement of statements) {
      if (statement.trim()) {
        await pool.query(statement);
      }
    }

    console.log("✓ Tabela de agendamentos criada com sucesso!");
  } catch (error) {
    console.error("✗ Erro ao criar tabela de agendamentos:", error);
    throw error;
  } finally {
    await pool.end();
  }
}

setupAppointmentsTable();
