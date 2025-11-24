import React, { useEffect, useState } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, Search, Mail, Phone, Building, User, Users, Wifi, WifiOff, CheckCircle, XCircle } from "lucide-react";
import { clientsApi, Client, CreateClientData } from "@/services/api";
// import { useApiHealth } from "@/hooks/useApiHealth";

// Funções de máscara
const maskCPF = (value: string | undefined | null): string => {
  if (!value) return "";
  const numbers = String(value).replace(/\D/g, "");
  if (numbers.length === 0) return "";
  if (numbers.length <= 3) return numbers;
  if (numbers.length <= 6) return `${numbers.slice(0, 3)}.${numbers.slice(3)}`;
  if (numbers.length <= 9) return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6)}`;
  // Sempre mostrar os 11 dígitos completos quando houver
  return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6, 9)}-${numbers.slice(9, 11)}`;
};

const maskCNPJ = (value: string | undefined | null): string => {
  if (!value) return "";
  const numbers = String(value).replace(/\D/g, "");
  if (numbers.length <= 2) return numbers;
  if (numbers.length <= 5) return `${numbers.slice(0, 2)}.${numbers.slice(2)}`;
  if (numbers.length <= 8) return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5)}`;
  if (numbers.length <= 12) return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5, 8)}/${numbers.slice(8)}`;
  return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5, 8)}/${numbers.slice(8, 12)}-${numbers.slice(12, 14)}`;
};

const maskPhone = (value: string | undefined | null): string => {
  if (!value) return "";
  const numbers = String(value).replace(/\D/g, "");
  if (numbers.length === 0) return "";
  if (numbers.length <= 2) return `(${numbers}`;
  if (numbers.length <= 6) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
  if (numbers.length <= 10) {
    // Telefone fixo: (99) 9999-9999
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 6)}-${numbers.slice(6)}`;
  }
  // Celular: (99) 99999-9999
  return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
};

const ManageClients = () => {
  const { toast } = useToast();
  // const { isHealthy, isLoading: isHealthLoading } = useApiHealth();
  const [clients, setClients] = useState<Client[]>([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    type: "juridica" as "fisica" | "juridica",
    cpf: "",
    cnpj: "",
    status: "ativo" as "ativo" | "inativo" | "pendente"
  });

  const filteredClients = clients.filter(client =>
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (client.company && client.company.toLowerCase().includes(searchTerm.toLowerCase())) ||
    client.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  async function fetchClients() {
    try {
      const data = await clientsApi.list();
      setClients(data);
    } catch (err: any) {
      console.warn('Erro ao buscar clientes:', err);
      setClients([]);
      
      // Verificar se é erro de autorização (403) ou conectividade
      if (err.message?.includes('403:') || err.message?.includes('Acesso negado')) {
        toast({
          title: "Acesso Negado",
          description: "Você não tem permissão para acessar a área de clientes. Apenas administradores e funcionários podem gerenciar clientes.",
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
          description: err.message || "Erro ao buscar clientes",
          variant: "destructive"
        });
      }
    }
  }

  useEffect(() => {
    fetchClients();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const cleanedFormData = {
      ...formData,
      name: formData.name.trim(),
      email: formData.email.trim(),
      company: formData.type === "juridica" ? formData.company.trim() : "",
      phone: onlyNumbers(formData.phone),
      cpf: formData.type === "fisica" ? onlyNumbers(formData.cpf) : "",
      cnpj: formData.type === "juridica" ? onlyNumbers(formData.cnpj) : "",
    };

    console.log('🧼 [DEBUG] handleSubmit - cleanedFormData:', cleanedFormData);

    // client-side validation before sending
    const validationError = validateClient(cleanedFormData);
    if (validationError) {
      console.log('❌ [DEBUG] handleSubmit - Erro de validação:', validationError);
      toast({ title: "Erro de validação", description: validationError, variant: "destructive" });
      return;
    }
    
    console.log('✅ [DEBUG] handleSubmit - Validação passou, enviando dados...');

    try {
      if (editingClient) {
        await clientsApi.update(editingClient.id, cleanedFormData);
        toast({ 
          title: "Cliente atualizado!", 
          description: "Os dados do cliente foram atualizados com sucesso." 
        });
      } else {
        await clientsApi.create(cleanedFormData);
        toast({ 
          title: "Cliente adicionado!", 
          description: "Novo cliente cadastrado com sucesso." 
        });
      }
      await fetchClients();
    } catch (err: any) {
      console.error('Erro ao salvar cliente:', err);
      
      // Verificar se é erro de autorização (403) ou conectividade
      if (err.message?.includes('403:') || err.message?.includes('Acesso negado')) {
        toast({
          title: "Acesso Negado",
          description: "Você não tem permissão para gerenciar clientes. Apenas administradores e funcionários podem realizar esta ação.",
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
          description: err.message || "Não foi possível salvar o cliente", 
          variant: "destructive" 
        });
      }
    }

    setFormData({ name: "", email: "", phone: "", company: "", type: "juridica", cpf: "", cnpj: "", status: "ativo" });
    setEditingClient(null);
    setIsDialogOpen(false);
  };

  // --- Helpers para validação cliente-side ---
  function onlyNumbers(value: string) {
    return String(value).replace(/\D/g, "");
  }

  function isValidCPF(cpf: string) {
    const s = onlyNumbers(cpf);
    if (s.length !== 11) return false;
    if (/^(\d)\1{10}$/.test(s)) return false;
    const nums = s.split("").map(Number);
    let sum = 0;
    for (let i = 0; i < 9; i++) sum += nums[i] * (10 - i);
    let rev = 11 - (sum % 11);
    if (rev === 10 || rev === 11) rev = 0;
    if (rev !== nums[9]) return false;
    sum = 0;
    for (let i = 0; i < 10; i++) sum += nums[i] * (11 - i);
    rev = 11 - (sum % 11);
    if (rev === 10 || rev === 11) rev = 0;
    if (rev !== nums[10]) return false;
    return true;
  }

  function isValidCNPJ(cnpj: string) {
    const s = onlyNumbers(cnpj);
    if (s.length !== 14) return false;
    if (/^(\d)\1{13}$/.test(s)) return false;
    const nums = s.split("").map(Number);
    const calc = (pos: number) => {
      let sum = 0;
      const weights = pos === 12 ? [5,4,3,2,9,8,7,6,5,4,3,2] : [6,5,4,3,2,9,8,7,6,5,4,3,2];
      for (let i = 0; i < weights.length; i++) sum += nums[i] * weights[i];
      const rev = sum % 11;
      return rev < 2 ? 0 : 11 - rev;
    };
    if (calc(12) !== nums[12]) return false;
    if (calc(13) !== nums[13]) return false;
    return true;
  }

  function isValidPhone(phone: string) {
    const s = onlyNumbers(phone);
    if (s.length !== 10 && s.length !== 11) return false;
    if (s[0] === "0") return false;
    if (s.length === 11 && s[2] !== "9") return false;
    return true;
  }

  function validateClient(data: typeof formData) {
    console.log('🔴 [DEBUG] validateClient - Dados recebidos:', {
      type: data.type,
      cpf: data.cpf,
      cpf_type: typeof data.cpf,
      cpf_length: data.cpf ? String(data.cpf).length : 0,
      cnpj: data.cnpj,
      cnpj_type: typeof data.cnpj,
      cnpj_length: data.cnpj ? String(data.cnpj).length : 0,
      phone: data.phone
    });
    
    // type
    if (data.type !== "fisica" && data.type !== "juridica") {
      console.log('❌ [DEBUG] validateClient - Tipo inválido:', data.type);
      return "Tipo inválido";
    }

    if (data.type === "fisica") {
      if (!data.cpf || data.cpf.trim() === "") {
        console.log('❌ [DEBUG] validateClient - CPF vazio');
        return "CPF é obrigatório";
      }
      // Garantir que estamos validando apenas números (remover formatação se houver)
      const cleanCpf = onlyNumbers(String(data.cpf));
      console.log('🟠 [DEBUG] validateClient - CPF limpo:', {
        original: data.cpf,
        cleaned: cleanCpf,
        length: cleanCpf.length
      });
      
      if (cleanCpf.length !== 11) {
        console.log('❌ [DEBUG] validateClient - CPF com tamanho incorreto:', cleanCpf.length);
        return `CPF deve conter exatamente 11 dígitos (encontrado: ${cleanCpf.length})`;
      }
      
      const isValid = isValidCPF(cleanCpf);
      console.log('🔍 [DEBUG] validateClient - Validação CPF:', {
        cpf: cleanCpf,
        isValid,
        resultado: isValid ? 'VÁLIDO' : 'INVÁLIDO'
      });
      
      if (!isValid) {
        console.log('❌ [DEBUG] validateClient - CPF falhou na validação do algoritmo');
        return "CPF inválido";
      }
    } else {
      if (!data.cnpj || data.cnpj.trim() === "") {
        console.log('❌ [DEBUG] validateClient - CNPJ vazio');
        return "CNPJ é obrigatório";
      }
      // Garantir que estamos validando apenas números (remover formatação se houver)
      const cleanCnpj = onlyNumbers(String(data.cnpj));
      console.log('🟠 [DEBUG] validateClient - CNPJ limpo:', {
        original: data.cnpj,
        cleaned: cleanCnpj,
        length: cleanCnpj.length
      });
      
      if (cleanCnpj.length !== 14) {
        console.log('❌ [DEBUG] validateClient - CNPJ com tamanho incorreto:', cleanCnpj.length);
        return `CNPJ deve conter exatamente 14 dígitos (encontrado: ${cleanCnpj.length})`;
      }
      
      const isValid = isValidCNPJ(cleanCnpj);
      console.log('🔍 [DEBUG] validateClient - Validação CNPJ:', {
        cnpj: cleanCnpj,
        isValid,
        resultado: isValid ? 'VÁLIDO' : 'INVÁLIDO'
      });
      
      if (!isValid) {
        console.log('❌ [DEBUG] validateClient - CNPJ falhou na validação do algoritmo');
        return "CNPJ inválido";
      }
    }

    if (!data.phone) {
      console.log('❌ [DEBUG] validateClient - Telefone vazio');
      return "Telefone é obrigatório";
    }
    
    if (!isValidPhone(data.phone)) {
      console.log('❌ [DEBUG] validateClient - Telefone inválido');
      return "Telefone inválido";
    }

    console.log('✅ [DEBUG] validateClient - Validação passou com sucesso!');
    // basic email presence is already enforced by input type, skip deep validation here
    return null;
  }

  const handleEdit = (client: Client) => {
    console.log('🔵 [DEBUG] handleEdit - Cliente recebido:', {
      id: client.id,
      name: client.name,
      cpf_original: client.cpf,
      cpf_type: typeof client.cpf,
      cnpj_original: client.cnpj,
      cnpj_type: typeof client.cnpj,
      phone_original: client.phone,
      type: client.type
    });
    
    setEditingClient(client);
    // Manter apenas números para edição (as máscaras serão aplicadas na exibição)
    // Garantir que CPF/CNPJ sempre tenha apenas números, mesmo se vier formatado do banco
    const cleanCpf = client.cpf ? String(client.cpf).replace(/\D/g, "") : "";
    const cleanCnpj = client.cnpj ? String(client.cnpj).replace(/\D/g, "") : "";
    const cleanPhone = client.phone ? String(client.phone).replace(/\D/g, "") : "";
    
    console.log('🟢 [DEBUG] handleEdit - Valores limpos:', {
      cleanCpf,
      cleanCpf_length: cleanCpf.length,
      cleanCnpj,
      cleanCnpj_length: cleanCnpj.length,
      cleanPhone
    });
    
    setFormData({
      name: client.name || "",
      email: client.email || "",
      phone: cleanPhone,
      company: client.company || "",
      type: client.type,
      cpf: cleanCpf,
      cnpj: cleanCnpj,
      status: client.status
    });
    
    console.log('🟡 [DEBUG] handleEdit - formData definido:', {
      cpf: cleanCpf,
      cnpj: cleanCnpj,
      type: client.type
    });
    
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await clientsApi.delete(id);
      toast({ 
        title: "Cliente removido", 
        description: "Cliente foi removido do sistema.", 
        variant: "destructive" 
      });
      await fetchClients();
    } catch (err: any) {
      console.error('Erro ao remover cliente:', err);
      
      // Verificar se é erro de autorização (403) ou conectividade
      if (err.message?.includes('403:') || err.message?.includes('Acesso negado')) {
        toast({
          title: "Acesso Negado",
          description: "Você não tem permissão para remover clientes. Apenas administradores e funcionários podem realizar esta ação.",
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
          description: err.message || "Não foi possível remover o cliente", 
          variant: "destructive" 
        });
      }
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await clientsApi.approve(id);
      toast({ 
        title: "Cliente aprovado!", 
        description: "Cliente foi aprovado com sucesso." 
      });
      await fetchClients();
    } catch (err: any) {
      console.error('Erro ao aprovar cliente:', err);
      
      if (err.message?.includes('403:') || err.message?.includes('Acesso negado')) {
        toast({
          title: "Acesso Negado",
          description: "Apenas administradores podem aprovar clientes.",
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
          description: err.message || "Não foi possível aprovar o cliente", 
          variant: "destructive" 
        });
      }
    }
  };

  const handleReject = async (id: string) => {
    try {
      await clientsApi.reject(id);
      toast({ 
        title: "Cliente rejeitado", 
        description: "Cliente foi rejeitado com sucesso.", 
        variant: "destructive" 
      });
      await fetchClients();
    } catch (err: any) {
      console.error('Erro ao rejeitar cliente:', err);
      
      if (err.message?.includes('403:') || err.message?.includes('Acesso negado')) {
        toast({
          title: "Acesso Negado",
          description: "Apenas administradores podem rejeitar clientes.",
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
          description: err.message || "Não foi possível rejeitar o cliente", 
          variant: "destructive" 
        });
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ativo": return "bg-green-100 text-green-700";
      case "inativo": return "bg-red-100 text-red-700";
      case "pendente": return "bg-yellow-100 text-yellow-700";
      default: return "bg-muted text-muted-foreground";
    }
  };

  // Verificar se o usuário é administrador
  const isAdmin = () => {
    const userRole = localStorage.getItem('auth_role');
    return userRole === 'administrador';
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Gerenciar Clientes</h1>
              <p className="text-muted-foreground">Gerencie todos os clientes do escritório</p>
            </div>
            {/* Indicador de status do backend temporariamente desabilitado */}
            {/* <div className="flex items-center space-x-2">
              {!isHealthLoading && isHealthy !== null && (
                <div className="flex items-center space-x-2 text-sm">
                  {isHealthy ? (
                    <>
                      <Wifi className="w-4 h-4 text-green-500" />
                      <span className="text-green-600">Backend Conectado</span>
                    </>
                  ) : (
                    <>
                      <WifiOff className="w-4 h-4 text-red-500" />
                      <span className="text-red-600">Backend Desconectado</span>
                    </>
                  )}
                </div>
              )}
            </div> */}
          </div>
        </div>

        <Card className="shadow-card border-0 gradient-card">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
              <div>
                <CardTitle className="flex items-center space-x-2">
                  <Building className="w-5 h-5 text-primary" />
                  <span>Lista de Clientes</span>
                </CardTitle>
                <CardDescription>
                  {clients.length} clientes cadastrados
                </CardDescription>
              </div>
              
              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar clientes..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-full sm:w-64"
                  />
                </div>
                
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="gradient-primary hover:opacity-90 transition-smooth">
                      <Plus className="w-4 h-4 mr-2" />
                      Novo Cliente
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>
                        {editingClient ? "Editar Cliente" : "Novo Cliente"}
                      </DialogTitle>
                      <DialogDescription>
                        {editingClient ? "Atualize os dados do cliente" : "Cadastre um novo cliente no sistema"}
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="space-y-4">
                        <div className="space-y-3">
                          <Label>Tipo de Cliente</Label>
                          <RadioGroup
                            value={formData.type}
                            onValueChange={(value: "fisica" | "juridica") => 
                              setFormData({ ...formData, type: value, cpf: "", cnpj: "" })
                            }
                            className="flex space-x-6"
                          >
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="fisica" id="fisica" />
                              <Label htmlFor="fisica" className="flex items-center space-x-2 cursor-pointer">
                                <User className="w-4 h-4" />
                                <span>Pessoa Física</span>
                              </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="juridica" id="juridica" />
                              <Label htmlFor="juridica" className="flex items-center space-x-2 cursor-pointer">
                                <Users className="w-4 h-4" />
                                <span>Pessoa Jurídica</span>
                              </Label>
                            </div>
                          </RadioGroup>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className={`space-y-2 ${formData.type === "fisica" ? "sm:col-span-2" : ""}`}>
                            <Label htmlFor="name">Nome</Label>
                            <Input
                              id="name"
                              value={formData.name}
                              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                              required
                              maxLength={100}
                            />
                          </div>
                          {formData.type === "juridica" && (
                            <div className="space-y-2">
                              <Label htmlFor="company">Empresa</Label>
                              <Input
                                id="company"
                                value={formData.company}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, company: e.target.value })}
                                required
                              />
                            </div>
                          )}
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="email">Email</Label>
                          <Input
                            id="email"
                            type="email"
                            value={formData.email}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, email: e.target.value })}
                            required
                            maxLength={254}
                          />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="phone">Telefone</Label>
                            <Input
                              id="phone"
                              value={maskPhone(formData.phone)}
                              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                const numbers = e.target.value.replace(/\D/g, "");
                                setFormData({ ...formData, phone: numbers });
                              }}
                              placeholder="(99) 9999-9999"
                              required
                              maxLength={15}
                            />
                          </div>
                          <div className="space-y-2">
                            {formData.type === "fisica" ? (
                              <>
                                <Label htmlFor="cpf">CPF</Label>
                                  <Input
                                    id="cpf"
                                    value={maskCPF(formData.cpf || "")}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                      const inputValue = e.target.value;
                                      const numbers = inputValue.replace(/\D/g, "");
                                      
                                      console.log('📝 [DEBUG] CPF onChange:', {
                                        input_value: inputValue,
                                        numbers_only: numbers,
                                        numbers_length: numbers.length,
                                        current_formData_cpf: formData.cpf,
                                        cursor_position: e.target.selectionStart,
                                        editingClient_cpf: editingClient?.cpf
                                      });
                                      
                                      // Se estiver editando um cliente existente com CPF válido de 11 dígitos
                                      // e o usuário está tentando reduzir para menos de 11 dígitos,
                                      // pode ser um problema de edição - não permitir redução abaixo de 11
                                      if (editingClient && editingClient.cpf) {
                                        const originalCpf = String(editingClient.cpf).replace(/\D/g, "");
                                        if (originalCpf.length === 11) {
                                          // Se o CPF original tinha 11 dígitos e o usuário está reduzindo para menos de 11,
                                          // pode ser um bug - restaurar o original se estiver muito reduzido
                                          if (numbers.length < 10) {
                                            console.log('⚠️ [DEBUG] CPF sendo reduzido muito durante edição, restaurando original:', originalCpf);
                                            setFormData({ ...formData, cpf: originalCpf });
                                            return;
                                          }
                                          // Se o usuário está no meio da edição (10 dígitos), permitir temporariamente
                                          // mas vamos restaurar no onBlur se não completar
                                        }
                                      }
                                      
                                      // Garantir que sempre armazenamos apenas números
                                      // Limitar a 11 dígitos para CPF
                                      const limitedNumbers = numbers.slice(0, 11);
                                      
                                      // Só atualizar se realmente mudou
                                      if (limitedNumbers !== formData.cpf) {
                                        setFormData({ ...formData, cpf: limitedNumbers });
                                        console.log('✅ [DEBUG] CPF atualizado no formData:', limitedNumbers);
                                      }
                                    }}
                                    onBlur={(e: React.FocusEvent<HTMLInputElement>) => {
                                      // Garantir que ao sair do campo, o valor está limpo e completo
                                      const numbers = e.target.value.replace(/\D/g, "").slice(0, 11);
                                      console.log('👋 [DEBUG] CPF onBlur:', {
                                        input_value: e.target.value,
                                        numbers_cleaned: numbers,
                                        numbers_length: numbers.length,
                                        current_formData_cpf: formData.cpf,
                                        editingClient_cpf: editingClient?.cpf
                                      });
                                      
                                      // Se estiver editando um cliente existente, sempre restaurar o original se estiver incompleto
                                      if (editingClient && editingClient.cpf) {
                                        const originalCpf = String(editingClient.cpf).replace(/\D/g, "");
                                        if (originalCpf.length === 11) {
                                          // Se o CPF estiver incompleto OU se o CPF digitado for diferente mas inválido, restaurar o original
                                          if (numbers.length < 11) {
                                            console.log('⚠️ [DEBUG] CPF incompleto no blur, restaurando original:', originalCpf);
                                            setFormData({ ...formData, cpf: originalCpf });
                                            return;
                                          }
                                          // Se o CPF está completo mas é diferente do original, validar antes de aceitar
                                          if (numbers.length === 11 && numbers !== originalCpf) {
                                            // Validar o novo CPF
                                            const isValid = isValidCPF(numbers);
                                            if (!isValid) {
                                              console.log('⚠️ [DEBUG] CPF completo mas inválido, restaurando original:', originalCpf);
                                              setFormData({ ...formData, cpf: originalCpf });
                                              return;
                                            }
                                            // Se for válido e diferente, aceitar a mudança
                                            console.log('✅ [DEBUG] CPF completo e válido, aceitando mudança:', numbers);
                                            setFormData({ ...formData, cpf: numbers });
                                            return;
                                          }
                                          // Se for igual ao original, tudo certo
                                          if (numbers === originalCpf) {
                                            console.log('✅ [DEBUG] CPF igual ao original, mantendo');
                                            return;
                                          }
                                        }
                                      }
                                      
                                      // Se não estiver editando (criando novo cliente)
                                      if (numbers.length === 11 && numbers !== formData.cpf) {
                                        // CPF completo e diferente, atualizar
                                        console.log('✅ [DEBUG] CPF completo no blur (novo cliente), atualizando:', numbers);
                                        setFormData({ ...formData, cpf: numbers });
                                      } else if (numbers.length < 11) {
                                        // CPF incompleto em novo cliente, manter como está
                                        console.log('⚠️ [DEBUG] CPF incompleto (novo cliente), mantendo:', numbers);
                                      }
                                    }}
                                    placeholder="999.999.999-99"
                                    required
                                    maxLength={14}
                                  />
                              </>
                            ) : (
                              <>
                                <Label htmlFor="cnpj">CNPJ</Label>
                                <Input
                                  id="cnpj"
                                  value={maskCNPJ(formData.cnpj || "")}
                                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                    const inputValue = e.target.value;
                                    const numbers = inputValue.replace(/\D/g, "");
                                    
                                    console.log('📝 [DEBUG] CNPJ onChange:', {
                                      input_value: inputValue,
                                      numbers_only: numbers,
                                      numbers_length: numbers.length,
                                      current_formData_cnpj: formData.cnpj
                                    });
                                    
                                    // Garantir que sempre armazenamos apenas números
                                    // Limitar a 14 dígitos para CNPJ
                                    const limitedNumbers = numbers.slice(0, 14);
                                    
                                    if (limitedNumbers.length <= 14) {
                                      // Só atualizar se realmente mudou
                                      if (limitedNumbers !== formData.cnpj) {
                                        setFormData({ ...formData, cnpj: limitedNumbers });
                                        console.log('✅ [DEBUG] CNPJ atualizado no formData:', limitedNumbers);
                                      }
                                    } else {
                                      console.log('⚠️ [DEBUG] CNPJ muito longo, não atualizado');
                                    }
                                  }}
                                  onBlur={(e: React.FocusEvent<HTMLInputElement>) => {
                                    // Garantir que ao sair do campo, o valor está limpo e completo
                                    const numbers = e.target.value.replace(/\D/g, "").slice(0, 14);
                                    console.log('👋 [DEBUG] CNPJ onBlur:', {
                                      input_value: e.target.value,
                                      numbers_cleaned: numbers,
                                      current_formData_cnpj: formData.cnpj
                                    });
                                    
                                    // Se o CNPJ estiver incompleto, restaurar o valor original se estiver editando
                                    if (numbers.length < 14 && editingClient && editingClient.cnpj) {
                                      const originalCnpj = String(editingClient.cnpj).replace(/\D/g, "");
                                      console.log('⚠️ [DEBUG] CNPJ incompleto no blur, restaurando original:', originalCnpj);
                                      setFormData({ ...formData, cnpj: originalCnpj });
                                    } else if (numbers !== formData.cnpj && numbers.length === 14) {
                                      setFormData({ ...formData, cnpj: numbers });
                                    }
                                  }}
                                  placeholder="99.999.999/9999-99"
                                  required
                                  maxLength={18}
                                />
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex justify-end space-x-2 pt-4">
                        <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                          Cancelar
                        </Button>
                        <Button type="submit" className="gradient-primary">
                          {editingClient ? "Atualizar" : "Cadastrar"}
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
              {filteredClients.map((client) => (
                <div
                  key={client.id}
                  className="p-4 rounded-lg border bg-background/50 hover:shadow-elevated transition-smooth"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-3 sm:space-y-0">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center space-x-3">
                        <h3 className="font-semibold text-foreground">{client.name}</h3>
                        <Badge className={getStatusColor(client.status)}>
                          {client.status}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-muted-foreground">
                        {client.company && (
                          <div className="flex items-center space-x-2">
                            <Building className="w-4 h-4" />
                            <span>{client.company}</span>
                          </div>
                        )}
                        <div className="flex items-center space-x-2">
                          <Mail className="w-4 h-4" />
                          <span>{client.email}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Phone className="w-4 h-4" />
                          <span>{maskPhone(client.phone || "")}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          {client.type === "fisica" ? (
                            <>
                              <User className="w-4 h-4" />
                              <span>CPF: {maskCPF(client.cpf || "")}</span>
                            </>
                          ) : (
                            <>
                              <Users className="w-4 h-4" />
                              <span>CNPJ: {maskCNPJ(client.cnpj || "")}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2">
                      {/* Botões de aprovação/rejeição - apenas para admin e clientes aguardando aprovação */}
                      {isAdmin() && client.status === "pendente" && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleApprove(client.id)}
                            className="hover:bg-green-50 hover:text-green-700 hover:border-green-300 transition-smooth"
                            title="Aprovar cliente"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleReject(client.id)}
                            className="hover:bg-red-50 hover:text-red-700 hover:border-red-300 transition-smooth"
                            title="Rejeitar cliente"
                          >
                            <XCircle className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(client)}
                        className="hover:bg-accent transition-smooth"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(client.id)}
                        className="hover:bg-destructive hover:text-destructive-foreground transition-smooth"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
              
              {filteredClients.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Building className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Nenhum cliente encontrado</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default ManageClients;