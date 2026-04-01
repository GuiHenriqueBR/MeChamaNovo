import React from 'react';
import { CalendarClock, CheckCircle, Clock, MapPin } from 'lucide-react';
import { ViewState } from '../App';
import { motion } from 'motion/react';

export function OrdersView({ onNavigate }: { onNavigate: (view: ViewState) => void }) {
  // Mock orders
  const orders = [
    {
      id: 'ord1',
      proName: 'Carlos Silva',
      serviceName: 'Instalação Split 9.000 a 12.000 BTUs',
      date: '15 Abr 2026',
      time: '14:00',
      status: 'pending', // pending, completed
      price: 354.99,
    },
    {
      id: 'ord2',
      proName: 'Ana Souza',
      serviceName: 'Pintura de Quarto (até 15m²)',
      date: '10 Mar 2026',
      time: '09:00',
      status: 'completed',
      price: 404.99,
    }
  ];

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="bg-white pt-12 pb-4 px-4 shadow-sm sticky top-0 z-20">
        <h1 className="text-2xl font-bold text-gray-900">Meus Pedidos</h1>
      </div>

      <div className="p-4 space-y-4">
        {orders.map((order, index) => (
          <motion.div 
            key={order.id} 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100"
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="font-bold text-gray-900">{order.proName}</h3>
                <p className="text-sm text-gray-500">{order.serviceName}</p>
              </div>
              <span className={`text-xs font-bold px-2 py-1 rounded-md ${order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                {order.status === 'pending' ? 'Agendado' : 'Concluído'}
              </span>
            </div>

            <div className="flex flex-col space-y-2 mt-4">
              <div className="flex items-center text-sm text-gray-600">
                <CalendarClock className="w-4 h-4 mr-2 text-gray-400" />
                {order.date} às {order.time}
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                Rua das Flores, 123
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
              <span className="font-bold text-gray-900">R$ {order.price.toFixed(2)}</span>
              {order.status === 'pending' ? (
                <button onClick={() => onNavigate({ name: 'chat', orderId: order.id })} className="text-sm font-semibold text-blue-600 bg-blue-50 px-4 py-2 rounded-xl">
                  Acompanhar / Chat
                </button>
              ) : (
                <button onClick={() => onNavigate({ name: 'review', orderId: order.id })} className="text-sm font-semibold text-gray-600 bg-gray-100 px-4 py-2 rounded-xl hover:bg-gray-200 transition-colors">
                  Avaliar
                </button>
              )}
            </div>
            
            {order.status === 'pending' && (
              <div className="mt-3 bg-blue-50 p-2 rounded-lg flex items-center text-xs text-blue-800">
                <Clock className="w-4 h-4 mr-2 flex-shrink-0" />
                Pagamento retido (Escrow). Liberação após o serviço.
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
