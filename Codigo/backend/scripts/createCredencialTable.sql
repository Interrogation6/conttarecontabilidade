-- Tabela de credenciais
CREATE TABLE IF NOT EXISTS public.credencial
(
    id text COLLATE pg_catalog."default" NOT NULL,
    senha text COLLATE pg_catalog."default" NOT NULL,
    login text COLLATE pg_catalog."default" NOT NULL DEFAULT 'usuario'::text,
    ativo boolean,
    ultimo_login timestamp without time zone,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT usuarios_pkey PRIMARY KEY (id),
    CONSTRAINT usuarios_perfil_check CHECK (login = ANY (ARRAY['admin'::text, 'usuario'::text, 'visualizador'::text]))
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.credencial
    OWNER to postgres;

-- Índices para melhorar performance
CREATE INDEX IF NOT EXISTS idx_credencial_login ON public.credencial USING btree (login);
CREATE INDEX IF NOT EXISTS idx_credencial_ativo ON public.credencial USING btree (ativo);

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_credencial_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_credencial_updated_at
    BEFORE UPDATE ON public.credencial
    FOR EACH ROW
    EXECUTE FUNCTION update_credencial_updated_at();

-- Inserir credencial de administrador padrão (senha: admin123)
INSERT INTO public.credencial (id, login, senha, ativo) 
VALUES ('admin-uuid-123', 'admin', '$2b$10$rQZ8K9vL8mN7pQ6rS5tT.uVwXyZ1aB2cD3eF4gH5iJ6kL7mN8oP9qR0sT1uV2wX3yZ4', true)
ON CONFLICT (id) DO NOTHING;
