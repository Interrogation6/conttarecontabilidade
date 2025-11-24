import fs from 'fs-extra';
import path from 'path';
import pool from '../config/database.js';

const sqlFile = path.resolve(process.cwd(), 'scripts', 'createServiceExecutionsTable.sql');

async function setupServiceExecutionsTable() {
  try {
    console.log('🔧 Configurando tabela de execuções de serviços...');
    
    // Verificar se o arquivo SQL existe
    if (!await fs.pathExists(sqlFile)) {
      throw new Error(`Arquivo SQL não encontrado: ${sqlFile}`);
    }

    // Ler e executar o arquivo SQL
    const sqlContent = await fs.readFile(sqlFile, 'utf8');
    await pool.query(sqlContent);
    
    console.log('✅ Tabela de execuções de serviços criada com sucesso!');
    
    // Verificar se a tabela foi criada
    const result = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = 'service_executions'
    `);
    
    if (result.rows.length > 0) {
      console.log('✅ Tabela service_executions verificada no banco de dados');
    } else {
      console.log('❌ Tabela service_executions não foi encontrada');
    }
    
  } catch (error) {
    console.error('❌ Erro ao configurar tabela de execuções de serviços:', error);
    throw error;
  }
}

// Executar se chamado diretamente
if (import.meta.url === `file://${process.argv[1]}`) {
  setupServiceExecutionsTable()
    .then(() => {
      console.log('🎉 Setup concluído!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Erro no setup:', error);
      process.exit(1);
    });
}

export { setupServiceExecutionsTable };
