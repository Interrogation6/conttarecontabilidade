-- Tabela de credenciais
CREATE TABLE IF NOT EXISTS Credencial (
    id SERIAL PRIMARY KEY,
    tipoLogin VARCHAR(20) NOT NULL,
    loginUsuario VARCHAR(100) UNIQUE NOT NULL,
    senha VARCHAR(255) NOT NULL
);

-- Tabela de clientes
CREATE TABLE IF NOT EXISTS Cliente (
    id SERIAL PRIMARY KEY,
    id_credencial INT UNIQUE NOT NULL,
    nome VARCHAR(150) NOT NULL,
    dataAniversario DATE,
    tipoPF BOOLEAN,
    cpf VARCHAR(14) UNIQUE,
    cnpj VARCHAR(18) UNIQUE,
    email VARCHAR(100) UNIQUE,
    endereco TEXT,
    telefone VARCHAR(20),
    CONSTRAINT fk_cliente_credencial FOREIGN KEY (id_credencial) REFERENCES Credencial(id) ON DELETE CASCADE
);

-- Tabela de funcionários
CREATE TABLE IF NOT EXISTS Funcionario (
    id SERIAL PRIMARY KEY,
    id_credencial INT UNIQUE NOT NULL,
    setor VARCHAR(100),
    nome VARCHAR(150) NOT NULL,
    cpf VARCHAR(14) UNIQUE,
    email VARCHAR(100) UNIQUE,
    telefone VARCHAR(20),
    CONSTRAINT fk_funcionario_credencial FOREIGN KEY (id_credencial) REFERENCES Credencial(id) ON DELETE CASCADE
);

-- Tabela de administradores
CREATE TABLE IF NOT EXISTS Administrador (
    id SERIAL PRIMARY KEY,
    id_credencial INT UNIQUE NOT NULL,
    nome VARCHAR(150) NOT NULL,
    cpf VARCHAR(14) UNIQUE,
    email VARCHAR(100) UNIQUE,
    telefone VARCHAR(20),
    CONSTRAINT fk_administrador_credencial FOREIGN KEY (id_credencial) REFERENCES Credencial(id) ON DELETE CASCADE
);


