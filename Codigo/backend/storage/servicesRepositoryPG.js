import pool from '../config/database.js';
import { v4 as uuid } from 'uuid';

export const servicesRepositoryPG = {
  async list() {
    try {
      const result = await pool.query(`
        SELECT 
          id,
          nome as name,
          descricao as description,
          categoria as category,
          preco as price,
          status,
          duracao as duration,
          created_at,
          updated_at
        FROM services 
        ORDER BY created_at DESC
      `);
      return result.rows;
    } catch (error) {
      console.error('Erro ao listar serviços:', error);
      throw error;
    }
  },

  async getById(id) {
    try {
      const result = await pool.query(`
        SELECT 
          id,
          nome as name,
          descricao as description,
          categoria as category,
          preco as price,
          status,
          duracao as duration,
          created_at,
          updated_at
        FROM services 
        WHERE id = $1
      `, [id]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Erro ao buscar serviço por ID:', error);
      throw error;
    }
  },

  async save(service) {
    try {
      const isUpdate = service.id && await this.getById(service.id);
      if (isUpdate) {
        const result = await pool.query(`
          UPDATE services SET
            nome = $2,
            descricao = $3,
            categoria = $4,
            preco = $5,
            status = $6,
            duracao = $7,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = $1
          RETURNING *
        `, [
          service.id,
          service.name,
          service.description,
          service.category,
          service.price,
          service.status,
          service.duration,
        ]);
        return result.rows[0];
      } else {
        const result = await pool.query(`
          INSERT INTO services (
            id, nome, descricao, categoria, preco, status, duracao, created_at, updated_at
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
          )
          RETURNING *
        `, [
          service.id,
          service.name,
          service.description,
          service.category,
          service.price,
          service.status,
          service.duration,
        ]);
        return result.rows[0];
      }
    } catch (error) {
      console.error('Erro ao salvar serviço:', error);
      throw error;
    }
  },

  async remove(id) {
    try {
      const result = await pool.query('DELETE FROM services WHERE id = $1', [id]);
      return result.rowCount > 0;
    } catch (error) {
      console.error('Erro ao remover serviço:', error);
      throw error;
    }
  },

  // Método para migrar dados do JSON para PostgreSQL
  async migrateFromJSON(jsonData) {
    try {
      console.log('🔄 Iniciando migração de serviços...');
      for (const service of jsonData) {
        const normalized = { ...service };
        // Garantir UUID no ID
        try {
          // UUID v4 tem 36 chars com hifens
          if (!normalized.id || typeof normalized.id !== 'string' || normalized.id.length !== 36) {
            normalized.id = uuid();
          }
        } catch {
          normalized.id = uuid();
        }
        await this.save(normalized);
        console.log(`✅ Serviço migrado: ${service.name}`);
      }
      console.log('✅ Migração de serviços concluída!');
    } catch (error) {
      console.error('❌ Erro na migração de serviços:', error);
      throw error;
    }
  }
};


