-- Criação da tabela de clientes
CREATE TABLE IF NOT EXISTS clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    telefone VARCHAR(20) NOT NULL,
    empresa VARCHAR(255),
    cpf VARCHAR(14),
    cnpj VARCHAR(18),
    tipo VARCHAR(10) NOT NULL CHECK (tipo IN ('fisica', 'juridica')),
    status VARCHAR(10) NOT NULL DEFAULT 'ativo' CHECK (status IN ('ativo', 'inativo', 'pendente')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_clients_email ON clients(email);
CREATE INDEX IF NOT EXISTS idx_clients_tipo ON clients(tipo);
CREATE INDEX IF NOT EXISTS idx_clients_status ON clients(status);

-- Comentários nas colunas
COMMENT ON TABLE clients IS 'Tabela de clientes da empresa';
COMMENT ON COLUMN clients.id IS 'Identificador único do cliente';
COMMENT ON COLUMN clients.nome IS 'Nome do cliente';
COMMENT ON COLUMN clients.email IS 'Email único do cliente';
COMMENT ON COLUMN clients.telefone IS 'Telefone de contato';
COMMENT ON COLUMN clients.empresa IS 'Nome da empresa (opcional)';
COMMENT ON COLUMN clients.cpf IS 'CPF (pessoa física)';
COMMENT ON COLUMN clients.cnpj IS 'CNPJ (pessoa jurídica)';
COMMENT ON COLUMN clients.tipo IS 'Tipo: fisica ou juridica';
COMMENT ON COLUMN clients.status IS 'Status: ativo, inativo ou pendente';
COMMENT ON COLUMN clients.created_at IS 'Data de criação do registro';
COMMENT ON COLUMN clients.updated_at IS 'Data da última atualização';
