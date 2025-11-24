import { useState } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calculator, DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const Calculators = () => {
  const { toast } = useToast();
  
  // Calculadora de Férias
  const [vacationData, setVacationData] = useState({
    salary: 0,
    months: 12
  });
  const [vacationResult, setVacationResult] = useState(0);

  // Calculadora de 13º Salário
  const [thirteenthData, setThirteenthData] = useState({
    salary: 0,
    months: 12
  });
  const [thirteenthResult, setThirteenthResult] = useState(0);

  // Calculadora de Rescisão
  const [rescissionData, setRescissionData] = useState({
    salary: 0,
    workedMonths: 12,
    rescissionType: "sem-justa-causa"
  });
  const [rescissionResult, setRescissionResult] = useState({
    totalValue: 0,
    breakdown: {} as any
  });

  // Calculadora de FGTS
  const [fgtsData, setFgtsData] = useState({
    salary: 0,
    months: 12
  });
  const [fgtsResult, setFgtsResult] = useState(0);

  const calculateVacation = () => {
    const baseValue = (vacationData.salary * vacationData.months) / 12;
    const oneThirdBonus = baseValue / 3;
    const total = baseValue + oneThirdBonus;
    
    setVacationResult(total);
    toast({
      title: "Cálculo realizado!",
      description: `Valor das férias: R$ ${total.toFixed(2)}`
    });
  };

  const calculateThirteenth = () => {
    const value = (thirteenthData.salary * thirteenthData.months) / 12;
    setThirteenthResult(value);
    toast({
      title: "Cálculo realizado!",
      description: `Valor do 13º salário: R$ ${value.toFixed(2)}`
    });
  };

  const calculateRescission = () => {
    const monthlyValue = rescissionData.salary;
    const months = rescissionData.workedMonths;
    
    // Saldo de salário (proporcional)
    const salaryBalance = monthlyValue;
    
    // Férias proporcionais + 1/3
    const vacationValue = (monthlyValue * months) / 12;
    const vacationBonus = vacationValue / 3;
    
    // 13º proporcional
    const thirteenthValue = (monthlyValue * months) / 12;
    
    // FGTS + 40% (se sem justa causa)
    const fgtsBase = monthlyValue * 0.08 * months;
    const fgtsFine = rescissionData.rescissionType === "sem-justa-causa" ? fgtsBase * 0.4 : 0;
    
    // Aviso prévio (se sem justa causa)
    const priorNotice = rescissionData.rescissionType === "sem-justa-causa" ? monthlyValue : 0;

    const breakdown = {
      salaryBalance,
      vacationValue: vacationValue + vacationBonus,
      thirteenthValue,
      fgtsBase,
      fgtsFine,
      priorNotice
    };
    
    const totalValue = Object.values(breakdown).reduce((sum, value) => sum + value, 0);
    
    setRescissionResult({ totalValue, breakdown });
    toast({
      title: "Cálculo realizado!",
      description: `Valor total da rescisão: R$ ${totalValue.toFixed(2)}`
    });
  };

  const calculateFGTS = () => {
    const value = fgtsData.salary * 0.08 * fgtsData.months;
    setFgtsResult(value);
    toast({
      title: "Cálculo realizado!",
      description: `Valor do FGTS: R$ ${value.toFixed(2)}`
    });
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Calculadoras Trabalhistas</h1>
          <p className="text-muted-foreground">Ferramentas para cálculos de direitos trabalhistas</p>
        </div>

        <Tabs defaultValue="vacation" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="vacation">Férias</TabsTrigger>
            <TabsTrigger value="thirteenth">13º Salário</TabsTrigger>
            <TabsTrigger value="rescission">Rescisão</TabsTrigger>
            <TabsTrigger value="fgts">FGTS</TabsTrigger>
          </TabsList>

          {/* Calculadora de Férias */}
          <TabsContent value="vacation">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="w-5 h-5" />
                  Calculadora de Férias
                </CardTitle>
                <CardDescription>
                  Calcule o valor das férias incluindo o adicional de 1/3
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="vacation-salary">Salário Mensal (R$)</Label>
                    <Input
                      id="vacation-salary"
                      type="number"
                      step="0.01"
                      min="0"
                      value={vacationData.salary}
                      onChange={(e) => setVacationData({...vacationData, salary: parseFloat(e.target.value) || 0})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="vacation-months">Meses Trabalhados</Label>
                    <Input
                      id="vacation-months"
                      type="number"
                      min="1"
                      max="12"
                      value={vacationData.months}
                      onChange={(e) => setVacationData({...vacationData, months: parseInt(e.target.value) || 12})}
                    />
                  </div>
                </div>
                
                <Button onClick={calculateVacation} className="w-full">
                  Calcular Férias
                </Button>
                
                {vacationResult > 0 && (
                  <Card className="gradient-card">
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">Valor das Férias</p>
                        <p className="text-2xl font-bold text-primary">R$ {vacationResult.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground mt-2">
                          Inclui férias proporcionais + 1/3 constitucional
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Calculadora de 13º Salário */}
          <TabsContent value="thirteenth">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Calculadora de 13º Salário
                </CardTitle>
                <CardDescription>
                  Calcule o valor do 13º salário proporcional
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="thirteenth-salary">Salário Mensal (R$)</Label>
                    <Input
                      id="thirteenth-salary"
                      type="number"
                      step="0.01"
                      min="0"
                      value={thirteenthData.salary}
                      onChange={(e) => setThirteenthData({...thirteenthData, salary: parseFloat(e.target.value) || 0})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="thirteenth-months">Meses Trabalhados</Label>
                    <Input
                      id="thirteenth-months"
                      type="number"
                      min="1"
                      max="12"
                      value={thirteenthData.months}
                      onChange={(e) => setThirteenthData({...thirteenthData, months: parseInt(e.target.value) || 12})}
                    />
                  </div>
                </div>
                
                <Button onClick={calculateThirteenth} className="w-full">
                  Calcular 13º Salário
                </Button>
                
                {thirteenthResult > 0 && (
                  <Card className="gradient-card">
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">Valor do 13º Salário</p>
                        <p className="text-2xl font-bold text-primary">R$ {thirteenthResult.toFixed(2)}</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Calculadora de Rescisão */}
          <TabsContent value="rescission">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="w-5 h-5" />
                  Calculadora de Rescisão
                </CardTitle>
                <CardDescription>
                  Calcule os valores da rescisão trabalhista
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="rescission-salary">Salário Mensal (R$)</Label>
                    <Input
                      id="rescission-salary"
                      type="number"
                      step="0.01"
                      min="0"
                      value={rescissionData.salary}
                      onChange={(e) => setRescissionData({...rescissionData, salary: parseFloat(e.target.value) || 0})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="rescission-months">Meses Trabalhados</Label>
                    <Input
                      id="rescission-months"
                      type="number"
                      min="1"
                      value={rescissionData.workedMonths}
                      onChange={(e) => setRescissionData({...rescissionData, workedMonths: parseInt(e.target.value) || 12})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="rescission-type">Tipo de Rescisão</Label>
                    <Select 
                      value={rescissionData.rescissionType} 
                      onValueChange={(value) => setRescissionData({...rescissionData, rescissionType: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sem-justa-causa">Sem Justa Causa</SelectItem>
                        <SelectItem value="com-justa-causa">Com Justa Causa</SelectItem>
                        <SelectItem value="pedido-demissao">Pedido de Demissão</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <Button onClick={calculateRescission} className="w-full">
                  Calcular Rescisão
                </Button>
                
                {rescissionResult.totalValue > 0 && (
                  <Card className="gradient-card">
                    <CardContent className="pt-6 space-y-4">
                      <div className="text-center mb-4">
                        <p className="text-sm text-muted-foreground">Valor Total da Rescisão</p>
                        <p className="text-2xl font-bold text-primary">R$ {rescissionResult.totalValue.toFixed(2)}</p>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Saldo de Salário:</span>
                          <span>R$ {rescissionResult.breakdown.salaryBalance?.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Férias + 1/3:</span>
                          <span>R$ {rescissionResult.breakdown.vacationValue?.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>13º Proporcional:</span>
                          <span>R$ {rescissionResult.breakdown.thirteenthValue?.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>FGTS:</span>
                          <span>R$ {rescissionResult.breakdown.fgtsBase?.toFixed(2)}</span>
                        </div>
                        {rescissionResult.breakdown.fgtsFine > 0 && (
                          <div className="flex justify-between">
                            <span>Multa FGTS (40%):</span>
                            <span>R$ {rescissionResult.breakdown.fgtsFine?.toFixed(2)}</span>
                          </div>
                        )}
                        {rescissionResult.breakdown.priorNotice > 0 && (
                          <div className="flex justify-between">
                            <span>Aviso Prévio:</span>
                            <span>R$ {rescissionResult.breakdown.priorNotice?.toFixed(2)}</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Calculadora de FGTS */}
          <TabsContent value="fgts">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Calculadora de FGTS
                </CardTitle>
                <CardDescription>
                  Calcule o valor do FGTS depositado
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="fgts-salary">Salário Mensal (R$)</Label>
                    <Input
                      id="fgts-salary"
                      type="number"
                      step="0.01"
                      min="0"
                      value={fgtsData.salary}
                      onChange={(e) => setFgtsData({...fgtsData, salary: parseFloat(e.target.value) || 0})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="fgts-months">Meses Trabalhados</Label>
                    <Input
                      id="fgts-months"
                      type="number"
                      min="1"
                      value={fgtsData.months}
                      onChange={(e) => setFgtsData({...fgtsData, months: parseInt(e.target.value) || 12})}
                    />
                  </div>
                </div>
                
                <Button onClick={calculateFGTS} className="w-full">
                  Calcular FGTS
                </Button>
                
                {fgtsResult > 0 && (
                  <Card className="gradient-card">
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">Valor do FGTS (8%)</p>
                        <p className="text-2xl font-bold text-primary">R$ {fgtsResult.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground mt-2">
                          Valor depositado pelo empregador (8% do salário)
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default Calculators;