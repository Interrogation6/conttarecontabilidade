import pool from "../config/database.js";

export const newsRepositoryPG = {
  async listAllNews() {
    try{
    const query = `SELECT id, title, summary, content, category, date, author, link, featured FROM news ORDER BY date DESC`;
    const result = await pool.query(query);
    return result.rows;
    } catch (error) {
      console.error('Erro ao listar notícias:', error);
      throw error;
    }
  },
  async findNewsById(id) {
    const query = `SELECT id, title, summary, content, category, date, author, link, featured FROM news WHERE id = $1`;
    const values = [id];
    const result = await pool.query(query, values);
    return result.rows[0] || null;
  }
}


