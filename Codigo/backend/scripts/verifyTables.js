import pool from "../config/database.js";

async function verifyTables() {
  try {
    // Verificar se as tabelas existem
    const result = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('credencial', 'cliente', 'funcionario', 'administrador')
      ORDER BY table_name;
    `);
    
    console.log('Tabelas encontradas:');
    result.rows.forEach(row => {
      console.log(`- ${row.table_name}`);
    });
    
    if (result.rows.length === 4) {
      console.log('\n✅ Todas as tabelas foram criadas com sucesso!');
    } else {
      console.log('\n⚠️  Algumas tabelas podem estar faltando.');
    }
    
  } catch (error) {
    console.error('Erro ao verificar tabelas:', error.message);
  } finally {
    await pool.end();
  }
}

verifyTables();
