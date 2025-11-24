import { useState } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { CalendarDays, Bell, FileText } from "lucide-react";
import { format, isSameDay } from "date-fns";
import { ptBR } from "date-fns/locale";

interface TaxEvent {
  id: number;
  title: string;
  description: string;
  date: Date;
  type: "federal" | "estadual" | "municipal";
  priority: "alta" | "media" | "baixa";
}

const TaxCalendar = () => {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-foreground mb-6">Agenda Tributária</h1>

        <Card className="p-6 bg-card shadow-card">
          <CardContent>
            <h3 className="text-2xl font-bold">Entenda a Agenda Tributária</h3>
            <p className="mb-6 text-muted-foreground text-lg">
              A agenda tributária é um recurso essencial para empresas que desejam manter suas obrigações fiscais em dia. 
              Ela reúne os principais compromissos e prazos relacionados a impostos, declarações e contribuições, permitindo que você organize melhor a rotina contábil e evite multas ou atrasos.
              Manter o controle desses prazos é uma das tarefas mais importantes para garantir a regularidade fiscal e o equilíbrio financeiro da sua empresa.
            </p>

            <br />

            <h3 className="text-2xl font-bold">Dicas</h3>
            <p className="mb-6 text-muted-foreground text-lg">
              <strong>Organize-se:</strong> crie um calendário mensal com todas as obrigações da sua empresa e revise-o no início de cada mês. <br />
              <strong>Use lembretes digitais:</strong> configure alertas no seu celular ou agenda eletrônica para cada vencimento importante. <br />
              <strong>Simplifique o controle:</strong> mantenha um checklist das obrigações já cumpridas e das que ainda estão pendentes. <br />
              <strong>Conte com apoio profissional:</strong> um contador pode ajudar a otimizar sua rotina tributária e evitar inconsistências nas declarações. <br />
            </p>

            <br />

            <h3 className="text-2xl font-bold">Tipos de Obrigações Tributárias</h3>
            <p className="mb-6 text-muted-foreground text-lg">
              As obrigações fiscais variam conforme o âmbito de atuação e o tipo de empresa. <br />
              Veja os principais grupos: <br />
              <strong>Federais</strong> IRPJ, CSLL, PIS, COFINS, DCTF e eSocial. <br />
              <strong>Estaduais:</strong> ICMS, GIA, Substituição Tributária e declarações acessórias. <br />
              <strong>Municipais:</strong> ISS, Nota Fiscal de Serviços Eletrônica (NFS-e) e taxas de funcionamento. <br />
            </p>



            <a href="https://www.gov.br/receitafederal/pt-br/assuntos/agenda-tributaria/" target="_blank" rel="noopener noreferrer">
              <Button variant="default">Acessar calendário oficial</Button>
            </a>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default TaxCalendar;