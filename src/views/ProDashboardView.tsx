import React from 'react';
import { TrendingUp, Star, Calendar, CheckCircle, GraduationCap, ShieldCheck, ChevronRight, MapPin } from 'lucide-react';
import { ViewState } from '../App';
import { motion } from 'motion/react';

export function ProDashboardView({ onNavigate }: { onNavigate: (view: ViewState) => void }) {
  return (
    <div className="flex flex-col h-full bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-gray-900 pt-12 pb-6 px-4 shadow-md rounded-b-3xl text-white relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-3">
              <img src="https://picsum.photos/seed/carlos/150/150" alt="Profile" className="w-12 h-12 rounded-full border-2 border-green-500 object-cover" />
              <div>
                <h1 className="font-bold text-lg">Olá, Carlos!</h1>
                <div className="flex items-center mt-1 space-x-2">
                  <div className="flex items-center text-yellow-400 text-sm font-medium">
                    <Star className="w-4 h-4 fill-current mr-1" />
                    4.9 (124 avaliações)
                  </div>
                  <span className="bg-white/20 text-white text-[10px] px-2 py-0.5 rounded-full backdrop-blur-sm border border-white/30">
                    Membro Fundador (0% Taxa)
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
              <p className="text-xs text-gray-400 mb-1">Ganhos do Mês</p>
              <h2 className="text-2xl font-bold text-white">R$ 4.250</h2>
              <div className="flex items-center text-green-400 text-xs mt-2 font-medium">
                <TrendingUp className="w-3 h-3 mr-1" />
                +12% vs mês passado
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
              <p className="text-xs text-gray-400 mb-1">Serviços Concluídos</p>
              <h2 className="text-2xl font-bold text-white">18</h2>
              <div className="flex items-center text-gray-300 text-xs mt-2">
                <CheckCircle className="w-3 h-3 mr-1" />
                Taxa de 98%
              </div>
            </div>
          </div>
        </div>
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-green-500/20 rounded-full blur-3xl" />
      </div>

      <div className="p-4 space-y-6">
        {/* IA Pricing Alert */}
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-start shadow-sm">
            <ShieldCheck className="w-6 h-6 text-green-600 mr-3 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-green-900 text-sm">IA de Precificação Ativa</h3>
              <p className="text-xs text-green-800 mt-1">Seus preços estão dentro da margem justa da sua região. Isso garante sua visibilidade no topo das buscas.</p>
            </div>
          </div>
        </motion.section>

        {/* Upcoming Jobs */}
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-gray-900">Próximos Serviços</h3>
            <button onClick={() => onNavigate({ name: 'pro_agenda' })} className="text-sm text-green-600 font-medium">Ver Agenda</button>
          </div>
          
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h4 className="font-bold text-gray-900">Instalação Split 9.000 BTUs</h4>
                <p className="text-sm text-gray-500">Cliente: João Pedro</p>
              </div>
              <span className="text-xs font-bold px-2 py-1 rounded-md bg-blue-100 text-blue-800">
                Hoje, 14:00
              </span>
            </div>
            <div className="flex items-center text-sm text-gray-600 mb-4">
              <MapPin className="w-4 h-4 mr-2 text-gray-400" />
              Rua das Palmeiras, 456 - Centro
            </div>
            
            <div className="flex space-x-2">
              <button className="flex-1 bg-green-600 text-white font-bold py-2 rounded-xl text-sm">
                Iniciar Serviço
              </button>
              <button onClick={() => onNavigate({ name: 'chat', orderId: 'ord1' })} className="flex-1 bg-gray-100 text-gray-700 font-bold py-2 rounded-xl text-sm">
                Mensagem
              </button>
            </div>
          </div>
        </motion.section>

        {/* MeChama Academy */}
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-gray-900">MeChama Academy</h3>
          </div>
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-5 text-white shadow-md relative overflow-hidden">
            <div className="relative z-10 w-2/3">
              <h4 className="font-bold text-lg mb-1">Especialize-se</h4>
              <p className="text-xs opacity-90 mb-3">Faça o curso de "Atendimento de Excelência" e ganhe o selo Top Pro.</p>
              <button onClick={() => onNavigate({ name: 'academy' })} className="text-xs font-semibold bg-white text-blue-700 px-3 py-1.5 rounded-lg flex items-center">
                Acessar Cursos <ChevronRight className="w-3 h-3 ml-1" />
              </button>
            </div>
            <GraduationCap className="absolute -right-4 -bottom-4 w-32 h-32 text-white opacity-20" />
          </div>
        </motion.section>

        {/* Financial Overview */}
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h3 className="font-bold text-gray-900 mb-3">Financeiro (Escrow)</h3>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-500">A liberar (em andamento)</span>
              <span className="font-bold text-gray-900">R$ 850,00</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Disponível para saque</span>
              <span className="font-bold text-green-600">R$ 1.250,00</span>
            </div>
            <button 
              onClick={() => onNavigate({ name: 'wallet' })}
              className="w-full mt-4 bg-gray-50 text-gray-700 font-bold py-2 rounded-xl text-sm border border-gray-200"
            >
              Acessar MeChama Pay
            </button>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
