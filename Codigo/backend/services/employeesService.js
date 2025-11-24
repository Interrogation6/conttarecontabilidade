import EmailSender from '../Middleware/emailSender.js';
import {
  listEmployees,
  getEmployeeById,
  getEmployeeByEmail,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getDepartments,
  getRoles,
  getEmployeeStats
} from '../storage/employeesRepositoryPG.js';
import { AuthService } from './authService.js';

// Listar todos os funcionários
export async function listEmployeesService() {
  try {
    const employees = await listEmployees();
    return employees;
  } catch (error) {
    console.error('Erro no serviço de listar funcionários:', error);
    throw error;
  }
}

// Buscar funcionário por ID
export async function getEmployeeByIdService(id) {
  try {
    if (!id) {
      throw new Error('ID do funcionário é obrigatório');
    }
    
    const employee = await getEmployeeById(id);
    if (!employee) {
      throw new Error('Funcionário não encontrado');
    }
    
    return employee;
  } catch (error) {
    console.error('Erro no serviço de buscar funcionário por ID:', error);
    throw error;
  }
}

// Buscar funcionário por email
export async function getEmployeeByEmailService(email) {
  try {
    if (!email) {
      throw new Error('Email do funcionário é obrigatório');
    }
    
    const employee = await getEmployeeByEmail(email);
    return employee;
  } catch (error) {
    console.error('Erro no serviço de buscar funcionário por email:', error);
    throw error;
  }
}

// Criar funcionário
export async function createEmployeeService(employeeData) {
  try {
    // Validações
    if (!employeeData.name || !employeeData.email || !employeeData.role || !employeeData.department) {
      throw new Error('Nome, email, cargo e departamento são obrigatórios');
    }
    
    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(employeeData.email)) {
      throw new Error('Email inválido');
    }
    
    // Verificar se email já existe
    const existingEmployee = await getEmployeeByEmail(employeeData.email);
    if (existingEmployee) {
      throw new Error('Email já está em uso');
    }
    
    // Validar status
    if (employeeData.status && !['Ativo', 'Inativo'].includes(employeeData.status)) {
      throw new Error('Status deve ser "Ativo" ou "Inativo"');
    }
    
    // Definir data de admissão se não fornecida
    const hireDate = employeeData.hire_date || new Date().toISOString().split('T')[0];
    
    const newEmployee = await createEmployee({
      name: employeeData.name.trim(),
      email: employeeData.email.trim().toLowerCase(),
      role: employeeData.role.trim(),
      department: employeeData.department.trim(),
      status: employeeData.status || 'Ativo',
      hire_date: hireDate
    });

    // Criar credencial automaticamente: login = email, senha padrão
    const DEFAULT_PASSWORD = 'Conttare@2025';
    const credentialId = await AuthService.createCredential(newEmployee.email, DEFAULT_PASSWORD, true);

    if (newEmployee.status == 'Ativo') {
      const emailParams = {
        name: newEmployee.name,
        email: newEmployee.email,
        password: DEFAULT_PASSWORD,
      };
      EmailSender.notifCriarConta(emailParams);
    }

    // Vincular credencial ao funcionário
    const updatedEmployee = await updateEmployee(newEmployee.id, { id_credencial: credentialId });
    return updatedEmployee;
  } catch (error) {
    console.error('Erro no serviço de criar funcionário:', error);
    throw error;
  }
}

// Atualizar funcionário
export async function updateEmployeeService(id, employeeData) {
  try {
    if (!id) {
      throw new Error('ID do funcionário é obrigatório');
    }
    
    // Verificar se funcionário existe
    const existingEmployee = await getEmployeeById(id);
    if (!existingEmployee) {
      throw new Error('Funcionário não encontrado');
    }
    
    // Validações apenas para campos fornecidos
    if (employeeData.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(employeeData.email)) {
        throw new Error('Email inválido');
      }
      
      // Verificar se email já existe em outro funcionário
      const emailExists = await getEmployeeByEmail(employeeData.email);
      if (emailExists && emailExists.id !== id) {
        throw new Error('Email já está em uso por outro funcionário');
      }
    }
    
    if (employeeData.status && !['Ativo', 'Inativo'].includes(employeeData.status)) {
      throw new Error('Status deve ser "Ativo" ou "Inativo"');
    }

    const emailParams = {
      name: employeeData.name,
      email: employeeData.email,
    };
    if (employeeData.status == 'Ativo') {
      if (!existingEmployee) {
        EmailSender.notifCriarConta(emailParams);
      } else if (existingEmployee.status != 'Ativo') {
        EmailSender.notifAtivarConta(emailParams);
      }
    } else if (employeeData.status == 'Inativo' && existingEmployee.status != 'Inativo') {

      EmailSender.notifInativarConta(emailParams);
    }

    // Preparar dados para atualização
    const updateData = {};
    if (employeeData.name) updateData.name = employeeData.name.trim();
    if (employeeData.email) updateData.email = employeeData.email.trim().toLowerCase();
    if (employeeData.role) updateData.role = employeeData.role.trim();
    if (employeeData.department) updateData.department = employeeData.department.trim();
    if (employeeData.status) updateData.status = employeeData.status;
    if (employeeData.hire_date) updateData.hire_date = employeeData.hire_date;
    
    const updatedEmployee = await updateEmployee(id, updateData);
    return updatedEmployee;
  } catch (error) {
    console.error('Erro no serviço de atualizar funcionário:', error);
    throw error;
  }
}

// Remover funcionário
export async function deleteEmployeeService(id) {
  try {
    if (!id) {
      throw new Error('ID do funcionário é obrigatório');
    }
    
    // Verificar se funcionário existe
    const existingEmployee = await getEmployeeById(id);
    if (!existingEmployee) {
      throw new Error('Funcionário não encontrado');
    }
    
    const deleted = await deleteEmployee(id);
    if (!deleted) {
      throw new Error('Erro ao remover funcionário');
    }
    
    return { message: 'Funcionário removido com sucesso' };
  } catch (error) {
    console.error('Erro no serviço de remover funcionário:', error);
    throw error;
  }
}

// Listar departamentos
export async function getDepartmentsService() {
  try {
    const departments = await getDepartments();
    return departments;
  } catch (error) {
    console.error('Erro no serviço de buscar departamentos:', error);
    throw error;
  }
}

// Listar cargos
export async function getRolesService() {
  try {
    const roles = await getRoles();
    return roles;
  } catch (error) {
    console.error('Erro no serviço de buscar cargos:', error);
    throw error;
  }
}

// Buscar estatísticas
export async function getEmployeeStatsService() {
  try {
    const stats = await getEmployeeStats();
    return stats;
  } catch (error) {
    console.error('Erro no serviço de buscar estatísticas:', error);
    throw error;
  }
}