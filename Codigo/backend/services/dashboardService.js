import { query } from '../config/database.js';

// Buscar estatísticas do dashboard
export async function getDashboardStatsService() {
  try {
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();
    
    // Calcular primeiro e último dia do mês atual
    const firstDayCurrentMonth = new Date(currentYear, currentMonth - 1, 1);
    const lastDayCurrentMonth = new Date(currentYear, currentMonth, 0, 23, 59, 59);
    
    // Calcular primeiro e último dia do mês anterior
    const firstDayPreviousMonth = new Date(currentYear, currentMonth - 2, 1);
    const lastDayPreviousMonth = new Date(currentYear, currentMonth - 1, 0, 23, 59, 59);
    
    // Formatar datas para PostgreSQL (YYYY-MM-DD)
    const formatDateForPostgres = (date) => {
      return date.toISOString().split('T')[0];
    };
    
    const firstDayCurrentMonthStr = formatDateForPostgres(firstDayCurrentMonth);
    const lastDayCurrentMonthStr = formatDateForPostgres(lastDayCurrentMonth);
    const firstDayPreviousMonthStr = formatDateForPostgres(firstDayPreviousMonth);
    const lastDayPreviousMonthStr = formatDateForPostgres(lastDayPreviousMonth);

    // 1. CLIENTES ATIVOS - COUNT real de clientes com status 'ativo'
    // Contar clientes ativos no final do mês atual (snapshot atual)
    const clientsStatsCurrent = await query(`
      SELECT COUNT(*) as total
      FROM clients
      WHERE status = 'ativo'
    `);

    // Contar clientes ativos no final do mês anterior (clientes que estavam ativos antes do início do mês atual)
    // Usamos uma query que verifica o status no início do mês atual
    const clientsStatsPrevious = await query(`
      SELECT COUNT(*) as total
      FROM clients
      WHERE status = 'ativo'
        AND (created_at < $1::timestamp OR updated_at < $1::timestamp)
    `, [firstDayCurrentMonth.toISOString()]);

    const clientesAtivos = parseInt(clientsStatsCurrent.rows[0]?.total || 0);
    const clientesAtivosAnterior = parseInt(clientsStatsPrevious.rows[0]?.total || 0);
    
    // Calcular variação percentual
    let variacaoClientes = '0.0';
    if (clientesAtivosAnterior > 0) {
      variacaoClientes = ((clientesAtivos - clientesAtivosAnterior) / clientesAtivosAnterior * 100).toFixed(1);
    } else if (clientesAtivos > 0) {
      variacaoClientes = '100.0';
    }

    // 2. SERVIÇOS PRESTADOS - COUNT real de service_executions (se a tabela existir)
    let servicosPrestados = 0;
    let servicosPrestadosAnterior = 0;
    let variacaoServicos = '0.0';
    
    try {
      const servicesStatsCurrent = await query(`
        SELECT COUNT(*) as total
        FROM service_executions
        WHERE execution_date >= $1::date AND execution_date <= $2::date
      `, [firstDayCurrentMonthStr, lastDayCurrentMonthStr]);

      const servicesStatsPrevious = await query(`
        SELECT COUNT(*) as total
        FROM service_executions
        WHERE execution_date >= $1::date AND execution_date <= $2::date
      `, [firstDayPreviousMonthStr, lastDayPreviousMonthStr]);

      servicosPrestados = parseInt(servicesStatsCurrent.rows[0]?.total || 0);
      servicosPrestadosAnterior = parseInt(servicesStatsPrevious.rows[0]?.total || 0);
      
      // Calcular variação percentual
      if (servicosPrestadosAnterior > 0) {
        variacaoServicos = ((servicosPrestados - servicosPrestadosAnterior) / servicosPrestadosAnterior * 100).toFixed(1);
      } else if (servicosPrestados > 0) {
        variacaoServicos = '100.0';
      }
    } catch (err) {
      console.warn('Tabela service_executions não encontrada ou erro ao buscar serviços prestados:', err.message);
      // Se a tabela não existir, usar 0
    }

    // 3. RECEITA MENSAL - SUM real de value de service_executions no mês atual
    let receitaMensal = 0;
    let receitaMensalAnterior = 0;
    let variacaoReceita = '0.0';
    
    try {
      const revenueStatsCurrent = await query(`
        SELECT COALESCE(SUM(value), 0) as receita_mensal
        FROM service_executions
        WHERE execution_date >= $1::date AND execution_date <= $2::date
          AND status IN ('Concluído', 'Concluido')
      `, [firstDayCurrentMonthStr, lastDayCurrentMonthStr]);

      const revenueStatsPrevious = await query(`
        SELECT COALESCE(SUM(value), 0) as receita_mensal
        FROM service_executions
        WHERE execution_date >= $1::date AND execution_date <= $2::date
          AND status IN ('Concluído', 'Concluido')
      `, [firstDayPreviousMonthStr, lastDayPreviousMonthStr]);

      receitaMensal = parseFloat(revenueStatsCurrent.rows[0]?.receita_mensal || 0);
      receitaMensalAnterior = parseFloat(revenueStatsPrevious.rows[0]?.receita_mensal || 0);
      
      // Calcular variação percentual
      if (receitaMensalAnterior > 0) {
        variacaoReceita = ((receitaMensal - receitaMensalAnterior) / receitaMensalAnterior * 100).toFixed(1);
      } else if (receitaMensal > 0) {
        variacaoReceita = '100.0';
      }
    } catch (err) {
      console.warn('Erro ao buscar receita mensal:', err.message);
      // Se a tabela não existir, usar 0
    }

    // Agendamentos removidos - não é mais necessário buscar

    // 5. ATIVIDADES RECENTES - Dados reais de service_executions e clients
    let recentActivities = { rows: [] };
    
    try {
      recentActivities = await query(`
        SELECT 
          CASE 
            WHEN se.status = 'Concluído' OR se.status = 'Concluido' THEN 
              'Serviço concluído: ' || COALESCE(s.nome, 'Serviço') || ' - ' || COALESCE(c.nome, 'Cliente')
            WHEN se.status = 'Em Andamento' THEN 
              'Serviço em andamento: ' || COALESCE(s.nome, 'Serviço') || ' - ' || COALESCE(c.nome, 'Cliente')
            WHEN se.status = 'Pendente' THEN 
              'Novo serviço pendente: ' || COALESCE(s.nome, 'Serviço') || ' - ' || COALESCE(c.nome, 'Cliente')
            ELSE 
              'Atividade: ' || COALESCE(c.nome, 'Cliente')
          END as message,
          CASE 
            WHEN se.status = 'Concluído' OR se.status = 'Concluido' THEN 'success'
            WHEN se.status = 'Em Andamento' THEN 'info'
            WHEN se.status = 'Pendente' THEN 'warning'
            ELSE 'info'
          END as type,
          se.created_at
        FROM service_executions se
        LEFT JOIN clients c ON se.client_id::text = c.id::text
        LEFT JOIN services s ON se.service_id::text = s.id::text
        ORDER BY se.created_at DESC
        LIMIT 4
      `);
    } catch (err) {
      console.warn('Erro ao buscar atividades recentes de serviços:', err.message);
    }

    // Se não houver atividades de serviços, buscar atividades de clientes
    if (!recentActivities.rows || recentActivities.rows.length === 0) {
      try {
        const clientActivities = await query(`
          SELECT 
            'Novo cliente cadastrado: ' || nome as message,
            'success' as type,
            created_at
          FROM clients
          ORDER BY created_at DESC
          LIMIT 4
        `);
        recentActivities.rows = clientActivities.rows || [];
      } catch (err) {
        console.warn('Erro ao buscar atividades de clientes:', err.message);
        recentActivities.rows = [];
      }
    }

    // Próximos Prazos removidos - não é mais necessário buscar

    return {
      stats: {
        clientesAtivos,
        servicosPrestados,
        receitaMensal
      },
      variacoes: {
        clientesAtivos: parseFloat(variacaoClientes),
        servicosPrestados: parseFloat(variacaoServicos),
        receitaMensal: parseFloat(variacaoReceita)
      },
      recentActivities: (recentActivities.rows || []).map(activity => ({
        message: activity.message,
        type: activity.type,
        time: formatTimeAgo(activity.created_at)
      }))
    };
  } catch (error) {
    console.error('Erro no serviço do dashboard:', error);
    throw error;
  }
}

// Função auxiliar para formatar tempo
function formatTimeAgo(date) {
  const now = new Date();
  const diff = now - new Date(date);
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  
  if (minutes < 60) {
    return `${minutes} min atrás`;
  } else if (hours < 24) {
    return `${hours}h atrás`;
  } else {
    const days = Math.floor(hours / 24);
    return `${days} dias atrás`;
  }
}

// Função auxiliar para formatar data
function formatDate(date) {
  return new Date(date).toLocaleDateString('pt-BR');
}
