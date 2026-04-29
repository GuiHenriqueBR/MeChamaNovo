import { useMemo, useState } from 'react';
import { CalendarX2, XCircle, RotateCcw, Search, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { useToast } from '../components/Toast';
import { useOrders } from '../hooks/useData';
import { cn } from '../lib/utils';
import type { MouseEvent } from 'react';
import type { ViewState } from '../App';
import type { Order, OrderStatus } from '../data/mock';

const ACTIONABLE_STATUSES: OrderStatus[] = ['awaiting_payment', 'confirmed', 'scheduled'];

type Tab = 'active' | 'completed' | 'all';

const STATUS_LABELS: Record<OrderStatus, string> = {
  awaiting_payment: 'Aguardando Pgto',
  confirmed: 'Confirmado',
  scheduled: 'Agendado',
  in_progress: 'Em Andamento',
  completed: 'Concluído',
  cancelled: 'Cancelado',
  disputed: 'Em Disputa',
};

const STATUS_COLORS: Record<OrderStatus, string> = {
  awaiting_payment: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  scheduled: 'bg-indigo-100 text-indigo-800',
  in_progress: 'bg-orange-100 text-orange-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  disputed: 'bg-red-100 text-red-800',
};

const TABS: { key: Tab; label: string }[] = [
  { key: 'active', label: 'Ativos' },
  { key: 'completed', label: 'Concluídos' },
  { key: 'all', label: 'Todos' },
];

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

interface OrderCardProps {
  order: Order;
  index: number;
  onNavigate: (view: ViewState) => void;
  onCancel: (order: Order) => void;
  onReschedule: (order: Order) => void;
}

function OrderCard({ order, index, onNavigate, onCancel, onReschedule }: OrderCardProps) {
  const showActions = ACTIONABLE_STATUSES.includes(order.status);

  const handleCancel = (e: MouseEvent) => {
    e.stopPropagation();
    onCancel(order);
  };

  const handleReschedule = (e: MouseEvent) => {
    e.stopPropagation();
    onReschedule(order);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.3 }}
      onClick={() => onNavigate({ name: 'order_detail', orderId: order.id })}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onNavigate({ name: 'order_detail', orderId: order.id }); }}
      className="w-full bg-white p-4 rounded-2xl shadow-sm border border-gray-100 text-left active:scale-[0.98] transition-transform cursor-pointer"
    >
      <div className="flex items-start gap-3">
        <img src={order.proAvatar} alt={order.proName} className="w-12 h-12 rounded-full object-cover flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-bold text-gray-900 truncate">{order.proName}</h3>
              <p className="text-sm text-gray-500 truncate">{order.serviceName}</p>
            </div>
            <span className={cn('text-[11px] font-bold px-2 py-1 rounded-lg flex-shrink-0', STATUS_COLORS[order.status])}>
              {STATUS_LABELS[order.status]}
            </span>
          </div>
          <div className="flex items-center justify-between mt-3">
            <span className="text-xs text-gray-400">{formatDate(order.date)} às {order.time}</span>
            <span className="font-bold text-gray-900 text-sm">R$ {order.total.toFixed(2)}</span>
          </div>

          {showActions && (
            <div className="flex items-center gap-2 border-t border-gray-100 pt-2 mt-2">
              <button
                onClick={handleCancel}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold active:scale-95 transition-transform"
              >
                <XCircle className="w-3.5 h-3.5" />
                Cancelar
              </button>
              <button
                onClick={handleReschedule}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 text-xs font-semibold active:scale-95 transition-transform"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reagendar
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function OrdersView({ onNavigate }: { onNavigate: (view: ViewState) => void }) {
  const [activeTab, setActiveTab] = useState<Tab>('active');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [rescheduleTarget, setRescheduleTarget] = useState<Order | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [isSavingSchedule, setIsSavingSchedule] = useState(false);
  const { orders, loading, updateOrderStatus, rescheduleOrder } = useOrders();
  const { showToast } = useToast();

  const minDate = new Date().toISOString().split('T')[0];

  const filteredOrders = useMemo(() => {
    let result = orders;
    if (activeTab === 'active') result = result.filter(o => o.status !== 'completed' && o.status !== 'cancelled');
    else if (activeTab === 'completed') result = result.filter(o => o.status === 'completed');

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(o => o.proName.toLowerCase().includes(q) || o.serviceName.toLowerCase().includes(q));
    }
    return result;
  }, [activeTab, orders, searchQuery]);

  function handleOpenReschedule(order: Order) {
    setRescheduleTarget(order);
    setRescheduleDate(order.date >= minDate ? order.date : minDate);
    setRescheduleTime(order.time);
  }

  async function handleCancelOrder(order: Order) {
    const confirmed = window.confirm(`Cancelar o pedido de ${order.serviceName}?`);
    if (!confirmed) return;

    const { error } = await updateOrderStatus(order.id, 'cancelled');
    if (error) {
      showToast(error, 'error');
      return;
    }

    showToast('Pedido cancelado', 'success');
  }

  async function handleConfirmReschedule() {
    if (!rescheduleTarget) return;
    if (!rescheduleDate || !rescheduleTime) {
      showToast('Informe nova data e horário', 'error');
      return;
    }

    setIsSavingSchedule(true);
    try {
      const { error } = await rescheduleOrder(rescheduleTarget.id, rescheduleDate, rescheduleTime);
      if (error) {
        showToast(error, 'error');
        return;
      }

      showToast('Pedido reagendado com sucesso', 'success');
      setRescheduleTarget(null);
    } finally {
      setIsSavingSchedule(false);
    }
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="bg-white pt-12 pb-0 px-4 shadow-sm sticky top-0 z-20">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Meus Pedidos</h1>

        <div className="relative flex">
          {TABS.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'flex-1 pb-3 text-sm font-semibold text-center transition-colors relative',
                activeTab === tab.key ? 'text-blue-600' : 'text-gray-400',
              )}
            >
              {tab.label}
              {activeTab === tab.key && (
                <motion.div
                  layoutId="orders-tab-underline"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full"
                />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 pt-3 pb-1 bg-gray-50">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Buscar por profissional ou serviço..."
            className="w-full pl-9 pr-9 py-2.5 rounded-xl bg-white border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 active:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center py-20"
            >
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </motion.div>
          ) : filteredOrders.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20 text-gray-400"
            >
              <CalendarX2 className="w-16 h-16 mb-4" />
              <p className="font-semibold text-lg">Nenhum pedido encontrado</p>
              <p className="text-sm mt-1">Seus pedidos aparecerão aqui</p>
            </motion.div>
          ) : (
            <motion.div key={activeTab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
              {filteredOrders.map((order, i) => (
                <div key={order.id}>
                  <OrderCard
                    order={order}
                    index={i}
                    onNavigate={onNavigate}
                    onCancel={handleCancelOrder}
                    onReschedule={handleOpenReschedule}
                  />
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {rescheduleTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-50 flex items-end"
            onClick={() => setRescheduleTarget(null)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 24, stiffness: 280 }}
              onClick={event => event.stopPropagation()}
              className="bg-white rounded-t-3xl w-full max-w-md mx-auto p-5 shadow-xl"
            >
              <h2 className="text-lg font-bold text-gray-900">Reagendar serviço</h2>
              <p className="text-sm text-gray-500 mt-1">{rescheduleTarget.serviceName}</p>

              <div className="grid grid-cols-2 gap-3 mt-5">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Nova data</label>
                  <input
                    type="date"
                    min={minDate}
                    value={rescheduleDate}
                    onChange={event => setRescheduleDate(event.target.value)}
                    className="w-full px-3 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Novo horário</label>
                  <input
                    type="time"
                    value={rescheduleTime}
                    onChange={event => setRescheduleTime(event.target.value)}
                    className="w-full px-3 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-5">
                <button
                  onClick={() => setRescheduleTarget(null)}
                  className="flex-1 py-3 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleConfirmReschedule}
                  disabled={isSavingSchedule}
                  className="flex-1 py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold disabled:opacity-60"
                >
                  {isSavingSchedule ? 'Salvando...' : 'Confirmar'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
