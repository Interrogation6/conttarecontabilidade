-- Script de migração para a nova estrutura de credenciais
-- Este script deve ser executado após criar a nova tabela credencial

-- 1. Criar a nova tabela credencial (se ainda não existir)
CREATE TABLE IF NOT EXISTS public.credencial
(
    id text COLLATE pg_catalog."default" NOT NULL,
    senha text COLLATE pg_catalog."default" NOT NULL,
    login text COLLATE pg_catalog."default" NOT NULL DEFAULT 'usuario'::text,
    ativo boolean DEFAULT true,
    ultimo_login timestamp without time zone,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT usuarios_pkey PRIMARY KEY (id),
    CONSTRAINT usuarios_perfil_check CHECK (login = ANY (ARRAY['admin'::text, 'usuario'::text, 'visualizador'::text]))
);

-- 2. Migrar dados da tabela Credencial antiga para a nova tabela credencial
-- (Apenas se a tabela antiga ainda existir)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'Credencial' AND table_schema = 'public') THEN
        -- Migrar dados existentes
        INSERT INTO public.credencial (id, login, senha, ativo, created_at, updated_at)
        SELECT 
            id::text,
            COALESCE(loginUsuario, 'usuario'),
            senha,
            true,
            CURRENT_TIMESTAMP,
            CURRENT_TIMESTAMP
        FROM public."Credencial"
        ON CONFLICT (id) DO NOTHING;
        
        -- Atualizar referências nas tabelas dependentes
        -- Para clients (se existir a coluna id_credencial)
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'clients' AND column_name = 'id_credencial') THEN
            UPDATE public.clients 
            SET id_credencial = c.id::text
            FROM public."Credencial" c
            WHERE clients.id_credencial = c.id::text;
        END IF;
        
        -- Para employees (se existir a coluna id_credencial)
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'employees' AND column_name = 'id_credencial') THEN
            UPDATE public.employees 
            SET id_credencial = c.id::text
            FROM public."Credencial" c
            WHERE employees.id_credencial = c.id::text;
        END IF;
    END IF;
END $$;

-- 3. Criar índices para melhorar performance
CREATE INDEX IF NOT EXISTS idx_credencial_login ON public.credencial USING btree (login);
CREATE INDEX IF NOT EXISTS idx_credencial_ativo ON public.credencial USING btree (ativo);

-- 4. Criar trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_credencial_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_credencial_updated_at ON public.credencial;
CREATE TRIGGER update_credencial_updated_at
    BEFORE UPDATE ON public.credencial
    FOR EACH ROW
    EXECUTE FUNCTION update_credencial_updated_at();

-- 5. Inserir credencial de administrador padrão se não existir
INSERT INTO public.credencial (id, login, senha, ativo) 
VALUES ('admin-uuid-123', 'admin', '$2b$10$rQZ8K9vL8mN7pQ6rS5tT.uVwXyZ1aB2cD3eF4gH5iJ6kL7mN8oP9qR0sT1uV2wX3yZ4', true)
ON CONFLICT (id) DO NOTHING;

-- 6. Verificar se as tabelas clients e employees têm as colunas id_credencial
-- Se não tiverem, adicionar
DO $$
BEGIN
    -- Adicionar coluna id_credencial na tabela clients se não existir
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'clients' AND column_name = 'id_credencial') THEN
        ALTER TABLE public.clients ADD COLUMN id_credencial text;
        ALTER TABLE public.clients ADD CONSTRAINT fk_clients_credencial FOREIGN KEY (id_credencial) REFERENCES public.credencial (id) ON DELETE CASCADE;
    END IF;
    
    -- Adicionar coluna id_credencial na tabela employees se não existir
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'employees' AND column_name = 'id_credencial') THEN
        ALTER TABLE public.employees ADD COLUMN id_credencial text;
        ALTER TABLE public.employees ADD CONSTRAINT fk_employees_credencial FOREIGN KEY (id_credencial) REFERENCES public.credencial (id) ON DELETE CASCADE;
    END IF;
END $$;
