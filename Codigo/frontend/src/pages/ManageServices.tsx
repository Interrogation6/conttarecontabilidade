import React, { useEffect, useState } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit, Trash2, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { servicesApi, Service as ApiService, CreateServiceData } from "@/services/api";

type Service = ApiService;

const ManageServices = () => {
  const { toast } = useToast();
  const [services, setServices] = useState<Service[]>([]);
  const [userRole, setUserRole] = useState<string>("");

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    price: 0,
    status: "Ativo" as "Ativo" | "Inativo",
    duration: ""
  });

  // Verificar se o usuário é administrador
  const isAdmin = userRole === "administrador";

  async function fetchServices() {
    try {
      const data = await servicesApi.list();
      setServices(data);
    } catch (err: any) {
      console.warn('Erro ao buscar serviços:', err);
      setServices([]);
      
      // Verificar se é erro de autorização (403) ou conectividade
      if (err.message?.includes('403:') || err.message?.includes('Acesso negado')) {
        // Para clientes e funcionários, não mostrar erro de permissão, apenas carregar lista vazia
        if (isAdmin) {
          toast({
            title: "Acesso Negado",
            description: "Você não tem permissão para acessar a área de serviços. Apenas administradores e funcionários podem gerenciar serviços.",
            variant: "destructive"
          });
        }
      } else if (err.message?.includes('Failed to fetch') || err.message?.includes('NetworkError')) {
        toast({
          title: "Erro de Conectividade",
          description: "Backend não está rodando. Inicie o servidor com 'npm run dev:backend'",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Erro",
          description: err.message || "Erro ao buscar serviços",
          variant: "destructive"
        });
      }
    }
  }

  useEffect(() => {
    // Obter o role do usuário do localStorage
    const role = localStorage.getItem('auth_role') || '';
    setUserRole(role);
    fetchServices();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingService) {
        await servicesApi.update(String(editingService.id), formData as Partial<CreateServiceData>);
        toast({ title: "Serviço atualizado!", description: "O serviço foi atualizado com sucesso." });
      } else {
        await servicesApi.create(formData as CreateServiceData);
        toast({ title: "Serviço adicionado!", description: "Novo serviço foi adicionado com sucesso." });
      }
      await fetchServices();
    } catch (err: any) {
      console.error('Erro ao salvar serviço:', err);
      
      // Verificar se é erro de autorização (403) ou conectividade
      if (err.message?.includes('403:') || err.message?.includes('Acesso negado')) {
        toast({
          title: "Acesso Negado",
          description: "Você não tem permissão para gerenciar serviços. Apenas administradores e funcionários podem realizar esta ação.",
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
          description: err.message || "Não foi possível salvar o serviço", 
          variant: "destructive" 
        });
      }
    }

    setIsDialogOpen(false);
    setEditingService(null);
    setFormData({ name: "", description: "", category: "", price: 0, status: "Ativo", duration: "" });
  };

  const handleEdit = (service: Service) => {
    setEditingService(service);
    setFormData({
      name: service.name,
      description: service.description,
      category: service.category,
      price: service.price,
      status: service.status,
      duration: service.duration
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await servicesApi.delete(id);
      toast({ 
        title: "Serviço removido!", 
        description: "O serviço foi removido com sucesso.", 
        variant: "destructive" });
      await fetchServices();
    } catch (err: any) {
      console.error('Erro ao remover serviço:', err);
      
      // Verificar se é erro de autorização (403) ou conectividade
      if (err.message?.includes('403:') || err.message?.includes('Acesso negado')) {
        toast({
          title: "Acesso Negado",
          description: "Você não tem permissão para remover serviços. Apenas administradores e funcionários podem realizar esta ação.",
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
          description: err.message || "Não foi possível remover o serviço", 
          variant: "destructive" 
        });
      }
    }
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              {isAdmin ? "Gerenciar Serviços" : "Serviços"}
            </h1>
            <p className="text-muted-foreground">
              {isAdmin 
                ? "Gerencie os serviços oferecidos pelo escritório" 
                : "Visualize os serviços oferecidos pelo escritório"
              }
            </p>
          </div>
          
          {isAdmin && (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  className="gap-2"
                  onClick={() => {
                    setEditingService(null);
                    setFormData({ name: "", description: "", category: "", price: 0, status: "Ativo", duration: "" });
                  }}
                >
                  <Plus className="w-4 h-4" />
                  Novo Serviço
                </Button>
              </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingService ? "Editar Serviço" : "Novo Serviço"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="name">Nome do Serviço</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="description">Descrição</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="category">Categoria</Label>
                    <Select value={formData.category} onValueChange={(value) => setFormData({...formData, category: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a categoria" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Contabilidade">Contabilidade</SelectItem>
                        <SelectItem value="Fiscal">Fiscal</SelectItem>
                        <SelectItem value="Trabalhista">Trabalhista</SelectItem>
                        <SelectItem value="Consultoria">Consultoria</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="price">Preço (R$)</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value)})}
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="duration">Duração</Label>
                    <Select value={formData.duration} onValueChange={(value) => setFormData({...formData, duration: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a duração" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Por hora">Por hora</SelectItem>
                        <SelectItem value="Mensal">Mensal</SelectItem>
                        <SelectItem value="Anual">Anual</SelectItem>
                        <SelectItem value="Único">Único</SelectItem>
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
                </div>
                <Button type="submit" className="w-full">
                  {editingService ? "Atualizar" : "Adicionar"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Lista de Serviços</CardTitle>
            <CardDescription>
              {services.length} serviço(s) cadastrado(s)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Preço</TableHead>
                  <TableHead>Duração</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>{isAdmin ? "Ações" : "Visualizar"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {services.map((service) => (
                  <TableRow key={service.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{service.name}</div>
                        <div className="text-sm text-muted-foreground">{service.description}</div>
                      </div>
                    </TableCell>
                    <TableCell>{service.category}</TableCell>
                    <TableCell>R$ {service.price.toFixed(2)}</TableCell>
                    <TableCell>{service.duration}</TableCell>
                    <TableCell>
                      <Badge variant={service.status === "Ativo" ? "default" : "secondary"}>
                        {service.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {isAdmin ? (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEdit(service)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDelete(String(service.id))}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              // Para clientes e funcionários, apenas mostrar detalhes
                              toast({
                                title: "Detalhes do Serviço",
                                description: `${service.name} - ${service.description}`,
                              });
                            }}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        )}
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

export default  ManageServices;