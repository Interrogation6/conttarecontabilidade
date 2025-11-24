import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { SEO } from "@/components/SEO";
import { clientsApi, type Client, appointmentsApi, type Appointment } from "@/services/api";
import { format } from "date-fns";
import { toast } from "sonner";

const CreateAppointment = () => {
  const navigate = useNavigate();
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const prefillDatetime = params.get("date") || undefined;

  const [clients, setClients] = useState<Client[]>([]);
  const [loadingClients, setLoadingClients] = useState(true);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    clientId: "",
    titulo: "",
    descricao: "",
    datetime: prefillDatetime ? format(new Date(prefillDatetime), "yyyy-MM-dd'T'HH:mm") : format(new Date(), "yyyy-MM-dd'T'HH:mm"),
    duracao_minutos: 60,
    status: "pendente",
  });

  useEffect(() => {
    const load = async () => {
      try {
        setLoadingClients(true);
        const [clientsData, appointmentsData] = await Promise.all([
          clientsApi.list(),
          appointmentsApi.list({}).catch(() => []),
        ]);
        setClients(clientsData || []);
        const normalizedAppointments = (appointmentsData || []).map((apt: any) => ({
          ...apt,
          data_agendamento: apt.data_agendamento ?? apt.date ?? apt.data ?? null,
          clientId: apt.clientId ?? apt.client_id ?? apt.cliente_id ?? apt.clienteId ?? (apt.client?.id ?? apt.cliente?.id ?? null),
        }));
        setAppointments(normalizedAppointments);
      } catch (err) {
        console.error(err);
        toast.error("Erro ao carregar dados");
      } finally {
        setLoadingClients(false);
      }
    };
    load();
  }, []);

  const handleChange = (key: string, value: any) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const parseLocalDatetimeInput = (value?: string | null): Date | null => {
    if (!value) return null;
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(value)) {
      const [datePart, timePart] = value.split("T");
      const [y, m, d] = datePart.split("-").map(Number);
      const [hh, mm, ss = "0"] = timePart.split(":");
      const local = new Date(y, m - 1, d, Number(hh), Number(mm), Number(ss));
      return Number.isNaN(local.getTime()) ? null : local;
    }
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  };

  const normalizeDatetimeInput = (value?: string | null) => {
    if (!value) return "";
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) {
      return `${value}:00`;
    }
    return value;
  };

  const parseAppointmentDate = (apt: any): Date | null => {
    const source = apt?.data_agendamento ?? apt?.date ?? null;
    if (!source) return null;
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(source)) {
      const [datePart, timePart] = source.split("T");
      const [y, mo, d] = datePart.split("-").map(Number);
      const [hh, mm] = timePart.split(":").map(Number);
      const local = new Date(y, mo - 1, d, hh, mm);
      return Number.isNaN(local.getTime()) ? null : local;
    }
    const parsed = new Date(source);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  };

  const isDatetimeInPast = (value?: string | null) => {
    const parsed = parseLocalDatetimeInput(value ?? undefined);
    if (!parsed) return false;
    return parsed.getTime() < Date.now();
  };

  const hasClientTimeConflict = (clientId?: string | null, datetime?: string | null) => {
    if (!clientId || !datetime) return false;
    const target = parseLocalDatetimeInput(datetime);
    if (!target) return false;
    const targetTime = target.getTime();
    return appointments.some(apt => {
      const aptClientId =
        (apt as any).clientId ??
        (apt as any).client_id ??
        (apt as any).cliente_id ??
        (apt as any).clienteId ??
        (apt as any).client?.id ??
        (apt as any).cliente?.id ??
        null;
      if (!aptClientId || aptClientId !== clientId) return false;
      const aptDate = parseAppointmentDate(apt);
      return aptDate ? aptDate.getTime() === targetTime : false;
    });
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const normalizedDatetime = normalizeDatetimeInput(form.datetime);
    if (!normalizedDatetime) {
      toast.error("Informe a data e hora do agendamento");
      return;
    }
    if (isDatetimeInPast(normalizedDatetime)) {
      toast.error("Não é possível criar agendamentos em horários passados");
      return;
    }
    if (hasClientTimeConflict(form.clientId || undefined, normalizedDatetime)) {
      toast.error("Já existe um agendamento para este cliente neste dia e horário");
      return;
    }

    try {
      setSubmitting(true);
      const payload: Partial<Appointment> = {
        clientId: form.clientId || undefined,
        titulo: form.titulo,
        descricao: form.descricao,
        data_agendamento: normalizedDatetime,
        duracao_minutos: Number(form.duracao_minutos),
        status: form.status as Appointment["status"],
      };
      const created = await appointmentsApi.create(payload);
      toast.success("Agendamento criado com sucesso");
      navigate(`/appointment-schedule`);
    } catch (err) {
      console.error(err);
      toast.error("Erro ao criar agendamento");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <SEO title="Novo Agendamento - Conttare" description="Crie um novo agendamento" />
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Novo Agendamento</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
              <div>
                <Label>Cliente</Label>
                <Select value={form.clientId} onValueChange={(v) => handleChange('clientId', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder={loadingClients ? 'Carregando clientes...' : 'Selecione o cliente'} />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Título</Label>
                <Input value={form.titulo} onChange={(e) => handleChange('titulo', e.target.value)} required />
              </div>

              <div>
                <Label>Descrição</Label>
                <Textarea value={form.descricao} onChange={(e) => handleChange('descricao', e.target.value)} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Data e hora</Label>
                  <Input type="datetime-local" value={form.datetime} onChange={(e) => handleChange('datetime', e.target.value)} required />
                </div>
                <div>
                  <Label>Duração (min)</Label>
                  <Input type="number" value={String(form.duracao_minutos)} onChange={(e) => handleChange('duracao_minutos', Number(e.target.value))} required />
                </div>
              </div>

              <div>
                <Label>Status</Label>
                <Select value={form.status} onValueChange={(v) => handleChange('status', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pendente">Pendente</SelectItem>
                    <SelectItem value="concluido">Concluído</SelectItem>
                    <SelectItem value="cancelado">Cancelado</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="ghost" type="button" onClick={() => navigate(-1)}>Cancelar</Button>
                <Button type="submit" disabled={submitting}>{submitting ? 'Salvando...' : 'Criar Agendamento'}</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default CreateAppointment;
