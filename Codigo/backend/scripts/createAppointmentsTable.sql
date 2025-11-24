-- Criação da tabela de agendamentos
CREATE TABLE IF NOT EXISTS appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
    appointment_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    duration INTEGER NOT NULL DEFAULT 60, -- duração em minutos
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

-- Índice para evitar conflitos de horário
CREATE INDEX IF NOT EXISTS idx_appointments_time_slot ON appointments(employee_id, appointment_date, start_time, end_time);

-- Comentários nas colunas
COMMENT ON TABLE appointments IS 'Tabela de agendamentos de atendimento com clientes';
COMMENT ON COLUMN appointments.id IS 'Identificador único do agendamento';
COMMENT ON COLUMN appointments.client_id IS 'ID do cliente (referência)';
COMMENT ON COLUMN appointments.employee_id IS 'ID do funcionário responsável (referência)';
COMMENT ON COLUMN appointments.service_id IS 'ID do serviço (referência)';
COMMENT ON COLUMN appointments.appointment_date IS 'Data do agendamento';
COMMENT ON COLUMN appointments.start_time IS 'Horário de início';
COMMENT ON COLUMN appointments.end_time IS 'Horário de término';
COMMENT ON COLUMN appointments.duration IS 'Duração em minutos';
COMMENT ON COLUMN appointments.status IS 'Status: pendente, concluido, cancelado';
COMMENT ON COLUMN appointments.notes IS 'Notas adicionais sobre o agendamento';
COMMENT ON COLUMN appointments.observations IS 'Observações gerais';
COMMENT ON COLUMN appointments.created_at IS 'Data de criação do registro';
COMMENT ON COLUMN appointments.updated_at IS 'Data da última atualização';
