import pool from "../config/database.js";

export class AuthRepositoryPG {
  static async findCredentialByLogin(login) {
    const query = `SELECT id, login, senha, ativo, ultimo_login FROM credencial WHERE login = $1 AND ativo = true`;
    const values = [login];
    const result = await pool.query(query, values);
    return result.rows[0] || null;
  }

  static async getUserRoleByCredentialId(credentialId) {
    // PRIMEIRO: Verifica se é admin pela tabela credencial (prioridade máxima)
    const adminQuery = `SELECT login FROM credencial WHERE id = $1 AND (login = 'admin' OR login LIKE '%admin%')`;
    const adminResult = await pool.query(adminQuery, [credentialId]);
    if (adminResult.rowCount > 0) return "administrador";
    
    // SEGUNDO: Determina o papel verificando em qual tabela a credencial está vinculada
    const checks = [
      { table: "employees", role: "funcionario" },
      { table: "clients", role: "cliente" },
    ];

    for (const check of checks) {
      const q = `SELECT 1 FROM ${check.table} WHERE id_credencial = $1 LIMIT 1`;
      const r = await pool.query(q, [credentialId]);
      if (r.rowCount > 0) return check.role;
    }
    
    return null;
  }

  static async updateLastLogin(credentialId) {
    const query = `UPDATE credencial SET ultimo_login = CURRENT_TIMESTAMP WHERE id = $1`;
    const values = [credentialId];
    await pool.query(query, values);
  }

  static async createCredential(login, senha, ativo = true) {
    const id = crypto.randomUUID();
    const query = `INSERT INTO credencial (id, login, senha, ativo) VALUES ($1, $2, $3, $4) RETURNING id`;
    const values = [id, login, senha, ativo];
    const result = await pool.query(query, values);
    return result.rows[0].id;
  }
}


