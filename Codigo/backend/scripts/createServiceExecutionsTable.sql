-- Criação da tabela de execuções de serviços (serviços prestados)
CREATE TABLE IF NOT EXISTS service_executions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    service_id UUID NOT NULL,
    employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'Pendente' CHECK (status IN ('Pendente', 'Em Andamento', 'Concluído', 'Cancelado')),
    value DECIMAL(10,2) NOT NULL,
    execution_date DATE NOT NULL DEFAULT CURRENT_DATE,
    start_date DATE,
    end_date DATE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_service_executions_client_id ON service_executions(client_id);
CREATE INDEX IF NOT EXISTS idx_service_executions_employee_id ON service_executions(employee_id);
CREATE INDEX IF NOT EXISTS idx_service_executions_status ON service_executions(status);
CREATE INDEX IF NOT EXISTS idx_service_executions_execution_date ON service_executions(execution_date);
CREATE INDEX IF NOT EXISTS idx_service_executions_start_date ON service_executions(start_date);
CREATE INDEX IF NOT EXISTS idx_service_executions_end_date ON service_executions(end_date);

-- Comentários nas colunas
COMMENT ON TABLE service_executions IS 'Tabela de execuções de serviços prestados aos clientes';
COMMENT ON COLUMN service_executions.id IS 'Identificador único da execução do serviço';
COMMENT ON COLUMN service_executions.client_id IS 'ID do cliente que recebeu o serviço';
COMMENT ON COLUMN service_executions.service_id IS 'ID do serviço prestado (referência ao catálogo de serviços)';
COMMENT ON COLUMN service_executions.employee_id IS 'ID do funcionário responsável pelo serviço';
COMMENT ON COLUMN service_executions.status IS 'Status da execução: Pendente, Em Andamento, Concluído, Cancelado';
COMMENT ON COLUMN service_executions.value IS 'Valor cobrado pelo serviço';
COMMENT ON COLUMN service_executions.execution_date IS 'Data em que o serviço foi executado/prestado';
COMMENT ON COLUMN service_executions.start_date IS 'Data de início do serviço';
COMMENT ON COLUMN service_executions.end_date IS 'Data de conclusão do serviço';
COMMENT ON COLUMN service_executions.notes IS 'Observações sobre a execução do serviço';
COMMENT ON COLUMN service_executions.created_at IS 'Data de criação do registro';
COMMENT ON COLUMN service_executions.updated_at IS 'Data da última atualização';

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_service_executions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_service_executions_updated_at
    BEFORE UPDATE ON service_executions
    FOR EACH ROW
    EXECUTE FUNCTION update_service_executions_updated_at();

-- Inserir dados de exemplo
INSERT INTO service_executions (client_id, service_id, employee_id, status, value, execution_date, start_date, end_date, notes) VALUES
-- Assumindo que existem clientes e funcionários com IDs específicos
((SELECT id FROM clients LIMIT 1), '1', (SELECT id FROM employees WHERE name = 'Ana Silva' LIMIT 1), 'Concluído', 800.00, '2024-01-15', '2024-01-10', '2024-01-15', 'Serviço de contabilidade completa realizado com sucesso'),
((SELECT id FROM clients LIMIT 1 OFFSET 1), '2', (SELECT id FROM employees WHERE name = 'Carlos Santos' LIMIT 1), 'Concluído', 150.00, '2024-01-20', '2024-01-18', '2024-01-20', 'Declaração de IR entregue no prazo'),
((SELECT id FROM clients LIMIT 1 OFFSET 2), '3', (SELECT id FROM employees WHERE name = 'Ana Silva' LIMIT 1), 'Em Andamento', 400.00, '2024-01-25', '2024-01-22', NULL, 'Consultoria trabalhista em andamento'),
((SELECT id FROM clients LIMIT 1 OFFSET 3), '1', (SELECT id FROM employees WHERE name = 'Maria Oliveira' LIMIT 1), 'Pendente', 800.00, '2024-02-01', NULL, NULL, 'Aguardando início do serviço')
ON CONFLICT DO NOTHING;
