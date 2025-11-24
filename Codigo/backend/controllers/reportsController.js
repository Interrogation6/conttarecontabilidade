import { 
  getServiceExecutionsService, 
  getServiceExecutionsSummaryService,
  getServiceExecutionsByPeriodService,
  getTopServicesService,
  getTopEmployeesService,
  exportServiceExecutionsService
} from '../services/reportsService.js';

export async function getServiceExecutions(req, res) {
  try {
    const filters = {
      client: req.query.client,
      service: req.query.service,
      status: req.query.status,
      employee: req.query.employee,
      dateFrom: req.query.dateFrom,
      dateTo: req.query.dateTo
    };

    // Remover filtros vazios
    Object.keys(filters).forEach(key => {
      if (filters[key] === undefined || filters[key] === '') {
        delete filters[key];
      }
    });

    const serviceExecutions = await getServiceExecutionsService(filters);
    
    res.json({
      success: true,
      data: serviceExecutions,
      count: serviceExecutions.length
    });
  } catch (error) {
    console.error('Erro ao buscar execuções de serviços:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
}

export async function getServiceExecutionsSummary(req, res) {
  try {
    const filters = {
      client: req.query.client,
      service: req.query.service,
      status: req.query.status,
      employee: req.query.employee,
      dateFrom: req.query.dateFrom,
      dateTo: req.query.dateTo
    };

    // Remover filtros vazios
    Object.keys(filters).forEach(key => {
      if (filters[key] === undefined || filters[key] === '') {
        delete filters[key];
      }
    });

    const summary = await getServiceExecutionsSummaryService(filters);
    
    res.json({
      success: true,
      data: summary
    });
  } catch (error) {
    console.error('Erro ao buscar resumo de execuções:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
}

export async function getServiceExecutionsByPeriod(req, res) {
  try {
    const period = req.query.period || 'month';
    const executions = await getServiceExecutionsByPeriodService(period);
    
    res.json({
      success: true,
      data: executions
    });
  } catch (error) {
    console.error('Erro ao buscar execuções por período:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
}

export async function getTopServices(req, res) {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const topServices = await getTopServicesService(limit);
    
    res.json({
      success: true,
      data: topServices
    });
  } catch (error) {
    console.error('Erro ao buscar top serviços:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
}

export async function getTopEmployees(req, res) {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const topEmployees = await getTopEmployeesService(limit);
    
    res.json({
      success: true,
      data: topEmployees
    });
  } catch (error) {
    console.error('Erro ao buscar top funcionários:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
}

export async function exportServiceExecutions(req, res) {
  try {
    const filters = {
      client: req.query.client,
      service: req.query.service,
      status: req.query.status,
      employee: req.query.employee,
      dateFrom: req.query.dateFrom,
      dateTo: req.query.dateTo
    };

    // Remover filtros vazios
    Object.keys(filters).forEach(key => {
      if (filters[key] === undefined || filters[key] === '') {
        delete filters[key];
      }
    });

    const csvData = await exportServiceExecutionsService(filters);
    
    // Configurar headers para download
    const filename = `relatorio-servicos-${new Date().toISOString().split('T')[0]}.csv`;
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    // Converter dados para CSV
    if (csvData.length > 0) {
      const headers = Object.keys(csvData[0]);
      const csvContent = [
        headers.join(','),
        ...csvData.map(row => headers.map(header => `"${row[header] || ''}"`).join(','))
      ].join('\n');
      
      res.send(csvContent);
    } else {
      res.send('Nenhum dado encontrado para exportar');
    }
  } catch (error) {
    console.error('Erro ao exportar execuções:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
}
