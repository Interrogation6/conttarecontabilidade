import express from 'express';
import {
  listEmployees,
  getEmployeeById,
  getEmployeeByEmail,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getDepartments,
  getRoles,
  getStats
} from '../controllers/employeesController.js';

const router = express.Router();

// Rotas principais
router.get('/', listEmployees);
router.get('/stats', getStats);
router.get('/departments', getDepartments);
router.get('/roles', getRoles);
router.get('/:id', getEmployeeById);
router.get('/email/:email', getEmployeeByEmail);
router.post('/', createEmployee);
router.put('/:id', updateEmployee);
router.delete('/:id', deleteEmployee);

export { router as employeesRouter };