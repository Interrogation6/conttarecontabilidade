const API_BASE_URL = '/api';

function getAuthHeaders() {
  const token = localStorage.getItem('auth_token');
  return token
    ? { Authorization: `Bearer ${token}` }
    : {};
}

const baseJsonHeaders = {
  'Content-Type': 'application/json',
};

const apiHeaders = {
  ...baseJsonHeaders,
  ...getAuthHeaders(),
};

export const authApi = {
  async login(payload: { login: string; senha: string }): Promise<{ token: string; role: string; login: string }> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: baseJsonHeaders,
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro no login' }));
      throw new Error(error.message || 'Erro no login');
    }
    return response.json();
  },
};

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  status: "ativo" | "inativo" | "pendente";
  type: "fisica" | "juridica";
  cpf?: string;
  cnpj?: string;
}

export interface CreateClientData {
  name: string;
  email: string;
  phone: string;
  company?: string;
  type: "fisica" | "juridica";
  cpf?: string;
  cnpj?: string;
  status: "ativo" | "inativo" | "pendente";
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: "Ativo" | "Inativo";
  hire_date: string;
  created_at: string;
  updated_at: string;
}

export interface CreateEmployeeData {
  name: string;
  email: string;
  role: string;
  department: string;
  status?: "Ativo" | "Inativo";
  hire_date?: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  status: "Ativo" | "Inativo";
  duration: string;
}

export interface CreateServiceData {
  name: string;
  description: string;
  category: string;
  price: number;
  status: "Ativo" | "Inativo";
  duration: string;
}

export interface News {
  //const query = `SELECT id, title, summary, content, category, date, author, link, featured FROM news ORDER BY date DESC`;
  id: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  date: string;
  author: string;
  link: string;
  featured: boolean;
}

export const clientsApi = {
  // Listar todos os clientes
  async list(): Promise<Client[]> {
    const response = await fetch(`${API_BASE_URL}/clients`, {
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao buscar clientes' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },

  // Buscar cliente por ID
  async getById(id: string): Promise<Client> {
    const response = await fetch(`${API_BASE_URL}/clients/${id}`, {
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao buscar cliente' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },

  // Criar novo cliente
  async create(data: CreateClientData): Promise<Client> {
    const response = await fetch(`${API_BASE_URL}/clients`, {
      method: 'POST',
      headers: { ...baseJsonHeaders, ...getAuthHeaders() },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao criar cliente' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },

  // Atualizar cliente
  async update(id: string, data: Partial<CreateClientData>): Promise<Client> {
    const response = await fetch(`${API_BASE_URL}/clients/${id}`, {
      method: 'PUT',
      headers: { ...baseJsonHeaders, ...getAuthHeaders() },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao atualizar cliente' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },

  // Deletar cliente
  async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/clients/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao deletar cliente' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
  },

  // Verificar saúde da API
  async health(): Promise<{ ok: boolean }> {
    const response = await fetch(`${API_BASE_URL}/health`);
    
    if (!response.ok) {
      throw new Error('API não está respondendo');
    }
    
    return response.json();
  },

  // Aprovar cliente (apenas admin)
  async approve(id: string): Promise<{ message: string; client: Client }> {
    const response = await fetch(`${API_BASE_URL}/clients/${id}/approve`, {
      method: 'PATCH',
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao aprovar cliente' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },

  // Rejeitar cliente (apenas admin)
  async reject(id: string): Promise<{ message: string; client: Client }> {
    const response = await fetch(`${API_BASE_URL}/clients/${id}/reject`, {
      method: 'PATCH',
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao rejeitar cliente' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },
};

export const servicesApi = {
  // Listar todos os serviços
  async list(): Promise<Service[]> {
    const response = await fetch(`${API_BASE_URL}/services`, {
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao buscar serviços' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },

  // Buscar serviço por ID
  async getById(id: string): Promise<Service> {
    const response = await fetch(`${API_BASE_URL}/services/${id}`, {
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao buscar serviço' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },

  // Criar novo serviço
  async create(data: CreateServiceData): Promise<Service> {
    const response = await fetch(`${API_BASE_URL}/services`, {
      method: 'POST',
      headers: { ...baseJsonHeaders, ...getAuthHeaders() },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao criar serviço' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },

  // Atualizar serviço
  async update(id: string, data: Partial<CreateServiceData>): Promise<Service> {
    const response = await fetch(`${API_BASE_URL}/services/${id}`, {
      method: 'PUT',
      headers: { ...baseJsonHeaders, ...getAuthHeaders() },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao atualizar serviço' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },

  // Deletar serviço
  async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/services/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao deletar serviço' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
  },
};

export const employeesApi = {
  // Listar todos os funcionários
  async list(): Promise<Employee[]> {
    const response = await fetch(`${API_BASE_URL}/employees`, {
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao buscar funcionários' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },

  // Buscar funcionário por ID
  async getById(id: string): Promise<Employee> {
    const response = await fetch(`${API_BASE_URL}/employees/${id}`, {
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao buscar funcionário' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },

  // Criar funcionário
  async create(data: CreateEmployeeData): Promise<Employee> {
    const response = await fetch(`${API_BASE_URL}/employees`, {
      method: 'POST',
      headers: { ...baseJsonHeaders, ...getAuthHeaders() },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao criar funcionário' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },

  // Atualizar funcionário
  async update(id: string, data: Partial<CreateEmployeeData>): Promise<Employee> {
    const response = await fetch(`${API_BASE_URL}/employees/${id}`, {
      method: 'PUT',
      headers: { ...baseJsonHeaders, ...getAuthHeaders() },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao atualizar funcionário' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },

  // Deletar funcionário
  async remove(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/employees/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao deletar funcionário' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
  },

  // Listar departamentos
  async getDepartments(): Promise<string[]> {
    const response = await fetch(`${API_BASE_URL}/employees/departments`, {
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao buscar departamentos' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },

  // Listar cargos
  async getRoles(): Promise<string[]> {
    const response = await fetch(`${API_BASE_URL}/employees/roles`, {
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao buscar cargos' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },

  // Buscar estatísticas
  async getStats(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/employees/stats`, {
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao buscar estatísticas' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },
};

export interface NewsFilters {
  categoria?: string; // fiscal, trabalhista, contabil, geral, all
  termo?: string; // Termo de busca
  idioma?: string; // pt, en, etc. - padrão: pt
  page?: number; // Número da página - padrão: 1
  pageSize?: number; // Itens por página - padrão: 10
  topHeadlines?: boolean; // Se true, busca apenas top headlines
}

export interface NewsResponse {
  data: News[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
}

export const newsApi = {
  /**
   * Lista todas as notícias com suporte a filtros e paginação
   * 
   * @param filters - Filtros de busca (opcional)
   * @returns Promise com dados das notícias e informações de paginação
   */
  async list(filters: NewsFilters = {}): Promise<NewsResponse> {
    const queryParams = new URLSearchParams();
    
    if (filters.categoria) queryParams.append('categoria', filters.categoria);
    if (filters.termo) queryParams.append('termo', filters.termo);
    if (filters.idioma) queryParams.append('idioma', filters.idioma);
    if (filters.page) queryParams.append('page', filters.page.toString());
    if (filters.pageSize) queryParams.append('pageSize', filters.pageSize.toString());
    if (filters.topHeadlines) queryParams.append('topHeadlines', 'true');

    const queryString = queryParams.toString();
    const url = `${API_BASE_URL}/news${queryString ? `?${queryString}` : ''}`;
    
    const response = await fetch(url, {
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao buscar notícias' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },

  /**
   * Busca top headlines
   * 
   * @param filters - Filtros de busca (opcional)
   * @returns Promise com dados das notícias e informações de paginação
   */
  async getTopHeadlines(filters: Omit<NewsFilters, 'termo' | 'topHeadlines'> = {}): Promise<NewsResponse> {
    const queryParams = new URLSearchParams();
    
    if (filters.categoria) queryParams.append('categoria', filters.categoria);
    if (filters.idioma) queryParams.append('idioma', filters.idioma);
    if (filters.page) queryParams.append('page', filters.page.toString());
    if (filters.pageSize) queryParams.append('pageSize', filters.pageSize.toString());

    const queryString = queryParams.toString();
    const url = `${API_BASE_URL}/news/headlines${queryString ? `?${queryString}` : ''}`;
    
    const response = await fetch(url, {
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao buscar top headlines' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },

  /**
   * Busca notícias por termo de pesquisa
   * 
   * @param termo - Termo de busca (obrigatório)
   * @param filters - Filtros adicionais (opcional)
   * @returns Promise com dados das notícias e informações de paginação
   */
  async search(termo: string, filters: Omit<NewsFilters, 'termo' | 'topHeadlines'> = {}): Promise<NewsResponse> {
    if (!termo || termo.trim() === '') {
      throw new Error('Termo de busca é obrigatório');
    }

    const queryParams = new URLSearchParams();
    queryParams.append('termo', termo);
    
    if (filters.categoria) queryParams.append('categoria', filters.categoria);
    if (filters.idioma) queryParams.append('idioma', filters.idioma);
    if (filters.page) queryParams.append('page', filters.page.toString());
    if (filters.pageSize) queryParams.append('pageSize', filters.pageSize.toString());

    const url = `${API_BASE_URL}/news/search?${queryParams.toString()}`;
    
    const response = await fetch(url, {
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao buscar notícias' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  }
}

// Interface para dados do dashboard
export interface DashboardStats {
  clientesAtivos: number;
  servicosPrestados: number;
  receitaMensal: number;
}

export interface DashboardVariations {
  clientesAtivos: number;
  servicosPrestados: number;
  receitaMensal: number;
}

export interface DashboardActivity {
  message: string;
  type: 'success' | 'warning' | 'info';
  time: string;
}

export interface DashboardDeadline {
  task: string;
  date: string;
  priority: 'alta' | 'média' | 'baixa';
}

export interface DashboardData {
  stats: DashboardStats;
  variacoes: DashboardVariations;
  recentActivities: DashboardActivity[];
}

export const dashboardApi = {
  // Buscar dados do dashboard
  async getStats(): Promise<DashboardData> {
    const response = await fetch(`${API_BASE_URL}/dashboard/stats`, {
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao buscar dados do dashboard' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },
};

// Interfaces para relatórios
export interface ServiceExecution {
  id: string;
  client: string;
  service: string;
  value: number;
  date: string;
  status: "Pendente" | "Em Andamento" | "Concluído" | "Cancelado";
  employee: string;
  clientEmail?: string;
  clientPhone?: string;
  employeeRole?: string;
  serviceCategory?: string;
  serviceDescription?: string;
  startDate?: string;
  endDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceExecutionSummary {
  totalServices: number;
  concludedServices: number;
  inProgressServices: number;
  pendingServices: number;
  totalValue: number;
  concludedValue: number;
}

export interface ServiceExecutionFilters {
  client?: string;
  service?: string;
  status?: string;
  employee?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface TopService {
  serviceName: string;
  serviceCategory: string;
  executionCount: number;
  totalRevenue: number;
}

export interface TopEmployee {
  employeeName: string;
  employeeRole: string;
  servicesCount: number;
  totalRevenue: number;
}

export const reportsApi = {
  // Buscar execuções de serviços com filtros
  async getServiceExecutions(filters: ServiceExecutionFilters = {}): Promise<ServiceExecution[]> {
    const queryParams = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        queryParams.append(key, value.toString());
      }
    });

    const response = await fetch(`${API_BASE_URL}/reports/service-executions?${queryParams}`, {
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao buscar execuções de serviços' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    const result = await response.json();
    return result.data || [];
  },

  // Buscar resumo das execuções
  async getServiceExecutionsSummary(filters: ServiceExecutionFilters = {}): Promise<ServiceExecutionSummary> {
    const queryParams = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        queryParams.append(key, value.toString());
      }
    });

    const response = await fetch(`${API_BASE_URL}/reports/service-executions/summary?${queryParams}`, {
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao buscar resumo das execuções' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    const result = await response.json();
    return result.data;
  },

  // Buscar execuções por período
  async getServiceExecutionsByPeriod(period: 'week' | 'month' | 'year' = 'month'): Promise<any[]> {
    const response = await fetch(`${API_BASE_URL}/reports/service-executions/period?period=${period}`, {
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao buscar execuções por período' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    const result = await response.json();
    return result.data || [];
  },

  // Buscar serviços mais executados
  async getTopServices(limit: number = 10): Promise<TopService[]> {
    const response = await fetch(`${API_BASE_URL}/reports/top-services?limit=${limit}`, {
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao buscar top serviços' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    const result = await response.json();
    return result.data || [];
  },

  // Buscar funcionários com mais serviços
  async getTopEmployees(limit: number = 10): Promise<TopEmployee[]> {
    const response = await fetch(`${API_BASE_URL}/reports/top-employees?limit=${limit}`, {
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao buscar top funcionários' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    const result = await response.json();
    return result.data || [];
  },

  // Exportar execuções para CSV
  async exportServiceExecutions(filters: ServiceExecutionFilters = {}): Promise<Blob> {
    const queryParams = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        queryParams.append(key, value.toString());
      }
    });

    const response = await fetch(`${API_BASE_URL}/reports/export?${queryParams}`, {
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.text().catch(() => 'Erro ao exportar execuções');
      throw new Error(`${response.status}: ${error}`);
    }
    
    return response.blob();
  },
};

// Interfaces para agendamentos
export interface Appointment {
  id: string;
  clientId: string;
  titulo: string;
  descricao: string;
  data_agendamento: string; // ISO date string with time
  duracao_minutos: number; // minutes
  status: "pendente" | "concluido" | "cancelado";
  created_at: string;
  updated_at: string;
}

export interface AppointmentFilters {
  status?: "pendente" | "concluido" | "cancelado" | "";
  clientId?: string;
  startDate?: string;
  endDate?: string;
}

export const appointmentsApi = {
  // Listar todos os agendamentos
  async list(filters: AppointmentFilters = {}): Promise<Appointment[]> {
    const queryParams = new URLSearchParams();
    
    if (filters.status) queryParams.append('status', filters.status);
    if (filters.clientId) queryParams.append('clientId', filters.clientId);
    if (filters.startDate) queryParams.append('startDate', filters.startDate);
    if (filters.endDate) queryParams.append('endDate', filters.endDate);

    try {
      const response = await fetch(`${API_BASE_URL}/appointments?${queryParams}`, {
        headers: { ...getAuthHeaders() },
      });
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Erro ao buscar agendamentos' }));
        throw new Error(`${response.status}: ${error.message}`);
      }
      
      return response.json();
    } catch (error: any) {
      console.error('Erro ao buscar agendamentos:', error);
      throw error;
    }
  },

  // Buscar agendamento por ID
  async getById(id: string): Promise<Appointment> {
    const response = await fetch(`${API_BASE_URL}/appointments/${id}`, {
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Agendamento não encontrado');
      }
      const error = await response.json().catch(() => ({ message: 'Erro ao buscar agendamento' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },

  // Criar novo agendamento
  async create(data: Partial<Appointment>): Promise<Appointment> {
    const response = await fetch(`${API_BASE_URL}/appointments`, {
      method: 'POST',
      headers: { ...baseJsonHeaders, ...getAuthHeaders() },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao criar agendamento' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },

  // Atualizar agendamento
  async update(id: string, data: Partial<Appointment>): Promise<Appointment> {
    const response = await fetch(`${API_BASE_URL}/appointments/${id}`, {
      method: 'PUT',
      headers: { ...baseJsonHeaders, ...getAuthHeaders() },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao atualizar agendamento' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },

  // Deletar agendamento
  async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/appointments/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao deletar agendamento' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
  },

  // Atualizar status do agendamento
  async updateStatus(id: string, status: Appointment["status"]): Promise<{ message: string; appointment: Appointment }> {
    const response = await fetch(`${API_BASE_URL}/appointments/${id}/status`, {
      method: 'PATCH',
      headers: { ...baseJsonHeaders, ...getAuthHeaders() },
      body: JSON.stringify({ status }),
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao atualizar status' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },

  // Obter agendamentos de um cliente
  async getClientAppointments(clientId: string): Promise<Appointment[]> {
    const response = await fetch(
      `${API_BASE_URL}/appointments/client/${clientId}`,
      {
        headers: { ...getAuthHeaders() },
      }
    );
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao buscar agendamentos do cliente' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },

  // Obter agendamentos de uma data específica
  async getAppointmentsByDate(data: string): Promise<Appointment[]> {
    const response = await fetch(
      `${API_BASE_URL}/appointments/date/${data}`,
      {
        headers: { ...getAuthHeaders() },
      }
    );
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erro ao buscar agendamentos' }));
      throw new Error(`${response.status}: ${error.message}`);
    }
    
    return response.json();
  },
};

