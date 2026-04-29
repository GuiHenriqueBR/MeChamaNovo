import { useState } from 'react';
import {
  ArrowLeft, MapPin, CalendarClock, Clock, CreditCard, Banknote, Wallet,
  MessageCircle, CheckCircle2, XCircle, AlertTriangle, Download, RotateCcw,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { useToast } from '../components/Toast';
import { useOrder, useOrders } from '../hooks/useData';
import { isDemoModeEnabled, isPaymentGatewayConfigured } from '../lib/supabase';
import { cn } from '../lib/utils';
import type { ElementType } from 'react';
import type { ViewState } from '../App';
import type { Order, OrderStatus, PaymentStatus } from '../data/mock';

interface OrderDetailViewProps {
  orderId: string;
  onNavigate: (view: ViewState) => void;
  role: 'client' | 'pro';
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  awaiting_payment: 'Aguardando Pagamento',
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

const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: 'Pendente',
  escrow: 'Em Custódia',
  released: 'Liberado',
  refunded: 'Reembolsado',
};

const PAYMENT_STATUS_COLORS: Record<PaymentStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  escrow: 'bg-blue-100 text-blue-800',
  released: 'bg-green-100 text-green-800',
  refunded: 'bg-purple-100 text-purple-800',
};

const PAYMENT_METHOD_CONFIG: Record<string, { icon: ElementType; label: string }> = {
  pix: { icon: Banknote, label: 'Pix' },
  card: { icon: CreditCard, label: 'Cartão de Crédito' },
  wallet: { icon: Wallet, label: 'MeChama Pay' },
};

function formatDateTime(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
    + ' às '
    + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

function TimelineSection({ order }: { order: Order }) {
  const lastIndex = order.timeline.length - 1;

  return (
    <div className="space-y-0">
      {order.timeline.map((entry, i) => {
        const isLast = i === lastIndex;
        return (
          <div key={i} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div className={cn(
                'w-3 h-3 rounded-full mt-1.5 flex-shrink-0',
                isLast ? 'bg-blue-500 ring-4 ring-blue-100' : 'bg-gray-300',
              )} />
              {!isLast && <div className="w-0.5 flex-1 bg-gray-200 my-1" />}
            </div>
            <div className={cn('pb-5', isLast && 'pb-0')}>
              <p className={cn('text-sm font-semibold', isLast ? 'text-blue-700' : 'text-gray-700')}>
                {entry.label}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">{formatDateTime(entry.date)}</p>
              <p className="text-xs text-gray-500 mt-0.5">{entry.description}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function OrderDetailView({ orderId, onNavigate, role }: OrderDetailViewProps) {
  const { showToast } = useToast();
  const [showRescheduleForm, setShowRescheduleForm] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [isSubmittingAction, setIsSubmittingAction] = useState(false);

  const { order, loading: orderLoading } = useOrder(orderId);
  const { updateOrderStatus, rescheduleOrder } = useOrders();
  const minDate = new Date().toISOString().split('T')[0];

  if (orderLoading) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-gray-50 p-6 text-center">
        <XCircle className="w-16 h-16 text-gray-300 mb-4" />
        <p className="text-lg font-semibold text-gray-600">Pedido não encontrado</p>
        <button onClick={() => onNavigate({ name: 'orders' })} className="mt-4 text-blue-600 font-semibold">
          Voltar para pedidos
        </button>
      </div>
    );
  }

  const paymentConfig = PAYMENT_METHOD_CONFIG[order.paymentMethod];
  const PaymentIcon = paymentConfig.icon;

  async function runOrderAction(action: () => Promise<{ error: string | null }>, successMessage: string, shouldNavigate = false) {
    setIsSubmittingAction(true);
    try {
      const { error } = await action();
      if (error) {
        showToast(error, 'error');
        return false;
      }

      showToast(successMessage, 'success');
      if (shouldNavigate) onNavigate({ name: 'orders' });
      return true;
    } finally {
      setIsSubmittingAction(false);
    }
  }

  function handleCancel() {
    const confirmed = window.confirm('Tem certeza que deseja cancelar este pedido? Esta ação não pode ser desfeita.');
    if (!confirmed) return;

    void runOrderAction(
      () => updateOrderStatus(order.id, 'cancelled'),
      'Pedido cancelado com sucesso',
      true,
    );
  }

  function handleComplete() {
    void runOrderAction(
      () => updateOrderStatus(order.id, 'completed'),
      'Serviço marcado como concluído!',
      true,
    );
  }

  function handlePayment() {
    if (!isDemoModeEnabled()) {
      const message = isPaymentGatewayConfigured()
        ? 'Confirmação de pagamento precisa vir do provedor integrado, não de uma ação local.'
        : 'Gateway de pagamento não configurado. Não é possível confirmar cobrança real.';

      showToast(message, 'error');
      return;
    }

    void runOrderAction(
      () => updateOrderStatus(order.id, 'confirmed'),
      'Pagamento confirmado em modo demo. Valor simulado em custódia.',
    );
  }

  function handleDownloadReceipt() {
    if (!isDemoModeEnabled()) {
      showToast('Comprovante real precisa ser gerado pelo gateway/fiscal antes de baixar.', 'error');
      return;
    }

    showToast('Comprovante gerado em modo demo.', 'info');
  }

  function handleOpenReschedule() {
    setRescheduleDate(order.date >= minDate ? order.date : minDate);
    setRescheduleTime(order.time);
    setShowRescheduleForm(true);
  }

  async function handleConfirmReschedule() {
    if (!rescheduleDate || !rescheduleTime) {
      showToast('Informe nova data e horário', 'error');
      return;
    }

    const wasRescheduled = await runOrderAction(
      () => rescheduleOrder(order.id, rescheduleDate, rescheduleTime),
      'Pedido reagendado com sucesso',
    );
    if (wasRescheduled) setShowRescheduleForm(false);
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white pt-12 pb-4 px-4 shadow-sm sticky top-0 z-20 flex items-center gap-3">
        <button
          onClick={() => onNavigate({ name: 'orders' })}
          className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg font-bold text-gray-900 truncate">Detalhes do Pedido #{order.id}</h1>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-8">
        {/* Status Badge */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex justify-center">
          <span className={cn('text-sm font-bold px-4 py-2 rounded-xl', STATUS_COLORS[order.status])}>
            {STATUS_LABELS[order.status]}
          </span>
        </motion.div>

        {/* Service Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
        >
          <div className="flex items-center gap-3 mb-4">
            <img
              src={order.proAvatar}
              alt={role === 'client' ? order.proName : order.clientName}
              className="w-14 h-14 rounded-full object-cover"
            />
            <div className="min-w-0">
              <h2 className="font-bold text-gray-900">{role === 'client' ? order.proName : order.clientName}</h2>
              <p className="text-sm text-gray-500">{order.serviceName}</p>
            </div>
          </div>

          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <span>{formatDate(order.date)} às {order.time}</span>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
              <span>
                {order.address.street}, {order.address.number}
                {order.address.complement && ` - ${order.address.complement}`},
                {' '}{order.address.neighborhood} — {order.address.city}/{order.address.state}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Problem Description */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
        >
          <h3 className="font-bold text-gray-900 mb-2">Descrição do Problema</h3>
          <p className="text-sm text-gray-600 leading-relaxed">{order.problemDescription}</p>
        </motion.div>

        {/* Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
        >
          <h3 className="font-bold text-gray-900 mb-4">Linha do Tempo</h3>
          <TimelineSection order={order} />
        </motion.div>

        {/* Payment Info */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
        >
          <h3 className="font-bold text-gray-900 mb-3">Pagamento</h3>

          <div className="flex items-center gap-2 mb-3">
            <PaymentIcon className="w-5 h-5 text-gray-500" />
            <span className="text-sm text-gray-700">{paymentConfig.label}</span>
            <span className={cn('ml-auto text-[11px] font-bold px-2 py-0.5 rounded-lg', PAYMENT_STATUS_COLORS[order.paymentStatus])}>
              {PAYMENT_STATUS_LABELS[order.paymentStatus]}
            </span>
          </div>

          <div className="space-y-1 text-sm border-t border-gray-100 pt-3">
            <div className="flex justify-between text-gray-600">
              <span>Serviço</span>
              <span>R$ {order.price.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Taxa MeChama</span>
              <span>R$ {order.fee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-gray-900 pt-1 border-t border-gray-100 mt-1">
              <span>Total</span>
              <span>R$ {order.total.toFixed(2)}</span>
            </div>
          </div>
        </motion.div>

        {/* Photos */}
        {order.photos.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
          >
            <h3 className="font-bold text-gray-900 mb-3">Fotos</h3>
            <div className="grid grid-cols-3 gap-2">
              {order.photos.map((photo, i) => (
                <img key={i} src={photo} alt={`Foto ${i + 1}`} className="w-full h-24 object-cover rounded-xl" />
              ))}
            </div>
          </motion.div>
        )}

        {/* Reschedule Form */}
        <AnimatePresence>
          {showRescheduleForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-white rounded-2xl p-4 shadow-sm border border-blue-200 overflow-hidden"
            >
              <h3 className="font-bold text-blue-800 mb-3">Reagendar Serviço</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Nova data</label>
                  <input
                    type="date"
                    min={minDate}
                    value={rescheduleDate}
                    onChange={e => setRescheduleDate(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Novo horário</label>
                  <input
                    type="time"
                    value={rescheduleTime}
                    onChange={e => setRescheduleTime(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
                  />
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => setShowRescheduleForm(false)}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-gray-600 bg-gray-100"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleConfirmReschedule}
                  disabled={isSubmittingAction}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 disabled:opacity-60"
                >
                  {isSubmittingAction ? 'Salvando...' : 'Confirmar'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-3"
        >
          {order.status === 'awaiting_payment' && role === 'client' && (
            <button disabled={isSubmittingAction} onClick={handlePayment} className="w-full py-3 rounded-xl font-bold text-white bg-blue-600 disabled:opacity-60 flex items-center justify-center gap-2">
              <Wallet className="w-5 h-5" />
              Realizar Pagamento
            </button>
          )}

          {order.status === 'in_progress' && role === 'pro' && (
            <button disabled={isSubmittingAction} onClick={handleComplete} className="w-full py-3 rounded-xl font-bold text-white bg-blue-600 disabled:opacity-60 flex items-center justify-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              Marcar como Concluído
            </button>
          )}

          {order.canReview && (
            <button
              onClick={() => onNavigate({ name: 'review', orderId: order.id })}
              className="w-full py-3 rounded-xl font-bold text-white bg-blue-600 flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-5 h-5" />
              Avaliar Profissional
            </button>
          )}

          <button
            onClick={() => onNavigate({ name: 'chat', orderId: order.id })}
            className="w-full py-3 rounded-xl font-bold text-blue-700 bg-blue-50 border border-blue-200 flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-5 h-5" />
            Conversar
          </button>

          {(order.status === 'scheduled' || order.status === 'confirmed') && (
            <button
              onClick={handleOpenReschedule}
              className="w-full py-3 rounded-xl font-bold text-blue-600 bg-blue-50 border border-blue-200 flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-5 h-5" />
              Reagendar Serviço
            </button>
          )}

          {order.status === 'completed' && (
            <button
              onClick={handleDownloadReceipt}
              className="w-full py-3 rounded-xl font-bold text-gray-700 bg-gray-50 border border-gray-200 flex items-center justify-center gap-2"
            >
              <Download className="w-5 h-5" />
              Baixar Comprovante
            </button>
          )}

          {order.canDispute && (
            <button
              onClick={() => onNavigate({ name: 'dispute', orderId: order.id })}
              className="w-full py-3 rounded-xl font-bold text-orange-600 bg-orange-50 border border-orange-200 flex items-center justify-center gap-2"
            >
              <AlertTriangle className="w-5 h-5" />
              Abrir Disputa
            </button>
          )}

          {order.canCancel && (
            <button disabled={isSubmittingAction} onClick={handleCancel} className="w-full py-3 rounded-xl font-bold text-red-600 bg-red-50 border border-red-200 disabled:opacity-60 flex items-center justify-center gap-2">
              <XCircle className="w-5 h-5" />
              Cancelar Pedido
            </button>
          )}
        </motion.div>
      </div>
    </div>
  );
}
