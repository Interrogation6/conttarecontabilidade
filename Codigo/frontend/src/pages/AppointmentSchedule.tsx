import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Filter, 
  ChevronLeft, 
  ChevronRight,
  List,
  Grid,
  CalendarDays,
  FileText,
  Loader2,
  X
} from "lucide-react";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, parse, addDays, addMonths, subMonths, addWeeks, subWeeks, getWeek, startOfDay, endOfDay, setHours, setMinutes } from "date-fns";
import { ptBR } from "date-fns/locale";
import { SEO } from "@/components/SEO";
import { appointmentsApi, type Appointment, type AppointmentFilters } from "@/services/api";
import { clientsApi, type Client } from "@/services/api";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

type ViewMode = "month" | "week" | "day" | "list";

const AppointmentSchedule = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [createLoading, setCreateLoading] = useState(false);
  const [createForm, setCreateForm] = useState({
    clientId: "",
    titulo: "",
    descricao: "",
    datetime: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
    duracao_minutos: 60,
    status: "pendente",
  });
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>("month");
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingOriginalDatetime, setEditingOriginalDatetime] = useState<string | null>(null);
  const [filters, setFilters] = useState<AppointmentFilters>({
    status: "",
    clientId: "",
  });
  const navigate = useNavigate();

  // Helpers to safely parse/format appointment dates coming from backend.
  const parseAppointmentDate = (apt: any): Date | null => {
    const s = (apt as any)?.data_agendamento ?? (apt as any)?.date ?? null;
    if (!s) return null;
    // If s is an ISO string without timezone (e.g. '2025-11-12T15:00'), construct a local Date
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s)) {
      const [datePart, timePart] = s.split('T');
      const [y, mo, d] = datePart.split('-').map(Number);
      const [hh, mm] = timePart.split(':').map(Number);
      const local = new Date(y, mo - 1, d, hh, mm);
      return Number.isNaN(local.getTime()) ? null : local;
    }
    const d = new Date(s);
    return Number.isNaN(d.getTime()) ? null : d;
  };

  const formatApt = (apt: any, pattern: string, options?: any) => {
    const d = parseAppointmentDate(apt);
    if (!d) return "";
    return format(d, pattern, options);
  };

  // Generic date helpers for created_at / updated_at or raw strings
  const parseDateString = (s?: string | null): Date | null => {
    if (!s) return null;
    const d = new Date(s as string);
    return Number.isNaN(d.getTime()) ? null : d;
  };

  const formatDate = (s?: string | null, pattern = "dd/MM/yyyy HH:mm", options?: any) => {
    const d = parseDateString(s);
    if (!d) return "";
    return format(d, pattern, options);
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

  const normalizeDatetimeInput = (value?: string) => {
    if (!value) return "";
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) {
      return `${value}:00`;
    }
    return value;
  };

  const isDatetimeInPast = (value?: string | null) => {
    const parsed = parseLocalDatetimeInput(value ?? undefined);
    if (!parsed) return false;
    return parsed.getTime() < Date.now();
  };

  const hasClientTimeConflict = (clientId?: string, datetime?: string, ignoreId?: string | null) => {
    if (!clientId || !datetime) return false;
    const targetDate = parseLocalDatetimeInput(datetime);
    if (!targetDate) return false;
    const targetTime = targetDate.getTime();

    return appointments.some(apt => {
      if (ignoreId && String(apt.id) === String(ignoreId)) return false;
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

  // Função para carregar dados (reutilizável)
  const loadData = async () => {
    try {
      setLoading(true);
      const [appointmentsData, clientsData] = await Promise.all([
        appointmentsApi.list(filters).catch(() => appointmentsApi.list({})),
        clientsApi.list().catch(() => []),
      ]);
      // Normalize backend fields: some endpoints return 'date', 'title', 'description', 'duration', 'createdAt', 'updatedAt'
      const normalized = (appointmentsData || []).map((a: any) => ({
        ...a,
        data_agendamento: a.data_agendamento ?? a.date ?? a.data ?? null,
        titulo: a.titulo ?? a.title ?? a.nome ?? "",
        descricao: a.descricao ?? a.description ?? "",
        duracao_minutos: a.duracao_minutos ?? a.duration ?? a.duracao ?? 60,
        created_at: a.created_at ?? a.createdAt ?? a.createdAt ?? a.created_at ?? null,
        updated_at: a.updated_at ?? a.updatedAt ?? a.updatedAt ?? a.updated_at ?? null,
        clientId: a.clientId ?? a.client_id ?? a.cliente_id ?? a.clienteId ?? (a.client?.id ?? a.cliente?.id ?? null),
      }));
      setAppointments(normalized);
      setClients(clientsData);
    } catch (error: any) {
      console.error("Erro ao carregar dados:", error);
      toast.error("Erro ao carregar agendamentos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  // Agendamentos filtrados por data
  const filteredAppointments = useMemo(() => {
    if (viewMode === "month") {
      return appointments.filter(apt => {
        const d = parseAppointmentDate(apt);
        return d ? isSameMonth(d, selectedDate) : false;
      });
    } else if (viewMode === "week") {
      const weekStart = startOfWeek(selectedDate, { locale: ptBR });
      const weekEnd = endOfWeek(selectedDate, { locale: ptBR });
      return appointments.filter(apt => {
        const d = parseAppointmentDate(apt);
        return d ? (d >= weekStart && d <= weekEnd) : false;
      });
    } else if (viewMode === "day") {
      return appointments.filter(apt => {
        const d = parseAppointmentDate(apt);
        return d ? isSameDay(d, selectedDate) : false;
      });
    }
    return appointments;
  }, [appointments, selectedDate, viewMode]);

  // Agendamentos agrupados por data
  const appointmentsByDate = useMemo(() => {
    const grouped: Record<string, Appointment[]> = {};
    filteredAppointments.forEach(apt => {
      const d = parseAppointmentDate(apt);
      if (!d) return; // skip invalid dates
      const dateKey = format(d, "yyyy-MM-dd");
      if (!grouped[dateKey]) grouped[dateKey] = [];
      grouped[dateKey].push(apt);
    });
    return grouped;
  }, [filteredAppointments]);

  // Função para obter cor do status
  const getStatusColor = (status: Appointment["status"]) => {
    switch (status) {
      case "pendente":
        return "bg-yellow-500/20 text-yellow-700 border-yellow-500/50 dark:text-yellow-400 dark:bg-yellow-500/10";
      case "concluido":
        return "bg-blue-500/20 text-blue-700 border-blue-500/50 dark:text-blue-400 dark:bg-blue-500/10";
      case "cancelado":
        return "bg-red-500/20 text-red-700 border-red-500/50 dark:text-red-400 dark:bg-red-500/10";
      default:
        return "bg-gray-500/20 text-gray-700 border-gray-500/50";
    }
  };

  // Função para obter texto do status
  const getStatusText = (status: Appointment["status"]) => {
    switch (status) {
      case "pendente":
        return "Pendente";
      case "concluido":
        return "Concluído";
      case "cancelado":
        return "Cancelado";
      default:
        return status;
    }
  };

  // Navegação de data
  const navigateDate = (direction: "prev" | "next") => {
    if (viewMode === "month") {
      setSelectedDate(direction === "prev" ? subMonths(selectedDate, 1) : addMonths(selectedDate, 1));
    } else if (viewMode === "week") {
      setSelectedDate(direction === "prev" ? subWeeks(selectedDate, 1) : addWeeks(selectedDate, 1));
    } else if (viewMode === "day") {
      setSelectedDate(direction === "prev" ? addDays(selectedDate, -1) : addDays(selectedDate, 1));
    }
  };

  // Abrir detalhes do agendamento
  const handleAppointmentClick = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setIsDialogOpen(true);
  };

  // Aplicar filtros
  const handleFilterChange = (key: keyof AppointmentFilters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value === "all" ? "" : value,
    }));
  };

  // Limpar filtros
  const clearFilters = () => {
    setFilters({
      status: "",
      clientId: "",
    });
  };

  // Renderizar visualização mensal
  const renderMonthView = () => {
    const monthStart = startOfMonth(selectedDate);
    const monthEnd = endOfMonth(selectedDate);
    const calendarStart = startOfWeek(monthStart, { locale: ptBR });
    const calendarEnd = endOfWeek(monthEnd, { locale: ptBR });
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  const todayStart = startOfDay(new Date());

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-7 gap-2">
          {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map(day => (
            <div key={day} className="text-center font-semibold text-sm text-muted-foreground py-2">
              {day}
            </div>
          ))}
          {days.map(day => {
            const dayKey = format(day, "yyyy-MM-dd");
            const dayAppointments = appointmentsByDate[dayKey] || [];
            const isCurrentMonth = isSameMonth(day, selectedDate);
            const isToday = isSameDay(day, new Date());
            const isPast = day.getTime() < todayStart.getTime();

            return (
              <div
                key={day.toISOString()}
                className={`relative min-h-24 p-2 border rounded-lg ${
                  isCurrentMonth ? "bg-card" : "bg-muted/30"
                } ${isToday ? "ring-2 ring-primary" : ""}`}
              >
                {/* botão rápido para criar agendamento neste dia (somente hoje e futuro) */}
                {!isPast && (
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); navigate(`/appointment-schedule/new?date=${encodeURIComponent(format(day, "yyyy-MM-dd'T'HH:mm"))}`); }}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-green-600 text-white text-xs flex items-center justify-center hover:opacity-90"
                    aria-label={`Criar agendamento em ${format(day, "dd/MM/yyyy")}`}
                  >
                    +
                  </button>
                )}
                <div className={`text-sm font-medium mb-1 ${isCurrentMonth ? "text-foreground" : "text-muted-foreground"}`}>
                  {format(day, "d")}
                </div>
                <div className="space-y-1">
                  {dayAppointments.slice(0, 3).map(apt => (
                    <div
                      key={apt.id}
                      onClick={() => handleAppointmentClick(apt)}
                      className="text-xs p-1 rounded cursor-pointer hover:opacity-80 transition-opacity truncate"
                      style={{
                        backgroundColor:apt.status === "pendente" ? "rgba(234, 179, 8, 0.2)" :
                                        apt.status === "concluido" ? "rgba(59, 130, 246, 0.2)" :
                                        "rgba(239, 68, 68, 0.2)",
                      }}
                      title={`${formatApt(apt, "HH:mm")} - ${apt.titulo}`}
                      >
                        <div className="font-medium truncate">{formatApt(apt, "HH:mm")}</div>
                      <div className="truncate">{apt.titulo}</div>
                    </div>
                  ))}
                  {dayAppointments.length > 3 && (
                    <div className="text-xs text-muted-foreground">
                      +{dayAppointments.length - 3} mais
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Renderizar visualização semanal
  const renderWeekView = () => {
    const weekStart = startOfWeek(selectedDate, { locale: ptBR });
    const weekDays = eachDayOfInterval({
      start: weekStart,
      end: endOfWeek(selectedDate, { locale: ptBR }),
    });

    const hours = Array.from({ length: 12 }, (_, i) => i + 8); // 8h às 19h

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-8 border-b pb-2">
          <div className="text-sm font-semibold text-muted-foreground">Horário</div>
          {weekDays.map(day => (
            <div key={day.toISOString()} className="text-center">
              <div className="text-sm font-semibold">
                {format(day, "EEE", { locale: ptBR })}
              </div>
              <div className="text-xs text-muted-foreground">
                {format(day, "d/M", { locale: ptBR })}
              </div>
            </div>
          ))}
        </div>
        <div className="space-y-1">
          {hours.map(hour => (
            <div key={hour} className="grid grid-cols-8 gap-2 min-h-16 border-b">
              <div className="text-xs text-muted-foreground py-2">
                {hour}:00
              </div>
              {weekDays.map(day => {
                const dayKey = format(day, "yyyy-MM-dd");
                const hourAppointments = (appointmentsByDate[dayKey] || []).filter(apt => {
                  const hourStr = formatApt(apt, "HH");
                  const aptHour = hourStr ? parseInt(hourStr, 10) : NaN;
                  return aptHour === hour;
                });

                return (
                  <div key={day.toISOString()} className="border-l p-1">
                    {hourAppointments.map(apt => (
                      <div
                        key={apt.id}
                        onClick={() => handleAppointmentClick(apt)}
                        className="text-xs p-2 rounded cursor-pointer hover:opacity-80 transition-opacity mb-1"
                        style={{
                          backgroundColor:apt.status === "pendente" ? "rgba(234, 179, 8, 0.2)" :
                                          apt.status === "concluido" ? "rgba(59, 130, 246, 0.2)" :
                                          "rgba(239, 68, 68, 0.2)",
                        }}
                      >
                        <div className="font-medium">{formatApt(apt, "HH:mm")}</div>
                        <div className="truncate">{apt.titulo}</div>
                        <div className="text-xs opacity-70">{apt.duracao_minutos}min</div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Renderizar visualização diária
  const renderDayView = () => {
    const dayKey = format(selectedDate, "yyyy-MM-dd");
    const dayAppointments = appointmentsByDate[dayKey] || [];
    const hours = Array.from({ length: 12 }, (_, i) => i + 8); // 8h às 19h

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b pb-4">
          <div>
            <div className="text-2xl font-bold">
              {format(selectedDate, "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })}
            </div>
            <div className="text-sm text-muted-foreground mt-1">
              {dayAppointments.length} agendamento(s)
            </div>
          </div>
          <div>
          </div>
        </div>
        <div className="space-y-2">
          {hours.map(hour => {
            const hourAppointments = dayAppointments.filter(apt => {
              const hourStr = formatApt(apt, "HH");
              const aptHour = hourStr ? parseInt(hourStr, 10) : NaN;
              return aptHour === hour;
            });

            return (
              <div key={hour} className="flex gap-4 border-b pb-4">
                <div className="w-20 text-sm font-semibold text-muted-foreground">
                  {hour}:00
                </div>
                <div className="flex-1 space-y-2">
                  {hourAppointments.map(apt => (
                    <Card
                      key={apt.id}
                      onClick={() => handleAppointmentClick(apt)}
                      className="cursor-pointer hover:shadow-md transition-shadow"
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Clock className="w-4 h-4 text-muted-foreground" />
                              <span className="font-semibold">{formatApt(apt, "HH:mm")} ({apt.duracao_minutos}min)</span>
                              <Badge className={getStatusColor(apt.status)}>
                                {getStatusText(apt.status)}
                              </Badge>
                            </div>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <FileText className="w-4 h-4 text-muted-foreground" />
                                <span className="font-medium">{apt.titulo}</span>
                              </div>
                              {apt.descricao && (
                                <div className="text-sm text-muted-foreground">
                                  {apt.descricao}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Helpers para criação
  const openCreateForDatetime = (datetimeIso?: string) => {
    const dt = datetimeIso ? format(new Date(datetimeIso), "yyyy-MM-dd'T'HH:mm") : format(selectedDate, "yyyy-MM-dd'T'HH:mm");
    setCreateForm(prev => ({ ...prev, datetime: dt }));
    setEditingOriginalDatetime(null);
    setIsCreateOpen(true);
  };

  const handleCreateChange = (key: string, value: any) => {
    setCreateForm(prev => ({ ...prev, [key]: value }));
  };

  const submitCreate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const normalizedDatetime = normalizeDatetimeInput(createForm.datetime);
    const effectiveClientId = createForm.clientId && createForm.clientId !== "__none" ? createForm.clientId : undefined;

    if (!normalizedDatetime) {
      toast.error("Informe a data e hora do agendamento");
      return;
    }

    if (isDatetimeInPast(normalizedDatetime)) {
      const isSameAsOriginal = editingId
        ? editingOriginalDatetime && normalizeDatetimeInput(editingOriginalDatetime) === normalizedDatetime
        : false;
      if (!isSameAsOriginal) {
        toast.error("Não é possível agendar em horários passados");
        return;
      }
    }

    if (hasClientTimeConflict(effectiveClientId, normalizedDatetime, editingId)) {
      toast.error("Já existe um agendamento para este cliente neste dia e horário");
      return;
    }

    try {
      setCreateLoading(true);
      const payload: Partial<Appointment> = {
        clientId: effectiveClientId,
        titulo: createForm.titulo,
        descricao: createForm.descricao,
        data_agendamento: normalizedDatetime,
        duracao_minutos: Number(createForm.duracao_minutos),
        status: createForm.status as Appointment['status'],
      };
      if (editingId) {
        const updated = await appointmentsApi.update(editingId, payload);
        toast.success('Agendamento atualizado com sucesso');
        setIsCreateOpen(false);
        setEditingId(null);
        setEditingOriginalDatetime(null);
        await loadData();
        setSelectedAppointment(updated);
        setIsDialogOpen(true);
      } else {
        const created = await appointmentsApi.create(payload);
        toast.success('Agendamento criado com sucesso');
        setIsCreateOpen(false);
        setEditingOriginalDatetime(null);
        await loadData();
        setSelectedAppointment(created);
        setIsDialogOpen(true);
      }
    } catch (error: any) {
      console.error('Erro ao criar agendamento:', error);
      toast.error('Erro ao criar agendamento');
    } finally {
      setCreateLoading(false);
    }
  };

  const openEdit = (apt: Appointment) => {
    const d = parseAppointmentDate(apt);
    const datetime = d ? format(d, "yyyy-MM-dd'T'HH:mm") : format(new Date(), "yyyy-MM-dd'T'HH:mm");
    const normalizedOriginal = normalizeDatetimeInput(datetime);
    setCreateForm({
      clientId: (apt as any).clientId || "__none",
      titulo: apt.titulo || "",
      descricao: apt.descricao || "",
      datetime,
      duracao_minutos: apt.duracao_minutos || 60,
      status: apt.status || 'pendente',
    });
    setEditingId(String(apt.id));
    setEditingOriginalDatetime(normalizedOriginal);
    setIsDialogOpen(false);
    setIsCreateOpen(true);
  };

  const handleDelete = async (id?: string) => {
    if (!id) return;
    if (!confirm('Tem certeza que deseja excluir este agendamento?')) return;
    try {
      await appointmentsApi.delete(id);
      toast.success('Agendamento excluído');
      setIsDialogOpen(false);
      await loadData();
    } catch (error: any) {
      console.error('Erro ao excluir agendamento:', error);
      toast.error('Erro ao excluir agendamento');
    }
  };

  // Renderizar visualização em lista
  const renderListView = () => {
    const sortedAppointments = [...filteredAppointments].sort((a, b) => {
      const ta = parseAppointmentDate(a); const tb = parseAppointmentDate(b);
      const dateA = ta ? ta.getTime() : 0;
      const dateB = tb ? tb.getTime() : 0;
      return dateA - dateB;
    });

    return (
      <div className="space-y-4">
        {sortedAppointments.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            Nenhum agendamento encontrado
          </div>
        ) : (
          sortedAppointments.map(apt => (
            <Card
              key={apt.id}
              onClick={() => handleAppointmentClick(apt)}
              className="cursor-pointer hover:shadow-md transition-shadow"
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <CalendarIcon className="w-4 h-4 text-muted-foreground" />
                        <span className="font-semibold">
                        {formatApt(apt, "dd/MM/yyyy HH:mm", { locale: ptBR })}
                      </span>
                      <Badge className={getStatusColor(apt.status)}>
                        {getStatusText(apt.status)}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">{apt.titulo}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">{apt.duracao_minutos} minutos</span>
                      </div>
                      {apt.descricao && (
                        <div className="col-span-2 text-sm text-muted-foreground">
                          {apt.descricao}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    );
  };

  // Obter clientes únicos para filtro
  const uniqueClients = useMemo(() => {
    return Array.from(new Map(clients.map(c => [c.id, c])).values());
  }, [clients]);

  if (loading) {
    return (
      <Layout>
        <SEO 
          title="Agenda de Atendimento - Conttare Contabilidade"
          description="Visualize e gerencie os agendamentos de atendimento aos clientes"
        />
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center space-y-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Carregando agendamentos...</p>
          </div>
        </div>
      </Layout>
    );
  }

  const handleViewModeChange = (value: ViewMode) => {
    setViewMode(value);
    if (value === "day") {
      setSelectedDate(new Date());
    }
  };

  return (
    <Layout>
      <SEO 
        title="Agenda de Atendimento - Conttare Contabilidade"
        description="Visualize e gerencie os agendamentos de atendimento aos clientes"
      />
      <div className="container mx-auto px-4 py-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Agenda de Atendimento</h1>
            <p className="text-muted-foreground mt-1">
              Visualize e gerencie os agendamentos de atendimento aos clientes
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateDate("prev")}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedDate(new Date())}
            >
              Hoje
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateDate("next")}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Filtros */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Filtros
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Select
                value={filters.status || "all"}
                onValueChange={(value) => handleFilterChange("status", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os status</SelectItem>
                  <SelectItem value="pendente">Pendente</SelectItem>
                  <SelectItem value="concluido">Concluído</SelectItem>
                  <SelectItem value="cancelado">Cancelado</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={filters.clientId || "all"}
                onValueChange={(value) => handleFilterChange("clientId", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Cliente" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os clientes</SelectItem>
                  {uniqueClients.map(client => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                onClick={clearFilters}
                className="w-full sm:col-span-2 lg:col-span-2"
              >
                <X className="w-4 h-4 mr-2" />
                Limpar Filtros
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tabs de visualização */}
        <Tabs value={viewMode} onValueChange={(value) => handleViewModeChange(value as ViewMode)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="month" className="flex items-center gap-2">
              <Grid className="w-4 h-4" />
              <span className="hidden sm:inline">Mês</span>
            </TabsTrigger>
            <TabsTrigger value="day" className="flex items-center gap-2">
              <CalendarIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Dia</span>
            </TabsTrigger>
            <TabsTrigger value="list" className="flex items-center gap-2">
              <List className="w-4 h-4" />
              <span className="hidden sm:inline">Lista</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="month" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>
                  {format(selectedDate, "MMMM 'de' yyyy", { locale: ptBR })}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {renderMonthView()}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="week" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg">
                  Semana de {format(startOfWeek(selectedDate, { locale: ptBR }), "dd/MM", { locale: ptBR })} a {format(endOfWeek(selectedDate, { locale: ptBR }), "dd/MM/yyyy", { locale: ptBR })}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
                  <div className="min-w-[800px] sm:min-w-0">
                    {renderWeekView()}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="day" className="mt-4">
            <Card>
              <CardContent className="pt-6">
                {renderDayView()}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="list" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Lista de Agendamentos</CardTitle>
                <CardDescription>
                  {filteredAppointments.length} agendamento(s) encontrado(s)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {renderListView()}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Dialog criar agendamento */}
        <Dialog
          open={isCreateOpen}
          onOpenChange={(open) => {
            setIsCreateOpen(open);
            if (!open) {
              setEditingId(null);
              setEditingOriginalDatetime(null);
            }
          }}
        >
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingId ? "Editar Agendamento" : "Novo Agendamento"}</DialogTitle>
              <DialogDescription>{editingId ? "Edite os dados e salve as alterações" : "Crie um novo agendamento para o dia selecionado"}</DialogDescription>
            </DialogHeader>

            <form onSubmit={submitCreate} className="space-y-4">
              <div>
                <Label>Cliente</Label>
                <Select value={createForm.clientId || "__none"} onValueChange={(v) => handleCreateChange('clientId', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o cliente" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none">-- Selecionar --</SelectItem>
                    {uniqueClients.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Título</Label>
                <Input value={createForm.titulo} onChange={(e) => handleCreateChange('titulo', e.target.value)} required />
              </div>

              <div>
                <Label>Descrição</Label>
                <Textarea value={createForm.descricao} onChange={(e) => handleCreateChange('descricao', e.target.value)} />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label>Data e hora</Label>
                  <Input type="datetime-local" value={createForm.datetime} onChange={(e) => handleCreateChange('datetime', e.target.value)} required />
                </div>
                <div>
                  <Label>Duração (min)</Label>
                  <Input type="number" value={String(createForm.duracao_minutos)} onChange={(e) => handleCreateChange('duracao_minutos', Number(e.target.value))} required />
                </div>
              </div>

              <div>
                <Label>Status</Label>
                <Select value={createForm.status} onValueChange={(v) => handleCreateChange('status', v)}>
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

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  variant="ghost"
                  type="button"
                  onClick={() => {
                    setIsCreateOpen(false);
                    setEditingId(null);
                    setEditingOriginalDatetime(null);
                  }}
                  disabled={createLoading}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={createLoading}>{createLoading ? (editingId ? 'Salvando...' : 'Salvando...') : (editingId ? 'Salvar Alterações' : 'Criar Agendamento')}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Dialog de detalhes do agendamento */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl">
            {selectedAppointment && (
              <>
                <DialogHeader>
                  <DialogTitle>Detalhes do Agendamento</DialogTitle>
                  <DialogDescription>
                    Informações completas do agendamento
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-semibold text-muted-foreground">Data</label>
                        <p className="text-foreground">
                          {formatApt(selectedAppointment, "dd/MM/yyyy", { locale: ptBR })}
                        </p>
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-muted-foreground">Horário</label>
                      <p className="text-foreground">
                        {formatApt(selectedAppointment, "HH:mm", { locale: ptBR })}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-muted-foreground">Status</label>
                      <div className="mt-1">
                        <Badge className={getStatusColor(selectedAppointment.status)}>
                          {getStatusText(selectedAppointment.status)}
                        </Badge>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-muted-foreground">Duração</label>
                      <p className="text-foreground">
                        {selectedAppointment.duracao_minutos} minutos
                      </p>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      Título
                    </h3>
                    <p className="pl-6">{selectedAppointment.titulo}</p>
                  </div>

                  {selectedAppointment.descricao && (
                    <div className="border-t pt-4">
                      <h3 className="font-semibold mb-2 flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        Descrição
                      </h3>
                      <p className="pl-6 text-muted-foreground">{selectedAppointment.descricao}</p>
                    </div>
                  )}

                  <div className="border-t pt-4">
                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                      <CalendarIcon className="w-4 h-4" />
                      Informações
                    </h3>
                    <div className="pl-6 space-y-1 text-sm text-muted-foreground">
                      <p>
                        <strong>Criado em:</strong> {formatDate(selectedAppointment.created_at, "dd/MM/yyyy HH:mm", { locale: ptBR })}
                      </p>
                      <p>
                        <strong>Atualizado em:</strong> {formatDate(selectedAppointment.updated_at, "dd/MM/yyyy HH:mm", { locale: ptBR })}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => openEdit(selectedAppointment)}>Editar</Button>
                  <Button variant="destructive" onClick={() => handleDelete(String(selectedAppointment.id))}>Excluir</Button>
                  <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>Fechar</Button>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default AppointmentSchedule;

