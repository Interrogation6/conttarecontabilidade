import { useEffect, useState } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { employeesApi, Employee, CreateEmployeeData } from "@/services/api";

const ManageEmployees = () => {
  const { toast } = useToast();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "",
    department: "",
    status: "Ativo" as "Ativo" | "Inativo"
  });

  async function fetchEmployees() {
    try {
      setLoading(true);
      const data = await employeesApi.list();
      setEmployees(data);
    } catch (err: any) {
      console.warn('Erro ao buscar funcionários:', err);
      setEmployees([]);
      
      // Verificar se é erro de autorização (403) ou conectividade
      if (err.message?.includes('403:') || err.message?.includes('Acesso negado')) {
        toast({
          title: "Acesso Negado",
          description: "Você não tem permissão para acessar a área de funcionários. Apenas administradores podem gerenciar funcionários.",
          variant: "destructive"
        });
      } else if (err.message?.includes('Failed to fetch') || err.message?.includes('NetworkError')) {
        toast({
          title: "Erro de Conectividade",
          description: "Backend não está rodando. Inicie o servidor com 'npm run dev:backend'",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Erro",
          description: err.message || "Erro ao buscar funcionários",
          variant: "destructive"
        });
      }
    } finally {
      setLoading(false);
    }
  }

  async function fetchDepartments() {
    try {
      const data = await employeesApi.getDepartments();
      setDepartments(data);
    } catch (err: any) {
      console.warn('Erro ao buscar departamentos:', err);
      // Não mostrar toast para departamentos, pois é menos crítico
    }
  }

  async function fetchStats() {
    try {
      const data = await employeesApi.getStats();
      setStats(data);
    } catch (err: any) {
      console.warn('Erro ao buscar estatísticas:', err);
      // Não mostrar toast para estatísticas, pois é menos crítico
    }
  }

  useEffect(() => {
    fetchEmployees();
    fetchDepartments();
    fetchStats();
  }, []);

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      role: "",
      department: "",
      status: "Ativo"
    });
    setEditingEmployee(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const employeeData: CreateEmployeeData = {
        ...formData,
        hire_date: new Date().toISOString().split('T')[0]
      };

      if (editingEmployee) {
        await employeesApi.update(editingEmployee.id, employeeData);
        toast({ title: "Sucesso", description: "Funcionário atualizado com sucesso!" });
      } else {
        await employeesApi.create(employeeData);
        toast({ title: "Sucesso", description: "Funcionário criado com sucesso!" });
      }

      await fetchEmployees();
      await fetchDepartments();
      await fetchStats();
      setIsDialogOpen(false);
      resetForm();
    } catch (error: any) {
      // Verificar se é erro de autorização (403) ou conectividade
      if (error.message?.includes('403:') || error.message?.includes('Acesso negado')) {
        toast({
          title: "Acesso Negado",
          description: "Você não tem permissão para gerenciar funcionários. Apenas administradores podem realizar esta ação.",
          variant: "destructive"
        });
      } else if (error.message?.includes('Failed to fetch') || error.message?.includes('NetworkError')) {
        toast({
          title: "Erro de Conectividade",
          description: "Backend não está rodando. Inicie o servidor com 'npm run dev:backend'",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Erro",
          description: error.message || "Erro ao salvar funcionário",
          variant: "destructive"
        });
      }
    }
  };

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    setFormData({
      name: employee.name,
      email: employee.email,
      role: employee.role,
      department: employee.department,
      status: employee.status
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja remover este funcionário?")) return;
    
    try {
      await employeesApi.remove(id);
      toast({ title: "Sucesso", description: "Funcionário removido com sucesso!" });
      await fetchEmployees();
      await fetchStats();
    } catch (error: any) {
      // Verificar se é erro de autorização (403) ou conectividade
      if (error.message?.includes('403:') || error.message?.includes('Acesso negado')) {
        toast({
          title: "Acesso Negado",
          description: "Você não tem permissão para remover funcionários. Apenas administradores podem realizar esta ação.",
          variant: "destructive"
        });
      } else if (error.message?.includes('Failed to fetch') || error.message?.includes('NetworkError')) {
        toast({
          title: "Erro de Conectividade",
          description: "Backend não está rodando. Inicie o servidor com 'npm run dev:backend'",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Erro",
          description: error.message || "Erro ao remover funcionário",
          variant: "destructive"
        });
      }
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p>Carregando funcionários...</p>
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
            <h1 className="text-3xl font-bold text-foreground">Gerenciar Funcionários</h1>
            <p className="text-muted-foreground">Gerencie sua equipe e controle acessos</p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                className="gap-2"
                onClick={resetForm}
              >
                <Plus className="w-4 h-4" />
                Novo Funcionário
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingEmployee ? "Editar Funcionário" : "Novo Funcionário"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="name">Nome</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="role">Cargo</Label>
                  <Input
                    id="role"
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="department">Departamento</Label>
                  <Select value={formData.department} onValueChange={(value) => setFormData({...formData, department: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o departamento" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Contabilidade">Contabilidade</SelectItem>
                      <SelectItem value="Fiscal">Fiscal</SelectItem>
                      <SelectItem value="Trabalhista">Trabalhista</SelectItem>
                      <SelectItem value="Administrativo">Administrativo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select value={formData.status} onValueChange={(value: "Ativo" | "Inativo") => setFormData({...formData, status: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Ativo">Ativo</SelectItem>
                      <SelectItem value="Inativo">Inativo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full">
                  {editingEmployee ? "Atualizar" : "Adicionar"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Estatísticas */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.total}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Ativos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{stats.ativos}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Inativos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-600">{stats.inativos}</div>
              </CardContent>
            </Card>
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Lista de Funcionários</CardTitle>
            <CardDescription>
              {employees.length} funcionário(s) cadastrado(s)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Cargo</TableHead>
                  <TableHead>Departamento</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Data Admissão</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {employees.map((employee) => (
                  <TableRow key={employee.id}>
                    <TableCell className="font-medium">{employee.name}</TableCell>
                    <TableCell>{employee.email}</TableCell>
                    <TableCell>{employee.role}</TableCell>
                    <TableCell>{employee.department}</TableCell>
                    <TableCell>
                      <Badge variant={employee.status === "Ativo" ? "default" : "secondary"}>
                        {employee.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{new Date(employee.hire_date).toLocaleDateString('pt-BR')}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(employee)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete(employee.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default ManageEmployees;