import {
  listEmployeesService,
  getEmployeeByIdService,
  getEmployeeByEmailService,
  createEmployeeService,
  updateEmployeeService,
  deleteEmployeeService,
  getDepartmentsService,
  getRolesService,
  getEmployeeStatsService
} from '../services/employeesService.js';

// Listar todos os funcionários
export async function listEmployees(req, res) {
  try {
    const employees = await listEmployeesService();
    res.json(employees);
  } catch (error) {
    console.error('Erro no controller de listar funcionários:', error);
    res.status(500).json({ message: error.message || 'Erro interno do servidor' });
  }
}

// Buscar funcionário por ID
export async function getEmployeeById(req, res) {
  try {
    const { id } = req.params;
    const employee = await getEmployeeByIdService(id);
    res.json(employee);
  } catch (error) {
    console.error('Erro no controller de buscar funcionário por ID:', error);
    if (error.message === 'Funcionário não encontrado') {
      res.status(404).json({ message: error.message });
    } else {
      res.status(500).json({ message: error.message || 'Erro interno do servidor' });
    }
  }
}

// Buscar funcionário por email
export async function getEmployeeByEmail(req, res) {
  try {
    const { email } = req.params;
    const employee = await getEmployeeByEmailService(email);
    if (!employee) {
      return res.status(404).json({ message: 'Funcionário não encontrado' });
    }
    res.json(employee);
  } catch (error) {
    console.error('Erro no controller de buscar funcionário por email:', error);
    res.status(500).json({ message: error.message || 'Erro interno do servidor' });
  }
}

// Criar funcionário
export async function createEmployee(req, res) {
  try {
    const employeeData = req.body;
    const newEmployee = await createEmployeeService(employeeData);
    res.status(201).json(newEmployee);
  } catch (error) {
    console.error('Erro no controller de criar funcionário:', error);
    if (error.message === 'Email já está em uso' || 
        error.message === 'Email inválido' ||
        error.message === 'Nome, email, cargo e departamento são obrigatórios' ||
        error.message === 'Status deve ser "Ativo" ou "Inativo"') {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: error.message || 'Erro interno do servidor' });
    }
  }
}

// Atualizar funcionário
export async function updateEmployee(req, res) {
  try {
    const { id } = req.params;
    const employeeData = req.body;
    const updatedEmployee = await updateEmployeeService(id, employeeData);
    res.json(updatedEmployee);
  } catch (error) {
    console.error('Erro no controller de atualizar funcionário:', error);
    if (error.message === 'Funcionário não encontrado') {
      res.status(404).json({ message: error.message });
    } else if (error.message === 'Email já está em uso por outro funcionário' ||
               error.message === 'Email inválido' ||
               error.message === 'Status deve ser "Ativo" ou "Inativo"') {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: error.message || 'Erro interno do servidor' });
    }
  }
}

// Remover funcionário
export async function deleteEmployee(req, res) {
  try {
    const { id } = req.params;
    const result = await deleteEmployeeService(id);
    res.json(result);
  } catch (error) {
    console.error('Erro no controller de remover funcionário:', error);
    if (error.message === 'Funcionário não encontrado') {
      res.status(404).json({ message: error.message });
    } else {
      res.status(500).json({ message: error.message || 'Erro interno do servidor' });
    }
  }
}

// Listar departamentos
export async function getDepartments(req, res) {
  try {
    const departments = await getDepartmentsService();
    res.json(departments);
  } catch (error) {
    console.error('Erro no controller de buscar departamentos:', error);
    res.status(500).json({ message: error.message || 'Erro interno do servidor' });
  }
}

// Listar cargos
export async function getRoles(req, res) {
  try {
    const roles = await getRolesService();
    res.json(roles);
  } catch (error) {
    console.error('Erro no controller de buscar cargos:', error);
    res.status(500).json({ message: error.message || 'Erro interno do servidor' });
  }
}

// Buscar estatísticas
export async function getStats(req, res) {
  try {
    const stats = await getEmployeeStatsService();
    res.json(stats);
  } catch (error) {
    console.error('Erro no controller de buscar estatísticas:', error);
    res.status(500).json({ message: error.message || 'Erro interno do servidor' });
  }
}