import pkg from 'pg';
const { Pool } = pkg;

// Configuração do banco de dados PostgreSQL
const pool = new Pool({
  user: 'postgres',           // Seu usuário do PostgreSQL
  host: 'trolley.proxy.rlwy.net',          // Host do banco (localhost se for local)
  database: 'railway',       // Nome do banco de dados
  password: 'rxjVmodbBWoTpVwmYhvBkfxuqmySrNqN',      // Sua senha do PostgreSQL
  port: 57539,                 // Porta padrão do PostgreSQL
});

// Teste de conexão
pool.on('connect', () => {
  console.log('Conectado ao PostgreSQL');
});

pool.on('error', (err) => {
  console.error('Erro na conexão PostgreSQL:', err);
});

// Named helper to run queries (compatível com imports que usam { query })
export async function query(text, params) {
  return pool.query(text, params);
}

// Get a client for transactions if needed
export async function getClient() {
  const client = await pool.connect();
  return client;
}

export default pool;
