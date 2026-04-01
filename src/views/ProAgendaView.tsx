import React from 'react';
import { MapPin, Clock, CheckCircle2, MessageCircle } from 'lucide-react';
import { ViewState } from '../App';
import { motion } from 'motion/react';

export function ProAgendaView({ onNavigate }: { onNavigate: (view: ViewState) => void }) {
  return (
    <div className="flex flex-col h-full bg-gray-50 pb-20">
      <div className="bg-white pt-12 pb-4 px-4 shadow-sm sticky top-0 z-20">
        <h1 className="text-2xl font-bold text-gray-900">Minha Agenda</h1>
        
        <div className="flex space-x-2 mt-4 overflow-x-auto pb-2 scrollbar-hide">
          {['Hoje', 'Amanhã', '15 Abr', '16 Abr', '17 Abr'].map((day, idx) => (
            <button key={idx} className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium transition-colors ${idx === 0 ? 'bg-green-600 text-white shadow-md' : 'bg-gray-100 text-gray-600'}`}>
              {day}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 space-y-4">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-4 rounded-2xl shadow-sm border border-green-200 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-green-500"></div>
          <div className="flex justify-between items-start mb-3">
            <div>
              <h3 className="font-bold text-gray-900">Instalação Split 9.000 BTUs</h3>
              <p className="text-sm text-gray-500">Cliente: João Pedro</p>
            </div>
            <span className="text-xs font-bold px-2 py-1 rounded-md bg-green-100 text-green-800">
              14:00
            </span>
          </div>
          
          <div className="flex flex-col space-y-2 mt-4 mb-4">
            <div className="flex items-center text-sm text-gray-600">
              <MapPin className="w-4 h-4 mr-2 text-gray-400" />
              Rua das Palmeiras, 456 - Centro
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <Clock className="w-4 h-4 mr-2 text-gray-400" />
              Duração estimada: 2h
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button className="bg-green-600 text-white font-bold py-2.5 rounded-xl text-sm flex items-center justify-center">
              <MapPin className="w-4 h-4 mr-2" />
              Navegar
            </button>
            <button onClick={() => onNavigate({ name: 'chat', orderId: 'ord1' })} className="bg-blue-50 text-blue-700 font-bold py-2.5 rounded-xl text-sm flex items-center justify-center">
              <MessageCircle className="w-4 h-4 mr-2" />
              Chat
            </button>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 opacity-70">
          <div className="flex justify-between items-start mb-3">
            <div>
              <h3 className="font-bold text-gray-900">Manutenção Preventiva</h3>
              <p className="text-sm text-gray-500">Cliente: Maria Silva</p>
            </div>
            <span className="text-xs font-bold px-2 py-1 rounded-md bg-gray-100 text-gray-600">
              09:00
            </span>
          </div>
          <div className="flex items-center text-sm text-green-600 font-medium mt-2">
            <CheckCircle2 className="w-4 h-4 mr-1" />
            Concluído e Pago
          </div>
        </motion.div>
      </div>
    </div>
  );
}
