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

// Função para executar queries
async function query(text, params) {
  const client = await pool.connect();
  try {
    const result = await client.query(text, params);
    return result;
  } finally {
    client.release();
  }
}

// Listar todos os funcionários
export async function listEmployees() {
  try {
    const result = await query(`
      SELECT 
        id,
        name,
        email,
        role,
        department,
        status,
        hire_date,
        created_at,
        updated_at
      FROM employees 
      ORDER BY name ASC
    `);
    
    return result.rows.map(row => ({
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      department: row.department,
      status: row.status,
      hire_date: row.hire_date,
      created_at: row.created_at,
      updated_at: row.updated_at
    }));
  } catch (error) {
    console.error('Erro ao listar funcionários:', error);
    throw new Error('Erro ao buscar funcionários');
  }
}

// Buscar funcionário por ID
export async function getEmployeeById(id) {
  try {
    const result = await query(`
      SELECT 
        id,
        name,
        email,
        role,
        department,
        status,
        hire_date,
        created_at,
        updated_at
      FROM employees 
      WHERE id = $1
    `, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    const row = result.rows[0];
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      department: row.department,
      status: row.status,
      hire_date: row.hire_date,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
  } catch (error) {
    console.error('Erro ao buscar funcionário por ID:', error);
    throw new Error('Erro ao buscar funcionário');
  }
}

// Buscar funcionário por email
export async function getEmployeeByEmail(email) {
  try {
    const result = await query(`
      SELECT 
        id,
        name,
        email,
        role,
        department,
        status,
        hire_date,
        created_at,
        updated_at
      FROM employees 
      WHERE email = $1
    `, [email]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    const row = result.rows[0];
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      department: row.department,
      status: row.status,
      hire_date: row.hire_date,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
  } catch (error) {
    console.error('Erro ao buscar funcionário por email:', error);
    throw new Error('Erro ao buscar funcionário');
  }
}

// Criar novo funcionário
export async function createEmployee(employeeData) {
  try {
    const { name, email, role, department, status = 'Ativo', hire_date } = employeeData;
    
    const result = await query(`
      INSERT INTO employees (name, email, role, department, status, hire_date)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING 
        id,
        name,
        email,
        role,
        department,
        status,
        hire_date,
        created_at,
        updated_at
    `, [name, email, role, department, status, hire_date]);
    
    const row = result.rows[0];
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      department: row.department,
      status: row.status,
      hire_date: row.hire_date,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
  } catch (error) {
    console.error('Erro ao criar funcionário:', error);
    if (error.code === '23505') { // Unique violation
      throw new Error('Email já está em uso');
    }
    throw new Error('Erro ao criar funcionário');
  }
}

// Atualizar funcionário
export async function updateEmployee(id, employeeData) {
  try {
    const { name, email, role, department, status, hire_date, id_credencial } = employeeData;
    
    const result = await query(`
      UPDATE employees 
      SET 
        name = COALESCE($2, name),
        email = COALESCE($3, email),
        role = COALESCE($4, role),
        department = COALESCE($5, department),
        status = COALESCE($6, status),
        hire_date = COALESCE($7, hire_date),
        id_credencial = COALESCE($8, id_credencial),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING 
        id,
        name,
        email,
        role,
        department,
        status,
        hire_date,
        created_at,
        updated_at
    `, [id, name, email, role, department, status, hire_date, id_credencial]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    const row = result.rows[0];
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      department: row.department,
      status: row.status,
      hire_date: row.hire_date,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
  } catch (error) {
    console.error('Erro ao atualizar funcionário:', error);
    if (error.code === '23505') { // Unique violation
      throw new Error('Email já está em uso');
    }
    throw new Error('Erro ao atualizar funcionário');
  }
}

// Remover funcionário
export async function deleteEmployee(id) {
  try {
    const result = await query(`
      DELETE FROM employees 
      WHERE id = $1
      RETURNING id
    `, [id]);
    
    return result.rows.length > 0;
  } catch (error) {
    console.error('Erro ao remover funcionário:', error);
    throw new Error('Erro ao remover funcionário');
  }
}

// Listar departamentos únicos
export async function getDepartments() {
  try {
    const result = await query(`
      SELECT DISTINCT department 
      FROM employees 
      WHERE department IS NOT NULL 
      ORDER BY department ASC
    `);
    
    return result.rows.map(row => row.department);
  } catch (error) {
    console.error('Erro ao buscar departamentos:', error);
    throw new Error('Erro ao buscar departamentos');
  }
}

// Listar cargos únicos
export async function getRoles() {
  try {
    const result = await query(`
      SELECT DISTINCT role 
      FROM employees 
      WHERE role IS NOT NULL 
      ORDER BY role ASC
    `);
    
    return result.rows.map(row => row.role);
  } catch (error) {
    console.error('Erro ao buscar cargos:', error);
    throw new Error('Erro ao buscar cargos');
  }
}

// Buscar estatísticas
export async function getEmployeeStats() {
  try {
    const result = await query(`
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN status = 'Ativo' THEN 1 END) as ativos,
        COUNT(CASE WHEN status = 'Inativo' THEN 1 END) as inativos
      FROM employees
    `);
    
    const stats = result.rows[0];
    return {
      total: parseInt(stats.total),
      ativos: parseInt(stats.ativos),
      inativos: parseInt(stats.inativos)
    };
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    throw new Error('Erro ao buscar estatísticas');
  }
}

// Fechar conexão com o banco
export async function closeConnection() {
  await pool.end();
}