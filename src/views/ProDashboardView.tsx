import { Bell, Briefcase, Calendar, ChevronRight, Clock, Eye, GraduationCap, Star, Tag, TrendingUp, UserCircle, UserCog, Users, Wallet } from 'lucide-react';
import { motion } from 'motion/react';

import { useOrders, useNotifications, useCurrentPro } from '../hooks/useData';
import { cn } from '../lib/utils';

import type { ViewState } from '../App';
import type { OrderStatus } from '../data/mock';

const STATUS_MAP: Record<OrderStatus, { label: string; color: string }> = {
  awaiting_payment: { label: 'Aguardando Pgto', color: 'bg-yellow-100 text-yellow-800' },
  confirmed: { label: 'Confirmado', color: 'bg-blue-100 text-blue-800' },
  scheduled: { label: 'Agendado', color: 'bg-indigo-100 text-indigo-800' },
  in_progress: { label: 'Em Andamento', color: 'bg-green-100 text-green-800' },
  completed: { label: 'Concluído', color: 'bg-gray-100 text-gray-700' },
  cancelled: { label: 'Cancelado', color: 'bg-red-100 text-red-800' },
  disputed: { label: 'Disputa', color: 'bg-orange-100 text-orange-800' },
};

const quickActions = [
  { icon: Calendar, label: 'Agenda', view: { name: 'pro_agenda' } as ViewState, color: 'bg-blue-50 text-blue-600' },
  { icon: Briefcase, label: 'Meus Serviços', view: { name: 'create_service' } as ViewState, color: 'bg-purple-50 text-purple-600' },
  { icon: Tag, label: 'Promoções', view: { name: 'pro_promotions' } as ViewState, color: 'bg-orange-50 text-orange-600' },
  { icon: GraduationCap, label: 'Academia', view: { name: 'academy' } as ViewState, color: 'bg-indigo-50 text-indigo-600' },
  { icon: Wallet, label: 'Carteira', view: { name: 'wallet' } as ViewState, color: 'bg-emerald-50 text-emerald-600' },
  { icon: UserCog, label: 'Editar Perfil', view: { name: 'pro_profile' } as ViewState, color: 'bg-pink-50 text-pink-600' },
];

const container = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } };

function formatCurrency(value: number): string {
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

interface ProDashboardViewProps {
  onNavigate: (view: ViewState) => void;
  onSwitchRole?: () => void;
  isSwitchingRole?: boolean;
}

export function ProDashboardView({ onNavigate, onSwitchRole, isSwitchingRole = false }: ProDashboardViewProps) {
  const { pro, loading: proLoading } = useCurrentPro();
  const { orders, loading: ordersLoading } = useOrders();
  const { notifications, unreadCount } = useNotifications();

  const activeStatuses: OrderStatus[] = ['confirmed', 'scheduled', 'in_progress', 'awaiting_payment'];
  const activeOrders = orders.filter(o => activeStatuses.includes(o.status));
  const recentOrders = orders.slice(0, 3);
  const now = new Date();
  const monthOrders = orders.filter(order => {
    const orderDate = new Date(`${order.date}T00:00:00`);
    return orderDate.getMonth() === now.getMonth()
      && orderDate.getFullYear() === now.getFullYear()
      && order.status !== 'cancelled';
  });
  const monthlyRevenue = monthOrders.reduce((sum, order) => sum + order.total, 0);
  const pendingRelease = orders
    .filter(order => order.paymentStatus === 'escrow')
    .reduce((sum, order) => sum + order.total, 0);
  const releasedRevenue = Math.max(monthlyRevenue - pendingRelease, 0);
  const releasedPercent = monthlyRevenue > 0 ? Math.round((releasedRevenue / monthlyRevenue) * 100) : 0;
  const uniqueClientsThisMonth = new Set(monthOrders.map(order => order.clientName)).size;

  if (proLoading || !pro) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-full bg-gray-50 pb-20 overflow-y-auto">
      {/* Header */}
      <div className="bg-gray-900 pt-12 pb-6 px-4 rounded-b-3xl text-white relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-blue-500/20 rounded-full blur-3xl" />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <img src={pro.avatar} alt={pro.name} className="w-12 h-12 rounded-full border-2 border-blue-500 object-cover" />
              <div>
                <h1 className="font-bold text-lg">Olá, {pro.name.split(' ')[0]}!</h1>
                <div className="flex items-center gap-1 text-yellow-400 text-sm">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span className="font-medium">{pro.rating}</span>
                  <span className="text-gray-400 text-xs">({pro.reviews} avaliações)</span>
                </div>
              </div>
            </div>
            <button className="relative p-2 bg-white/10 rounded-full">
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-500 text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>

          {/* KPI Grid */}
          <motion.div variants={container} initial="hidden" animate="visible" className="grid grid-cols-2 gap-2.5">
            <motion.div variants={item} className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/10">
              <p className="text-[11px] text-gray-400 mb-0.5">Pedidos Ativos</p>
              <p className="text-2xl font-bold">{activeOrders.length}</p>
            </motion.div>
            <motion.div variants={item} className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/10">
              <p className="text-[11px] text-gray-400 mb-0.5">Avaliação Média</p>
              <div className="flex items-center gap-1">
                <p className="text-2xl font-bold">{pro.rating}</p>
                <Star className="w-4 h-4 text-yellow-400 fill-current" />
              </div>
            </motion.div>
            <motion.div variants={item} className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/10">
              <p className="text-[11px] text-gray-400 mb-0.5">Taxa de Conclusão</p>
              <p className="text-2xl font-bold">{pro.completionRate}%</p>
            </motion.div>
            <motion.div variants={item} className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/10">
              <p className="text-[11px] text-gray-400 mb-0.5">Tempo de Resposta</p>
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4 text-gray-400" />
                <p className="text-lg font-bold">{pro.responseTime}</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      <div className="p-4 space-y-5">
        {/* Financial Overview */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-gray-900">Faturamento do Mês</h2>
            <TrendingUp className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mb-1">R$ {formatCurrency(monthlyRevenue)}</p>
          <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
            <span>Pendente Liberação</span>
            <span className="font-medium text-orange-600">R$ {formatCurrency(pendingRelease)}</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${releasedPercent}%` }} />
          </div>
          <p className="text-xs text-gray-400 mt-1.5">{releasedPercent}% do faturamento já liberado</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <UserCircle className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-900">Perfil cliente</p>
              <p className="text-xs text-gray-500">Alterne para contratar serviços, acompanhar pedidos e favoritos.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSwitchRole}
            disabled={!onSwitchRole || isSwitchingRole}
            className="mt-3 w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {isSwitchingRole ? 'Trocando...' : 'Usar perfil cliente'}
          </button>
        </motion.div>

        {/* Performance Insights */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="grid grid-cols-3 gap-2.5">
          <div className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 text-center">
            <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-2">
              <Eye className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-lg font-bold text-gray-900">{pro.completedJobs}</p>
            <p className="text-[10px] text-gray-500">Serviços Feitos</p>
          </div>
          <div className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 text-center">
            <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-2">
              <Users className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-lg font-bold text-gray-900">{uniqueClientsThisMonth}</p>
            <p className="text-[10px] text-gray-500">Clientes no Mês</p>
          </div>
          <div className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 text-center">
            <div className="w-9 h-9 rounded-full bg-purple-50 flex items-center justify-center mx-auto mb-2">
              <TrendingUp className="w-4 h-4 text-purple-600" />
            </div>
            <p className="text-lg font-bold text-gray-900">{pro.completionRate}%</p>
            <p className="text-[10px] text-gray-500">Conclusão</p>
          </div>
        </motion.div>

        {/* Recent Orders */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-gray-900">Pedidos Recentes</h2>
            <button onClick={() => onNavigate({ name: 'orders' })} className="text-sm text-blue-600 font-medium">Ver todos</button>
          </div>
          <div className="space-y-2.5">
            {recentOrders.map((order, idx) => {
              const statusInfo = STATUS_MAP[order.status];
              return (
                <motion.button
                  key={order.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 + idx * 0.07 }}
                  onClick={() => onNavigate({ name: 'order_detail', orderId: order.id })}
                  className="w-full bg-white rounded-xl p-3 shadow-sm border border-gray-100 flex items-center gap-3 text-left"
                >
                  <img src={order.proAvatar} alt={order.proName} className="w-10 h-10 rounded-full object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm truncate">{order.serviceName}</p>
                    <p className="text-xs text-gray-500">{order.clientName} · {new Date(order.date).toLocaleDateString('pt-BR')}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap', statusInfo.color)}>{statusInfo.label}</span>
                    <ChevronRight className="w-4 h-4 text-gray-300" />
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <h2 className="font-bold text-gray-900 mb-3">Acesso Rápido</h2>
          <div className="grid grid-cols-3 gap-3">
            {quickActions.map((action, idx) => (
              <motion.button
                key={action.label}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.55 + idx * 0.05 }}
                onClick={() => onNavigate(action.view)}
                className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex flex-col items-center gap-2"
              >
                <div className={cn('w-10 h-10 rounded-full flex items-center justify-center', action.color)}>
                  <action.icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-gray-700">{action.label}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
