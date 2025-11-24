import pkg from 'pg';
const { Pool } = pkg;
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuração do banco de dados PostgreSQL
const pool = new Pool({
  user: 'postgres',
  host: 'trolley.proxy.rlwy.net',
  database: 'railway',
  password: 'rxjVmodbBWoTpVwmYhvBkfxuqmySrNqN',
  port: 57539,
});

async function setupEmployeesTable() {
  const client = await pool.connect();
  
  try {
    console.log('🔄 Conectando ao banco de dados...');
    
    // Ler o arquivo SQL
    const sqlPath = path.join(__dirname, 'createEmployeesTable.sql');
    console.log('📁 Caminho do arquivo SQL:', sqlPath);
    
    const sqlContent = fs.readFileSync(sqlPath, 'utf8');
    console.log('📄 Conteúdo do arquivo SQL carregado, tamanho:', sqlContent.length, 'caracteres');
    
    console.log('🔄 Executando script SQL...');
    
    // Executar o script SQL
    await client.query(sqlContent);
    
    console.log('✅ Tabela de funcionários criada/atualizada com sucesso!');
    console.log('📊 Dados de exemplo inseridos');
    
    // Verificar se a tabela foi criada
    const result = await client.query(`
      SELECT COUNT(*) as total 
      FROM employees
    `);
    
    console.log(`📈 Total de funcionários na tabela: ${result.rows[0].total}`);
    
  } catch (error) {
    console.error('❌ Erro ao configurar tabela de funcionários:', error);
    console.error('❌ Detalhes do erro:', error.message);
    console.error('❌ Código do erro:', error.code);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// Executar se chamado diretamente
if (import.meta.url === `file://${process.argv[1]}`) {
  setupEmployeesTable()
    .then(() => {
      console.log('🎉 Setup concluído com sucesso!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Erro no setup:', error);
      process.exit(1);
    });
}

export { setupEmployeesTable };