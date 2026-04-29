import { useState, useMemo, useEffect } from 'react';
import { ArrowLeft, Clock, MapPin, CalendarDays, User, XCircle, Ban } from 'lucide-react';
import type { ViewState } from '../App';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import type { OrderStatus } from '../data/mock';
import { useToast } from '../components/Toast';
import { useOrders, useCurrentPro, useProfessionalSchedule } from '../hooks/useData';
import { isDemoModeEnabled } from '../lib/supabase';

const DAY_LABELS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const DAY_KEYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];

const STATUS_MAP: Record<OrderStatus, { label: string; color: string }> = {
  awaiting_payment: { label: 'Aguardando Pgto', color: 'bg-yellow-100 text-yellow-800' },
  confirmed: { label: 'Confirmado', color: 'bg-blue-100 text-blue-800' },
  scheduled: { label: 'Agendado', color: 'bg-indigo-100 text-indigo-800' },
  in_progress: { label: 'Em Andamento', color: 'bg-green-100 text-green-800' },
  completed: { label: 'Concluído', color: 'bg-gray-100 text-gray-700' },
  cancelled: { label: 'Cancelado', color: 'bg-red-100 text-red-800' },
  disputed: { label: 'Disputa', color: 'bg-orange-100 text-orange-800' },
};

function getWeekDays(): Date[] {
  const today = new Date();
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return d;
  });
}

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function formatDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const RECURRING_DAY_LABELS: Record<string, string> = {
  seg: 'Seg', ter: 'Ter', qua: 'Qua', qui: 'Qui', sex: 'Sex', sab: 'Sáb', dom: 'Dom',
};

const TIME_OPTIONS = Array.from({ length: 25 }, (_, i) => {
  const h = Math.floor(i);
  return `${String(h).padStart(2, '0')}:00`;
}).slice(0, 24);

export function ProAgendaView({ onNavigate }: { onNavigate: (view: ViewState) => void }) {
  const { pro } = useCurrentPro();
  const { showToast } = useToast();
  const { orders } = useOrders();
  const { blockedDates, loading: scheduleLoading, blockDate, unblockDate, saveRecurringAvailability } = useProfessionalSchedule();
  const isDemoMode = isDemoModeEnabled();
  const weekDays = useMemo(() => getWeekDays(), []);
  const [selectedDate, setSelectedDate] = useState<Date>(weekDays[0]);
  const [recurringAvailability, setRecurringAvailability] = useState<Record<string, { enabled: boolean; start: string; end: string }>>({
    dom: { enabled: false, start: '08:00', end: '18:00' },
    seg: { enabled: false, start: '08:00', end: '18:00' },
    ter: { enabled: false, start: '08:00', end: '18:00' },
    qua: { enabled: false, start: '08:00', end: '18:00' },
    qui: { enabled: false, start: '08:00', end: '18:00' },
    sex: { enabled: false, start: '08:00', end: '18:00' },
    sab: { enabled: false, start: '08:00', end: '18:00' },
  });

  useEffect(() => {
    if (!pro) return;
    const dayNames = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
    const fromPro: Record<string, { enabled: boolean; start: string; end: string }> = {};
    for (const key of dayNames) {
      const slots = pro.availability[key] ?? [];
      fromPro[key] = slots.length > 0
        ? { enabled: true, start: slots[0].start, end: slots[0].end }
        : { enabled: false, start: '08:00', end: '18:00' };
    }
    setRecurringAvailability(fromPro);
  }, [pro]);

  const todayOrdersCount = useMemo(() => {
    const today = new Date();
    return orders.filter(o => isSameDay(new Date(o.date + 'T00:00:00'), today)).length;
  }, [orders]);

  const weekOrdersCount = useMemo(() => {
    const today = new Date();
    const weekEnd = new Date(today);
    weekEnd.setDate(today.getDate() + 6);
    return orders.filter(o => {
      const d = new Date(o.date + 'T00:00:00');
      return d >= today && d <= weekEnd;
    }).length;
  }, [orders]);

  const handleBlockSelectedDate = async () => {
    const key = formatDateKey(selectedDate);
    if (blockedDates.includes(key)) {
      showToast('Este dia já está bloqueado', 'info');
      return;
    }

    const { error } = await blockDate(key);
    if (error) {
      showToast(error, 'error');
      return;
    }

    showToast(isDemoMode ? 'Dia bloqueado em modo demo.' : 'Dia bloqueado.', 'success');
  };

  const handleUnblockDate = async (dateKey: string) => {
    const { error } = await unblockDate(dateKey);
    if (error) {
      showToast(error, 'error');
      return;
    }

    showToast(isDemoMode ? 'Dia desbloqueado em modo demo.' : 'Dia desbloqueado.', 'success');
  };

  const handleSaveRecurring = async () => {
    const { error } = await saveRecurringAvailability(recurringAvailability);
    if (error) {
      showToast(error, 'error');
      return;
    }

    showToast(isDemoMode ? 'Disponibilidade salva em modo demo.' : 'Disponibilidade recorrente salva.', 'success');
  };

  const toggleRecurringDay = (dayKey: string) => {
    setRecurringAvailability(prev => ({
      ...prev,
      [dayKey]: { ...prev[dayKey], enabled: !prev[dayKey].enabled },
    }));
  };

  const updateRecurringTime = (dayKey: string, field: 'start' | 'end', value: string) => {
    setRecurringAvailability(prev => ({
      ...prev,
      [dayKey]: { ...prev[dayKey], [field]: value },
    }));
  };

  const dayOrders = useMemo(() => {
    return orders.filter(o => {
      const orderDate = new Date(o.date + 'T00:00:00');
      return isSameDay(orderDate, selectedDate);
    });
  }, [selectedDate, orders]);

  if (!pro || scheduleLoading) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const dayOfWeekKey = DAY_KEYS[selectedDate.getDay()];
  const selectedDayAvailability = recurringAvailability[dayOfWeekKey];
  const availability = selectedDayAvailability?.enabled
    ? [{ start: selectedDayAvailability.start, end: selectedDayAvailability.end }]
    : [];

  return (
    <div className="flex flex-col h-full bg-gray-50 pb-20 overflow-y-auto">
      {/* Header */}
      <div className="bg-white pt-12 pb-4 px-4 shadow-sm sticky top-0 z-20">
        <div className="flex items-center mb-4">
          <button onClick={() => onNavigate({ name: 'pro_dashboard' })} className="p-2 -ml-2 mr-2 text-gray-600 hover:bg-gray-100 rounded-full">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-xl font-bold text-gray-900">Minha Agenda</h1>
        </div>

        {/* Week Scroller */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {weekDays.map((day) => {
            const isSelected = isSameDay(day, selectedDate);
            const isToday = isSameDay(day, new Date());
            const isBlocked = blockedDates.includes(formatDateKey(day));
            return (
              <button
                key={day.toISOString()}
                onClick={() => setSelectedDate(day)}
                className={cn(
                  'flex flex-col items-center min-w-[56px] py-2 px-3 rounded-xl transition-colors relative',
                  isSelected ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-600'
                )}
              >
                <span className="text-[10px] font-medium uppercase">{DAY_LABELS[day.getDay()]}</span>
                <span className="text-lg font-bold">{day.getDate()}</span>
                {isBlocked && <span className="w-1.5 h-1.5 bg-red-500 rounded-full mt-0.5" />}
                {isToday && !isSelected && !isBlocked && <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-0.5" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4 space-y-5">
        {/* Quick Stats */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-3 gap-3">
          <div className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 text-center">
            <p className="text-2xl font-bold text-blue-600">{todayOrdersCount}</p>
            <p className="text-xs text-gray-500 font-medium">Hoje</p>
          </div>
          <div className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 text-center">
            <p className="text-2xl font-bold text-blue-600">{weekOrdersCount}</p>
            <p className="text-xs text-gray-500 font-medium">Semana</p>
          </div>
          <div className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 text-center">
            <p className="text-2xl font-bold text-red-500">{blockedDates.length}</p>
            <p className="text-xs text-gray-500 font-medium">Bloqueados</p>
          </div>
        </motion.div>

        {/* Blocked Dates */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h2 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Ban className="w-4 h-4 text-red-500" />
            Dias Bloqueados
          </h2>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {blockedDates.length > 0 ? (
              <div className="divide-y divide-gray-50">
                {blockedDates.map((dateKey) => {
                  const [y, m, d] = dateKey.split('-').map(Number);
                  const dateObj = new Date(y, m - 1, d);
                  return (
                    <div key={dateKey} className="flex items-center justify-between px-4 py-3">
                      <span className="text-sm text-gray-700 font-medium">
                        {dateObj.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' })}
                      </span>
                      <button onClick={() => void handleUnblockDate(dateKey)} className="text-red-400 hover:text-red-600 p-1">
                        <XCircle className="w-5 h-5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-gray-400 text-center py-4">Nenhum dia bloqueado.</p>
            )}
            <button
              onClick={() => void handleBlockSelectedDate()}
              className="w-full border-t border-gray-100 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors flex items-center justify-center gap-2"
            >
              <Ban className="w-4 h-4" />
              Bloquear Dia Atual
            </button>
          </div>
        </motion.div>

        {/* Day header */}
        <div className="flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-gray-400" />
          <p className="text-sm font-medium text-gray-500">
            {selectedDate.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>

        {/* Appointments */}
        <AnimatePresence mode="wait">
          <motion.div key={selectedDate.toISOString()} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
            {dayOrders.length > 0 ? (
              <div className="space-y-3">
                <h2 className="font-bold text-gray-900">Agendamentos</h2>
                {dayOrders.map((order, idx) => {
                  const statusInfo = STATUS_MAP[order.status];
                  return (
                    <motion.button
                      key={order.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.08 }}
                      onClick={() => onNavigate({ name: 'order_detail', orderId: order.id })}
                      className="w-full bg-white rounded-2xl p-4 shadow-sm border border-gray-100 relative overflow-hidden text-left"
                    >
                      <div className="absolute top-0 left-0 w-1 h-full bg-blue-500" />
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-bold text-gray-900 text-sm">{order.serviceName}</h3>
                          <div className="flex items-center gap-1.5 mt-1 text-xs text-gray-500">
                            <User className="w-3 h-3" />
                            <span>{order.clientName}</span>
                          </div>
                        </div>
                        <span className="text-sm font-bold text-blue-700 bg-blue-50 px-2 py-1 rounded-lg">{order.time}</span>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-1 text-xs text-gray-400">
                          <MapPin className="w-3 h-3" />
                          <span className="truncate max-w-[180px]">{order.address.street}, {order.address.number}</span>
                        </div>
                        <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full', statusInfo.color)}>{statusInfo.label}</span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center">
                <CalendarDays className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="font-semibold text-gray-700 mb-1">Nenhum agendamento</p>
                <p className="text-sm text-gray-400">Você não tem serviços agendados para este dia.</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Recurring Availability */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <h2 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600" />
            Disponibilidade Recorrente
          </h2>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="divide-y divide-gray-50">
              {['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'].map((dayKey) => {
                const dayState = recurringAvailability[dayKey];
                if (!dayState) return null;
                return (
                  <div key={dayKey} className="flex items-center gap-3 px-4 py-3">
                    <button
                      onClick={() => toggleRecurringDay(dayKey)}
                      className={cn(
                        'w-10 h-6 rounded-full relative transition-colors flex-shrink-0',
                        dayState.enabled ? 'bg-blue-500' : 'bg-gray-300'
                      )}
                    >
                      <span className={cn(
                        'absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform',
                        dayState.enabled ? 'left-[18px]' : 'left-0.5'
                      )} />
                    </button>
                    <span className="text-sm font-medium text-gray-700 w-10">{RECURRING_DAY_LABELS[dayKey]}</span>
                    {dayState.enabled ? (
                      <div className="flex items-center gap-1.5 ml-auto">
                        <select
                          value={dayState.start}
                          onChange={(e) => updateRecurringTime(dayKey, 'start', e.target.value)}
                          className="text-xs bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5 text-gray-700"
                        >
                          {TIME_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                        <span className="text-gray-400 text-xs">—</span>
                        <select
                          value={dayState.end}
                          onChange={(e) => updateRecurringTime(dayKey, 'end', e.target.value)}
                          className="text-xs bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5 text-gray-700"
                        >
                          {TIME_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400 ml-auto">Indisponível</span>
                    )}
                  </div>
                );
              })}
            </div>
            <button
              onClick={() => void handleSaveRecurring()}
              className="w-full border-t border-gray-100 py-3 text-sm font-semibold text-blue-600 hover:bg-blue-50 transition-colors"
            >
              Salvar Padrão
            </button>
          </div>
        </motion.div>

        {/* Availability */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h2 className="font-bold text-gray-900 mb-3">Horários Disponíveis</h2>
          {availability.length > 0 ? (
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-3">
              {availability.map((slot, idx) => {
                const startH = parseInt(slot.start.split(':')[0]);
                const period = startH < 12 ? 'Manhã' : startH < 18 ? 'Tarde' : 'Noite';
                return (
                  <div key={idx} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-medium text-gray-700">{period}</span>
                    </div>
                    <span className="text-sm text-gray-500 font-mono">{slot.start} — {slot.end}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-center text-sm text-gray-400">
              Sem horários configurados para este dia.
            </div>
          )}
        </motion.div>

        {/* Block Day Button */}
        <motion.button
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          onClick={() => void handleBlockSelectedDate()}
          className="w-full bg-white rounded-2xl py-3.5 shadow-sm border border-gray-100 flex items-center justify-center gap-2 text-red-600 font-semibold text-sm hover:bg-red-50 transition-colors"
        >
          <Ban className="w-4 h-4" />
          Bloquear Este Dia
        </motion.button>
      </div>
    </div>
  );
}
