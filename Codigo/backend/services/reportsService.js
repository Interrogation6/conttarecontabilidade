import { reportsRepositoryPG } from '../storage/reportsRepositoryPG.js';

export async function getServiceExecutionsService(filters = {}) {
  try {
    const serviceExecutions = await reportsRepositoryPG.getServiceExecutions(filters);
    
    // Transformar os dados para o formato esperado pelo frontend
    const formattedExecutions = serviceExecutions.map(execution => ({
      id: execution.id,
      client: execution.client_company || execution.client_name,
      service: execution.service_name,
      value: parseFloat(execution.value),
      date: execution.execution_date,
      status: execution.status,
      employee: execution.employee_name,
      clientEmail: execution.client_email,
      clientPhone: execution.client_phone,
      employeeRole: execution.employee_role,
      serviceCategory: execution.service_category,
      serviceDescription: execution.service_description,
      startDate: execution.start_date,
      endDate: execution.end_date,
      notes: execution.notes,
      createdAt: execution.created_at,
      updatedAt: execution.updated_at
    }));

    return formattedExecutions;
  } catch (error) {
    console.error('Erro no service de execuções de serviços:', error);
    throw error;
  }
}

export async function getServiceExecutionsSummaryService(filters = {}) {
  try {
    const summary = await reportsRepositoryPG.getServiceExecutionsSummary(filters);
    
    return {
      totalServices: parseInt(summary.total_services) || 0,
      concludedServices: parseInt(summary.concluded_services) || 0,
      inProgressServices: parseInt(summary.in_progress_services) || 0,
      pendingServices: parseInt(summary.pending_services) || 0,
      totalValue: parseFloat(summary.total_value) || 0,
      concludedValue: parseFloat(summary.concluded_value) || 0
    };
  } catch (error) {
    console.error('Erro no service de resumo de execuções:', error);
    throw error;
  }
}

export async function getServiceExecutionsByPeriodService(period = 'month') {
  try {
    const executions = await reportsRepositoryPG.getServiceExecutionsByPeriod(period);
    
    return executions.map(execution => ({
      date: execution.date,
      servicesCount: parseInt(execution.services_count),
      totalValue: parseFloat(execution.total_value),
      concludedCount: parseInt(execution.concluded_count)
    }));
  } catch (error) {
    console.error('Erro no service de execuções por período:', error);
    throw error;
  }
}

export async function getTopServicesService(limit = 10) {
  try {
    const topServices = await reportsRepositoryPG.getTopServices(limit);
    
    return topServices.map(service => ({
      serviceName: service.service_name,
      serviceCategory: service.service_category,
      executionCount: parseInt(service.execution_count),
      totalRevenue: parseFloat(service.total_revenue)
    }));
  } catch (error) {
    console.error('Erro no service de top serviços:', error);
    throw error;
  }
}

export async function getTopEmployeesService(limit = 10) {
  try {
    const topEmployees = await reportsRepositoryPG.getTopEmployees(limit);
    
    return topEmployees.map(employee => ({
      employeeName: employee.employee_name,
      employeeRole: employee.employee_role,
      servicesCount: parseInt(employee.services_count),
      totalRevenue: parseFloat(employee.total_revenue)
    }));
  } catch (error) {
    console.error('Erro no service de top funcionários:', error);
    throw error;
  }
}

export async function exportServiceExecutionsService(filters = {}) {
  try {
    const serviceExecutions = await getServiceExecutionsService(filters);
    
    // Formatar dados para exportação CSV
    const csvData = serviceExecutions.map(execution => ({
      'Cliente': execution.client,
      'Serviço': execution.service,
      'Valor': `R$ ${execution.value.toFixed(2)}`,
      'Data': new Date(execution.date).toLocaleDateString('pt-BR'),
      'Status': execution.status,
      'Funcionário': execution.employee,
      'Categoria': execution.serviceCategory,
      'Data Início': execution.startDate ? new Date(execution.startDate).toLocaleDateString('pt-BR') : '',
      'Data Fim': execution.endDate ? new Date(execution.endDate).toLocaleDateString('pt-BR') : '',
      'Observações': execution.notes || ''
    }));

    return csvData;
  } catch (error) {
    console.error('Erro no service de exportação:', error);
    throw error;
  }
}
