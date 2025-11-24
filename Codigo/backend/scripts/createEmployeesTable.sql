-- Criação da tabela de funcionários simplificada
CREATE TABLE IF NOT EXISTS employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    role VARCHAR(100) NOT NULL,
    department VARCHAR(100) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Ativo' CHECK (status IN ('Ativo', 'Inativo')),
    hire_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_employees_email ON employees(email);
CREATE INDEX IF NOT EXISTS idx_employees_status ON employees(status);
CREATE INDEX IF NOT EXISTS idx_employees_department ON employees(department);
CREATE INDEX IF NOT EXISTS idx_employees_role ON employees(role);

-- Comentários nas colunas
COMMENT ON TABLE employees IS 'Tabela de funcionários da empresa';
COMMENT ON COLUMN employees.id IS 'Identificador único do funcionário';
COMMENT ON COLUMN employees.name IS 'Nome completo do funcionário';
COMMENT ON COLUMN employees.email IS 'Email corporativo do funcionário';
COMMENT ON COLUMN employees.role IS 'Cargo/função do funcionário';
COMMENT ON COLUMN employees.department IS 'Departamento onde trabalha';
COMMENT ON COLUMN employees.status IS 'Status atual do funcionário (Ativo/Inativo)';
COMMENT ON COLUMN employees.hire_date IS 'Data de admissão';
COMMENT ON COLUMN employees.created_at IS 'Data de criação do registro';
COMMENT ON COLUMN employees.updated_at IS 'Data da última atualização';

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_employees_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_employees_updated_at
    BEFORE UPDATE ON employees
    FOR EACH ROW
    EXECUTE FUNCTION update_employees_updated_at();

-- Inserir dados de exemplo
INSERT INTO employees (name, email, role, department, status, hire_date) VALUES
('Ana Silva', 'ana.silva@verdegestao.com', 'Contadora', 'Contabilidade', 'Ativo', '2023-01-15'),
('Carlos Santos', 'carlos.santos@verdegestao.com', 'Analista Fiscal', 'Fiscal', 'Ativo', '2023-03-20'),
('Maria Oliveira', 'maria.oliveira@verdegestao.com', 'Auxiliar Contábil', 'Contabilidade', 'Inativo', '2022-11-10'),
('João Costa', 'joao.costa@verdegestao.com', 'Estagiário', 'Trabalhista', 'Ativo', '2024-01-08'),
('Patricia Lima', 'patricia.lima@verdegestao.com', 'Gerente', 'Administrativo', 'Ativo', '2022-05-15')
ON CONFLICT (email) DO NOTHING;