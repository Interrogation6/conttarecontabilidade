import pool from '../config/database.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function setupClientsTable() {
  try {
    console.log('🔄 Criando tabela de clientes...');
    
    // Ler o arquivo SQL
    const sqlFile = path.join(__dirname, 'createClientsTable.sql');
    const sql = fs.readFileSync(sqlFile, 'utf8');
    
    // Executar o SQL
    await pool.query(sql);
    
    console.log('✅ Tabela de clientes criada com sucesso!');
    
    // Verificar se a tabela foi criada
    const result = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = 'clients'
    `);
    
    if (result.rows.length > 0) {
      console.log('✅ Tabela "clients" confirmada no banco de dados');
    } else {
      console.log('❌ Erro: Tabela "clients" não foi encontrada');
    }
    
  } catch (error) {
    console.error('❌ Erro ao criar tabela de clientes:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

// Executar se chamado diretamente
if (import.meta.url === `file://${process.argv[1]}`) {
  setupClientsTable()
    .then(() => {
      console.log('🎉 Setup concluído!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Erro no setup:', error);
      process.exit(1);
    });
}

export { setupClientsTable };
