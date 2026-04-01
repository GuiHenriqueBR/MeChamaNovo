import React from 'react';
import { Heart, Ticket, ShieldCheck, ChevronRight, Settings, HelpCircle, LogOut } from 'lucide-react';
import { ViewState } from '../App';
import { motion } from 'motion/react';
import { PROFESSIONALS } from '../data/mock';

export function ClientProfileView({ onNavigate }: { onNavigate: (view: ViewState) => void }) {
  const favoritePros = PROFESSIONALS.slice(1, 3); // Mock favorites

  return (
    <div className="flex flex-col h-full bg-gray-50 pb-20">
      <div className="bg-green-600 pt-12 pb-6 px-4 shadow-md rounded-b-3xl text-white">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-2xl font-bold border-2 border-white/30">
            JD
          </div>
          <div>
            <h1 className="text-xl font-bold">João Dias</h1>
            <p className="text-green-100 text-sm">Membro desde Março, 2026</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Fidelidade & Cupons */}
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center mb-2">
                <Ticket className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-gray-900">3 Cupons</h3>
              <p className="text-xs text-gray-500">Disponíveis</p>
            </div>
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mb-2">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-gray-900">Nível Ouro</h3>
              <p className="text-xs text-gray-500">Programa Fidelidade</p>
            </div>
          </div>
        </motion.section>

        {/* Favoritos */}
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-gray-900 flex items-center">
              <Heart className="w-5 h-5 mr-2 text-red-500" />
              Profissionais Favoritos
            </h3>
          </div>
          <div className="space-y-3">
            {favoritePros.map((pro) => (
              <motion.div 
                key={pro.id}
                whileTap={{ scale: 0.98 }}
                onClick={() => onNavigate({ name: 'profile', proId: pro.id })}
                className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-3 cursor-pointer"
              >
                <img src={pro.avatar} alt={pro.name} className="w-12 h-12 rounded-full object-cover" />
                <div className="flex-1">
                  <h4 className="font-bold text-gray-900 text-sm">{pro.name}</h4>
                  <p className="text-xs text-gray-500">{pro.category}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Menu Options */}
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <button className="w-full flex items-center justify-between p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors">
              <div className="flex items-center text-gray-700">
                <Settings className="w-5 h-5 mr-3 text-gray-400" />
                <span className="font-medium text-sm">Configurações da Conta</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>
            <button className="w-full flex items-center justify-between p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors">
              <div className="flex items-center text-gray-700">
                <HelpCircle className="w-5 h-5 mr-3 text-gray-400" />
                <span className="font-medium text-sm">Central de Ajuda</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>
            <button className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors text-red-600">
              <div className="flex items-center">
                <LogOut className="w-5 h-5 mr-3" />
                <span className="font-medium text-sm">Sair da Conta</span>
              </div>
            </button>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
