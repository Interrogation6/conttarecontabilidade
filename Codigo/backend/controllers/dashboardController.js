import { getDashboardStatsService } from "../services/dashboardService.js";

export async function getDashboardStats(_req, res) {
  try {
    const data = await getDashboardStatsService();
    res.json(data);
  } catch (error) {
    console.error('Erro no controller do dashboard:', error);
    console.error('Stack trace:', error.stack);
    res.status(500).json({ 
      message: 'Erro ao obter dados do dashboard',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}
