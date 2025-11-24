import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { FileText, Download, Calendar as CalendarIcon, Filter, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { reportsApi, ServiceExecution, ServiceExecutionSummary, ServiceExecutionFilters } from "@/services/api";

const Reports = () => {
  const [reports, setReports] = useState<ServiceExecution[]>([]);
  const [summary, setSummary] = useState<ServiceExecutionSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<ServiceExecutionFilters>({
    client: "",
    service: "",
    status: "",
    employee: "",
    dateFrom: undefined,
    dateTo: undefined
  });

  // Carregar dados iniciais
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [reportsData, summaryData] = await Promise.all([
        reportsApi.getServiceExecutions(filters),
        reportsApi.getServiceExecutionsSummary(filters)
      ]);
      
      setReports(reportsData);
      setSummary(summaryData);
    } catch (err) {
      console.error('Erro ao carregar dados:', err);
      setError(err instanceof Error ? err.message : 'Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [reportsData, summaryData] = await Promise.all([
        reportsApi.getServiceExecutions(filters),
        reportsApi.getServiceExecutionsSummary(filters)
      ]);
      
      setReports(reportsData);
      setSummary(summaryData);
    } catch (err) {
      console.error('Erro ao aplicar filtros:', err);
      setError(err instanceof Error ? err.message : 'Erro ao aplicar filtros');
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setFilters({
      client: "",
      service: "",
      status: "",
      employee: "",
      dateFrom: undefined,
      dateTo: undefined
    });
    // Recarregar dados sem filtros
    setTimeout(() => {
      loadData();
    }, 100);
  };

  const exportReport = async () => {
    try {
      setLoading(true);
      const blob = await reportsApi.exportServiceExecutions(filters);
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `relatorio-servicos-${format(new Date(), 'yyyy-MM-dd')}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Erro ao exportar relatório:', err);
      setError(err instanceof Error ? err.message : 'Erro ao exportar relatório');
    } finally {
      setLoading(false);
    }
  };

  const totalValue = summary?.totalValue || 0;
  const concludedServices = summary?.concludedServices || 0;

  if (loading && reports.length === 0) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="flex items-center gap-2">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span>Carregando relatórios...</span>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <p className="text-red-500 mb-4">Erro ao carregar dados: {error}</p>
              <Button onClick={loadData}>Tentar novamente</Button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Relatórios de Serviços</h1>
            <p className="text-muted-foreground">Análise detalhada dos serviços prestados</p>
          </div>
          
          <Button onClick={exportReport} className="gap-2" disabled={loading}>
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            Exportar CSV
          </Button>
        </div>

        {/* Filtros */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Filtros
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-4">
              <div>
                <Label htmlFor="client">Cliente</Label>
                <Input
                  id="client"
                  placeholder="Nome do cliente"
                  value={filters.client || ""}
                  onChange={(e) => setFilters({...filters, client: e.target.value})}
                />
              </div>
              
              <div>
                <Label htmlFor="service">Serviço</Label>
                <Input
                  id="service"
                  placeholder="Nome do serviço"
                  value={filters.service || ""}
                  onChange={(e) => setFilters({...filters, service: e.target.value})}
                />
              </div>
              
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={filters.status || "todos"} onValueChange={(value) => setFilters({...filters, status: value === "todos" ? "" : value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos</SelectItem>
                    <SelectItem value="Concluído">Concluído</SelectItem>
                    <SelectItem value="Em Andamento">Em Andamento</SelectItem>
                    <SelectItem value="Pendente">Pendente</SelectItem>
                    <SelectItem value="Cancelado">Cancelado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="employee">Funcionário</Label>
                <Input
                  id="employee"
                  placeholder="Nome do funcionário"
                  value={filters.employee || ""}
                  onChange={(e) => setFilters({...filters, employee: e.target.value})}
                />
              </div>
              
              <div>
                <Label>Data Inicial</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left font-normal">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {filters.dateFrom ? format(filters.dateFrom, "PPP", { locale: ptBR }) : "Selecionar"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={filters.dateFrom}
                      onSelect={(date) => setFilters({...filters, dateFrom: date})}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              
              <div>
                <Label>Data Final</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left font-normal">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {filters.dateTo ? format(filters.dateTo, "PPP", { locale: ptBR }) : "Selecionar"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={filters.dateTo}
                      onSelect={(date) => setFilters({...filters, dateTo: date})}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button onClick={applyFilters} disabled={loading}>
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                Aplicar Filtros
              </Button>
              <Button variant="outline" onClick={clearFilters} disabled={loading}>
                Limpar
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Resumo */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Serviços</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary?.totalServices || 0}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Serviços Concluídos</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{concludedServices}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">R$ {totalValue.toFixed(2)}</div>
            </CardContent>
          </Card>
        </div>

        {/* Tabela de Relatórios */}
        <Card>
          <CardHeader>
            <CardTitle>Detalhamento dos Serviços</CardTitle>
            <CardDescription>
              {reports.length} serviço(s) encontrado(s)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center h-32">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Carregando dados...</span>
                </div>
              </div>
            ) : reports.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Nenhum serviço encontrado com os filtros aplicados.</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Serviço</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Funcionário</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reports.map((report) => (
                    <TableRow key={report.id}>
                      <TableCell className="font-medium">{report.client}</TableCell>
                      <TableCell>{report.service}</TableCell>
                      <TableCell>R$ {report.value.toFixed(2)}</TableCell>
                      <TableCell>{new Date(report.date).toLocaleDateString('pt-BR')}</TableCell>
                      <TableCell>
                        <Badge 
                          variant={
                            report.status === "Concluído" ? "default" : 
                            report.status === "Em Andamento" ? "secondary" : 
                            "destructive"
                          }
                        >
                          {report.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{report.employee}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Reports;