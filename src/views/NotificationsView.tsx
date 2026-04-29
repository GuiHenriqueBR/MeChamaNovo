import React, { useMemo } from 'react';
import { ArrowLeft, Bell, CalendarClock, CheckCheck, DollarSign, Star, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { useToast } from '../components/Toast';
import { useNotifications } from '../hooks/useData';
import { cn } from '../lib/utils';

import type { ViewState } from '../App';
import type { Notification } from '../data/mock';

interface NotificationsViewProps {
  onNavigate: (view: ViewState) => void;
}

const TYPE_CONFIG: Record<Notification['type'], { icon: React.ElementType; bg: string; color: string }> = {
  order: { icon: CalendarClock, bg: 'bg-blue-50', color: 'text-blue-600' },
  payment: { icon: DollarSign, bg: 'bg-green-50', color: 'text-green-600' },
  review: { icon: Star, bg: 'bg-yellow-50', color: 'text-yellow-600' },
  promotion: { icon: Tag, bg: 'bg-orange-50', color: 'text-orange-600' },
  system: { icon: Bell, bg: 'bg-gray-100', color: 'text-gray-600' },
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'agora';
  if (minutes < 60) return `${minutes}min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'ontem';
  if (days < 7) return `${days}d`;
  return new Date(dateStr).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

function groupByDate(notifications: Notification[]): Record<string, Notification[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const groups: Record<string, Notification[]> = {};

  for (const n of notifications) {
    const d = new Date(n.date);
    d.setHours(0, 0, 0, 0);

    let key: string;
    if (d.getTime() >= today.getTime()) key = 'Hoje';
    else if (d.getTime() >= yesterday.getTime()) key = 'Ontem';
    else key = 'Anteriores';

    if (!groups[key]) groups[key] = [];
    groups[key].push(n);
  }

  return groups;
}

export function NotificationsView({ onNavigate }: NotificationsViewProps) {
  const { showToast } = useToast();
  const { loading, markAllAsRead, markAsRead, notifications, unreadCount } = useNotifications();

  const grouped = useMemo(() => groupByDate(notifications), [notifications]);

  async function markAllRead() {
    await markAllAsRead();
    showToast('Todas as notificações marcadas como lidas', 'success');
  }

  const groupOrder = ['Hoje', 'Ontem', 'Anteriores'];

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 pt-12 pb-4 px-4">
        <div className="flex items-center gap-3">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => onNavigate({ name: 'home' })}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100"
          >
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </motion.button>
          <h1 className="text-xl font-bold text-gray-900">Notificações</h1>
          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {unreadCount}
            </span>
          )}
          {unreadCount > 0 && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={markAllRead}
              className="ml-auto flex items-center gap-1 text-xs text-blue-600 font-medium"
            >
              <CheckCheck className="w-4 h-4" />
              Marcar lidas
            </motion.button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
          </div>
        ) : notifications.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-4">
              <Bell className="w-10 h-10 text-gray-300" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Nenhuma notificação</h2>
            <p className="text-sm text-gray-500">Você está em dia! Novas notificações aparecerão aqui.</p>
          </motion.div>
        ) : (
          <div className="space-y-6">
            {groupOrder.map(groupName => {
              const items = grouped[groupName];
              if (!items?.length) return null;

              return (
                <div key={groupName}>
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-1">
                    {groupName}
                  </h3>
                  <div className="space-y-2">
                    <AnimatePresence>
                      {items.map((notification, i) => {
                        const config = TYPE_CONFIG[notification.type];
                        const Icon = config.icon;

                        return (
                          <motion.div
                            key={notification.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, x: -80, height: 0, marginBottom: 0 }}
                            transition={{ delay: i * 0.03, duration: 0.2 }}
                            onClick={() => void markAsRead(notification.id)}
                            className={cn(
                              'relative rounded-xl p-3.5 border transition-colors cursor-pointer',
                              notification.read
                                ? 'bg-white border-gray-100'
                                : 'bg-blue-50/50 border-blue-100'
                            )}
                          >
                            <div className="flex gap-3">
                              {/* Icon */}
                              <div className={cn('w-10 h-10 rounded-full flex items-center justify-center shrink-0', config.bg)}>
                                <Icon className={cn('w-5 h-5', config.color)} />
                              </div>

                              {/* Content */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <h4 className={cn('text-sm font-medium', notification.read ? 'text-gray-700' : 'text-gray-900')}>
                                      {notification.title}
                                    </h4>
                                    {!notification.read && (
                                      <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                                    )}
                                  </div>
                                </div>
                                <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{notification.message}</p>
                                <span className="text-[10px] text-gray-400 mt-1 block">{timeAgo(notification.date)}</span>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
