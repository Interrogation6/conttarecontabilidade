import React, { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, FileText, DollarSign, TrendingUp, AlertTriangle, CheckCircle, Loader2, MessageSquare } from "lucide-react";
import { SEO } from "@/components/SEO";
import { useNavigate } from "react-router-dom";
import { dashboardApi, type DashboardData } from "@/services/api";
import { toast } from "sonner";
import heroImage from "@/assets/hero-accounting.jpg";

const Dashboard = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  // Buscar dados do dashboard
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const data = await dashboardApi.getStats();
      setDashboardData(data);
    } catch (error: any) {
      console.error('Erro ao buscar dados do dashboard:', error);
      
      // Se for erro 401 (não autenticado), redirecionar para login
      if (error?.message?.includes('401') || error?.message?.includes('Token')) {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_role');
        localStorage.removeItem('auth_login');
        navigate('/login');
        toast.error('Sessão expirada. Por favor, faça login novamente.');
        return;
      }
      
      toast.error('Erro ao carregar dados do dashboard');
      
      // Fallback apenas com zeros em caso de erro
      setDashboardData({
        stats: {
          clientesAtivos: 0,
          servicosPrestados: 0,
          receitaMensal: 0
        },
        variacoes: {
          clientesAtivos: 0,
          servicosPrestados: 0,
          receitaMensal: 0
        },
        recentActivities: []
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Buscar dados do dashboard (a autenticação já é verificada pelo ProtectedRoute na rota)
    fetchDashboardData();
  }, []);

  // Função para formatar variação percentual
  const formatVariation = (variation: number): string => {
    const sign = variation >= 0 ? '+' : '';
    return `${sign}${variation.toFixed(1)}%`;
  };

  // Usar dados reais do banco de dados
  const stats = dashboardData ? [
    {
      title: "Clientes Ativos",
      value: dashboardData.stats.clientesAtivos.toString(),
      change: formatVariation(dashboardData.variacoes.clientesAtivos),
      icon: Users,
      color: "text-primary"
    }, {
      title: "Serviços Prestados",
      value: dashboardData.stats.servicosPrestados.toString(),
      change: formatVariation(dashboardData.variacoes.servicosPrestados),
      icon: FileText,
      color: "text-secondary"
    }, {
      title: "Receita Mensal",
      value: `R$ ${dashboardData.stats.receitaMensal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      change: formatVariation(dashboardData.variacoes.receitaMensal),
      icon: DollarSign,
      color: "text-success"
    }
  ] : [];

  const recentActivities = dashboardData?.recentActivities || [];

  // Funções de navegação
  const handleNewClient = () => {
    navigate('/manage-clients');
  };

  const handleGenerateReport = () => {
    navigate('/reports');
  };


  const handleCalculateTax = () => {
    navigate('/calculators');
  };

  const handleOpenChatbot = () => {
    navigate('/chatbot');
  };

  if (loading) {
    return (
      <Layout>
        <SEO 
          title="Dashboard - Conttare Contabilidade"
          description="Painel administrativo do sistema Conttare Contabilidade. Visualize estatísticas, atividades recentes e gerencie seu escritório contábil."
          keywords="dashboard contábil, painel administrativo, gestão contábil, estatísticas financeiras"
        />
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center space-y-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Carregando dados do dashboard...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO 
        title="Dashboard - Conttare Contabilidade"
        description="Painel administrativo do sistema Conttare Contabilidade. Visualize estatísticas, atividades recentes e gerencie seu escritório contábil."
        keywords="dashboard contábil, painel administrativo, gestão contábil, estatísticas financeiras"
      />
      <div className="space-y-8 pb-16">
        {/* Hero Section */}
        <section className="relative h-64 sm:h-80 lg:h-96 flex items-center justify-center text-white overflow-hidden rounded-b-3xl" style={{
        backgroundImage: `linear-gradient(rgba(46, 125, 50, 0.8), rgba(46, 125, 50, 0.9)), url(${heroImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}>
          <div className="text-center space-y-3 sm:space-y-4 relative z-10 px-4 animate-fade-in">
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-6xl font-heading font-bold">Conttare Contabilidade</h1>
            <p className="text-sm sm:text-base md:text-xl lg:text-2xl opacity-90 max-w-2xl mx-auto">
              Seu sistema completo de gestão contábil e tributária
            </p>
            <Button size="lg" variant="secondary" className="mt-4 text-sm sm:text-base">
              Começar Agora
            </Button>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          {/* Stats Cards */}
          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-4 sm:mb-6">Visão Geral</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {stats.length > 0 ? stats.map((stat, index) => {
              const Icon = stat.icon;
              const isRevenue = stat.title.toLowerCase().includes("receita");
              const iconColor = isRevenue ? "text-success" : "text-primary";
              const changePositive = stat.change.trim().startsWith("+");
              const changeColor = changePositive ? "text-success" : "text-destructive";
              return <Card key={index} className="bg-card border shadow-card transition-smooth hover:shadow-elevated group animate-slide-up" style={{ animationDelay: `${index * 100}ms` }}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-foreground">{stat.title}</p>
                          <p className="text-3xl md:text-4xl font-bold text-foreground leading-tight">{stat.value}</p>
                          <p className="text-sm text-foreground/80">
                            <span className={`${changeColor} font-semibold`}>{stat.change}</span> desde o mês passado
                          </p>
                        </div>
                        <div className={`${iconColor}`}>
                          <Icon className="w-9 h-9" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>;
            }) : (
              <div className="col-span-3 text-center py-8 text-muted-foreground">
                Nenhum dado disponível no momento.
              </div>
            )}
            </div>
          </section>

          {/* Recent Activities */}
          <section>
            <Card className="bg-card/80 backdrop-blur shadow-card border">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  <span>Atividades Recentes</span>
                </CardTitle>
                <CardDescription>Últimas atividades do sistema</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {recentActivities.length > 0 ? recentActivities.map((activity, index) => <div key={index} className="flex items-start space-x-3 p-3 rounded-lg bg-card/60">
                    <div className="mt-0.5">
                      {activity.type === "success" && <CheckCircle className="w-4 h-4 text-success" />}
                      {activity.type === "warning" && <AlertTriangle className="w-4 h-4 text-orange-400" />}
                      {activity.type === "info" && <FileText className="w-4 h-4 text-primary" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-foreground">{activity.message}</p>
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                  </div>) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>Nenhuma atividade recente</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </section>

          {/* Quick Actions */}
          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-4 sm:mb-6">Ações Rápidas</h2>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <Button 
                variant="outline" 
                className="h-16 sm:h-20 flex-col space-y-1 sm:space-y-2 bg-card text-foreground border shadow-card hover:shadow-elevated hover:bg-card/90 transition-smooth text-xs sm:text-sm"
                onClick={handleNewClient}
              >
                <Users className="w-5 sm:w-6 h-5 sm:h-6 text-primary" />
                <span className="hidden sm:block">Novo Cliente</span>
                <span className="sm:hidden">Cliente</span>
              </Button>
              
              <Button 
                variant="outline" 
                className="h-16 sm:h-20 flex-col space-y-1 sm:space-y-2 bg-card text-foreground border shadow-card hover:shadow-elevated hover:bg-card/90 transition-smooth text-xs sm:text-sm"
                onClick={handleOpenChatbot}
              >
                <MessageSquare className="w-5 sm:w-6 h-5 sm:h-6 text-primary" />
                <span className="hidden sm:block">Chatbot</span>
                <span className="sm:hidden">Chat</span>
              </Button>

              <Button 
                variant="outline" 
                className="h-16 sm:h-20 flex-col space-y-1 sm:space-y-2 bg-card text-foreground border shadow-card hover:shadow-elevated hover:bg-card/90 transition-smooth text-xs sm:text-sm"
                onClick={handleGenerateReport}
              >
                <FileText className="w-5 sm:w-6 h-5 sm:h-6 text-primary" />
                <span className="hidden sm:block">Gerar Relatório</span>
                <span className="sm:hidden">Relatório</span>
              </Button>
              
              <Button 
                variant="outline" 
                className="h-16 sm:h-20 flex-col space-y-1 sm:space-y-2 bg-card text-foreground border shadow-card hover:shadow-elevated hover:bg-card/90 transition-smooth text-xs sm:text-sm"
                onClick={handleCalculateTax}
              >
                <DollarSign className="w-5 sm:w-6 h-5 sm:h-6 text-primary" />
                <span className="hidden sm:block">Calcular Tributos</span>
                <span className="sm:hidden">Tributos</span>
              </Button>
            </div>
          </section>
        </div>
      </div>
    </Layout>
  );
};
export default Dashboard;