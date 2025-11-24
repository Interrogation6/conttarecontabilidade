import express from 'express';
import { 
  getServiceExecutions,
  getServiceExecutionsSummary,
  getServiceExecutionsByPeriod,
  getTopServices,
  getTopEmployees,
  exportServiceExecutions
} from '../controllers/reportsController.js';

const router = express.Router();

// GET /api/reports/service-executions - Buscar execuções de serviços com filtros
router.get('/service-executions', getServiceExecutions);

// GET /api/reports/service-executions/summary - Buscar resumo das execuções
router.get('/service-executions/summary', getServiceExecutionsSummary);

// GET /api/reports/service-executions/period - Buscar execuções por período
router.get('/service-executions/period', getServiceExecutionsByPeriod);

// GET /api/reports/top-services - Buscar serviços mais executados
router.get('/top-services', getTopServices);

// GET /api/reports/top-employees - Buscar funcionários com mais serviços
router.get('/top-employees', getTopEmployees);

// GET /api/reports/export - Exportar execuções para CSV
router.get('/export', exportServiceExecutions);

export default router;
