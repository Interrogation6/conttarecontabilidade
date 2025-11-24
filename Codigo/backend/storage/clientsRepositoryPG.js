import pool from '../config/database.js';

export const clientsRepositoryPG = {
  async list() {
    try {
      const result = await pool.query(`
        SELECT 
          id,
          nome as name,
          email,
          telefone as phone,
          empresa as company,
          tipo as type,
          cpf,
          cnpj,
          status,
          created_at,
          updated_at
        FROM clients 
        ORDER BY created_at DESC
      `);
      // Garantir que CPF/CNPJ sejam sempre strings (não números)
      return result.rows.map(row => ({
        ...row,
        cpf: row.cpf ? String(row.cpf) : null,
        cnpj: row.cnpj ? String(row.cnpj) : null,
        phone: row.phone ? String(row.phone) : null
      }));
    } catch (error) {
      console.error('Erro ao listar clientes:', error);
      throw error;
    }
  },

  async getById(id) {
    try {
      const result = await pool.query(`
        SELECT 
          id,
          nome as name,
          email,
          telefone as phone,
          empresa as company,
          tipo as type,
          cpf,
          cnpj,
          status,
          created_at,
          updated_at
        FROM clients 
        WHERE id = $1
      `, [id]);
      const row = result.rows[0];
      if (!row) return null;
      // Garantir que CPF/CNPJ sejam sempre strings (não números)
      return {
        ...row,
        cpf: row.cpf ? String(row.cpf) : null,
        cnpj: row.cnpj ? String(row.cnpj) : null,
        phone: row.phone ? String(row.phone) : null
      };
    } catch (error) {
      console.error('Erro ao buscar cliente por ID:', error);
      throw error;
    }
  },

  async save(client) {
    try {
      // Verificar se a coluna id_credencial existe
      const columnCheck = await pool.query(`
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_name = 'clients' 
        AND column_name = 'id_credencial'
      `);
      const hasIdCredencial = columnCheck.rows.length > 0;
      
      const isUpdate = client.id && await this.getById(client.id);
      
      if (isUpdate) {
        // Atualizar cliente existente
        let query;
        let params;
        
        if (hasIdCredencial) {
          query = `
            UPDATE clients SET
              nome = $2,
              email = $3,
              telefone = $4,
              empresa = $5,
              tipo = $6,
              cpf = $7,
              cnpj = $8,
              status = $9,
              id_credencial = COALESCE($10, id_credencial),
              updated_at = CURRENT_TIMESTAMP
            WHERE id = $1
            RETURNING *
          `;
          params = [
            client.id,
            client.nome || client.name,
            client.email,
            client.telefone || client.phone,
            client.empresa || client.company || null,
            client.tipo || client.type,
            client.cpf || null,
            client.cnpj || null,
            client.status,
            client.id_credencial || null
          ];
        } else {
          query = `
            UPDATE clients SET
              nome = $2,
              email = $3,
              telefone = $4,
              empresa = $5,
              tipo = $6,
              cpf = $7,
              cnpj = $8,
              status = $9,
              updated_at = CURRENT_TIMESTAMP
            WHERE id = $1
            RETURNING *
          `;
          params = [
            client.id,
            client.nome || client.name,
            client.email,
            client.telefone || client.phone,
            client.empresa || client.company || null,
            client.tipo || client.type,
            client.cpf || null,
            client.cnpj || null,
            client.status
          ];
        }
        
        const result = await pool.query(query, params);
        return result.rows[0];
      } else {
        // Criar novo cliente
        let query;
        let params;
        
        if (hasIdCredencial) {
          query = `
            INSERT INTO clients (
              id, nome, email, telefone, empresa, tipo, cpf, cnpj, status, id_credencial, created_at, updated_at
            ) VALUES (
              $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
            )
            RETURNING *
          `;
          params = [
            client.id,
            client.nome || client.name,
            client.email,
            client.telefone || client.phone,
            client.empresa || client.company || null,
            client.tipo || client.type,
            client.cpf || null,
            client.cnpj || null,
            client.status,
            client.id_credencial || null
          ];
        } else {
          query = `
            INSERT INTO clients (
              id, nome, email, telefone, empresa, tipo, cpf, cnpj, status, created_at, updated_at
            ) VALUES (
              $1, $2, $3, $4, $5, $6, $7, $8, $9, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
            )
            RETURNING *
          `;
          params = [
            client.id,
            client.nome || client.name,
            client.email,
            client.telefone || client.phone,
            client.empresa || client.company || null,
            client.tipo || client.type,
            client.cpf || null,
            client.cnpj || null,
            client.status
          ];
        }
        
        const result = await pool.query(query, params);
        return result.rows[0];
      }
    } catch (error) {
      console.error('Erro ao salvar cliente:', error);
      throw error;
    }
  },

  async remove(id) {
    try {
      const result = await pool.query(
        'DELETE FROM clients WHERE id = $1',
        [id]
      );
      return result.rowCount > 0;
    } catch (error) {
      console.error('Erro ao remover cliente:', error);
      throw error;
    }
  },

  // Método para migrar dados do JSON para PostgreSQL
  async migrateFromJSON(jsonData) {
    try {
      console.log('🔄 Iniciando migração de dados...');
      
      for (const client of jsonData) {
        await this.save(client);
        console.log(`✅ Cliente migrado: ${client.name}`);
      }
      
      console.log('✅ Migração concluída!');
    } catch (error) {
      console.error('❌ Erro na migração:', error);
      throw error;
    }
  }
};
