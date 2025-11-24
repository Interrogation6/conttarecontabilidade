import { useState } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, Search, Mail, Phone, Shield, User, Key, Settings } from "lucide-react";

interface Admin {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: "Super Admin" | "Admin" | "Moderador";
  status: "ativo" | "inativo";
  lastLogin: string;
  createdAt: string;
}

const AdminProfile = () => {
  const { toast } = useToast();
  const [admins, setAdmins] = useState<Admin[]>([
    {
      id: 1,
      name: "João Silva",
      email: "joao@conttare.com",
      phone: "(11) 99999-9999",
      role: "Super Admin",
      status: "ativo",
      lastLogin: "2024-01-15 14:30",
      createdAt: "2024-01-01"
    },
    {
      id: 2,
      name: "Maria Santos",
      email: "maria@conttare.com",
      phone: "(11) 88888-8888",
      role: "Admin",
      status: "ativo",
      lastLogin: "2024-01-14 09:15",
      createdAt: "2024-01-05"
    },
    {
      id: 3,
      name: "Pedro Costa",
      email: "pedro@conttare.com",
      phone: "(11) 77777-7777",
      role: "Moderador",
      status: "inativo",
      lastLogin: "2024-01-10 16:45",
      createdAt: "2024-01-10"
    }
  ]);

  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<Admin | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "Admin" as "Super Admin" | "Admin" | "Moderador"
  });

  const [currentUser] = useState({
    name: "João Silva",
    email: "joao@conttare.com",
    phone: "(11) 99999-9999",
    role: "Super Admin",
    avatar: ""
  });

  const filteredAdmins = admins.filter(admin =>
    admin.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    admin.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    admin.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingAdmin) {
      setAdmins(admins.map(admin =>
        admin.id === editingAdmin.id
          ? { 
            ...admin, 
            ...formData,
            lastLogin: admin.lastLogin,
            createdAt: admin.createdAt
          }
          : admin
      ));
      toast({
        title: "Administrador atualizado!",
        description: "Os dados do administrador foram atualizados com sucesso.",
      });
    } else {
      const newAdmin: Admin = {
        id: Date.now(),
        ...formData,
        status: "ativo",
        lastLogin: "Nunca",
        createdAt: new Date().toISOString().split('T')[0]
      };
      setAdmins([...admins, newAdmin]);
      toast({
        title: "Administrador adicionado!",
        description: "Novo administrador cadastrado com sucesso.",
      });
    }

    setFormData({ name: "", email: "", phone: "", role: "Admin" });
    setEditingAdmin(null);
    setIsDialogOpen(false);
  };

  const handleEdit = (admin: Admin) => {
    setEditingAdmin(admin);
    setFormData({
      name: admin.name,
      email: admin.email,
      phone: admin.phone,
      role: admin.role
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    setAdmins(admins.filter(admin => admin.id !== id));
    toast({
      title: "Administrador removido",
      description: "Administrador foi removido do sistema.",
      variant: "destructive",
    });
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "Super Admin": return "bg-red-100 text-red-700";
      case "Admin": return "bg-blue-100 text-blue-700";
      case "Moderador": return "bg-green-100 text-green-700";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ativo": return "bg-success/20 text-success";
      case "inativo": return "bg-muted text-muted-foreground";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Perfil do Administrador</h1>
          <p className="text-muted-foreground">Gerencie seu perfil e outros administradores do sistema</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Perfil do Usuário */}
          <Card className="shadow-card border-0 gradient-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="w-5 h-5 text-primary" />
                <span>Meu Perfil</span>
              </CardTitle>
              <CardDescription>
                Suas informações de perfil
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center space-y-3">
                <div className="w-20 h-20 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-2xl font-bold mx-auto">
                  {currentUser.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h3 className="text-lg font-semibold">{currentUser.name}</h3>
                  <Badge className={getRoleColor(currentUser.role)}>
                    {currentUser.role}
                  </Badge>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">{currentUser.email}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Phone className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">{currentUser.phone}</span>
                </div>
              </div>

              <div className="space-y-2 pt-4">
                <Button className="w-full gradient-primary">
                  <Settings className="w-4 h-4 mr-2" />
                  Editar Perfil
                </Button>
                <Button variant="outline" className="w-full">
                  <Key className="w-4 h-4 mr-2" />
                  Alterar Senha
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Gerenciar Administradores */}
          <div className="lg:col-span-2">
            <Card className="shadow-card border-0 gradient-card">
              <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
                  <div>
                    <CardTitle className="flex items-center space-x-2">
                      <Shield className="w-5 h-5 text-primary" />
                      <span>Administradores</span>
                    </CardTitle>
                    <CardDescription>
                      {admins.length} administradores cadastrados
                    </CardDescription>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Buscar administradores..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 w-full sm:w-64"
                      />
                    </div>
                    
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="gradient-primary hover:opacity-90 transition-smooth">
                          <Plus className="w-4 h-4 mr-2" />
                          Novo Admin
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                          <DialogTitle>
                            {editingAdmin ? "Editar Administrador" : "Novo Administrador"}
                          </DialogTitle>
                          <DialogDescription>
                            {editingAdmin ? "Atualize os dados do administrador" : "Cadastre um novo administrador no sistema"}
                          </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="name">Nome Completo</Label>
                            <Input
                              id="name"
                              value={formData.name}
                              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                              required
                            />
                          </div>
                          
                          <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                              id="email"
                              type="email"
                              value={formData.email}
                              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                              required
                            />
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="phone">Telefone</Label>
                              <Input
                                id="phone"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                required
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="role">Cargo</Label>
                              <select
                                id="role"
                                value={formData.role}
                                onChange={(e) => setFormData({ ...formData, role: e.target.value as "Super Admin" | "Admin" | "Moderador" })}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                required
                              >
                                <option value="Admin">Admin</option>
                                <option value="Moderador">Moderador</option>
                                <option value="Super Admin">Super Admin</option>
                              </select>
                            </div>
                          </div>
                          
                          <div className="flex justify-end space-x-2 pt-4">
                            <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                              Cancelar
                            </Button>
                            <Button type="submit" className="gradient-primary">
                              {editingAdmin ? "Atualizar" : "Cadastrar"}
                            </Button>
                          </div>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  {filteredAdmins.map((admin) => (
                    <div
                      key={admin.id}
                      className="p-4 rounded-lg border bg-background/50 hover:shadow-elevated transition-smooth"
                    >
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-3 sm:space-y-0">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
                              {admin.name.split(' ').map(n => n[0]).join('')}
                            </div>
                            <div>
                              <h3 className="font-semibold text-foreground">{admin.name}</h3>
                              <div className="flex items-center space-x-2">
                                <Badge className={getRoleColor(admin.role)}>
                                  {admin.role}
                                </Badge>
                                <Badge className={getStatusColor(admin.status)}>
                                  {admin.status}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-muted-foreground">
                            <div className="flex items-center space-x-2">
                              <Mail className="w-4 h-4" />
                              <span>{admin.email}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Phone className="w-4 h-4" />
                              <span>{admin.phone}</span>
                            </div>
                            <div>
                              <span>Último login: {admin.lastLogin}</span>
                            </div>
                            <div>
                              <span>Criado em: {admin.createdAt}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(admin)}
                            className="hover:bg-accent transition-smooth"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(admin.id)}
                            className="hover:bg-destructive hover:text-destructive-foreground transition-smooth"
                            disabled={admin.role === "Super Admin"}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {filteredAdmins.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Shield className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Nenhum administrador encontrado</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AdminProfile;