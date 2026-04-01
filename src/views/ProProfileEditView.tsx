import React from 'react';
import { Settings, Sparkles, Plus, Edit2, ShieldCheck, Tag, ChevronRight } from 'lucide-react';
import { ViewState } from '../App';
import { motion } from 'motion/react';

export function ProProfileEditView({ onNavigate }: { onNavigate: (view: ViewState) => void }) {
  return (
    <div className="flex flex-col h-full bg-gray-50 pb-20">
      <div className="bg-white pt-12 pb-4 px-4 shadow-sm sticky top-0 z-20 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Meu Perfil</h1>
        <button className="p-2 text-gray-600 bg-gray-100 rounded-full">
          <Settings className="w-5 h-5" />
        </button>
      </div>

      <div className="p-4 space-y-6">
        {/* Profile Info */}
        <section className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="relative">
            <img src="https://picsum.photos/seed/carlos/150/150" alt="Profile" className="w-16 h-16 rounded-full object-cover" />
            <button className="absolute bottom-0 right-0 bg-white p-1 rounded-full shadow-md border border-gray-200 text-gray-600">
              <Edit2 className="w-3 h-3" />
            </button>
          </div>
          <div className="flex-1">
            <h2 className="font-bold text-gray-900 text-lg">Carlos Silva</h2>
            <p className="text-sm text-gray-500">Ar-condicionado</p>
          </div>
        </section>

        {/* Promotions Link */}
        <motion.section variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}>
          <button 
            onClick={() => onNavigate({ name: 'pro_promotions' })}
            className="w-full bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center">
              <div className="w-10 h-10 bg-green-50 text-green-600 rounded-full flex items-center justify-center mr-3">
                <Tag className="w-5 h-5" />
              </div>
              <div className="text-left">
                <h3 className="font-bold text-gray-900">Promoções e Cupons</h3>
                <p className="text-xs text-gray-500">Gerencie seus descontos</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
        </motion.section>

        {/* AI Pricing Section */}
        <section>
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-gray-900">Meus Serviços</h3>
            <button onClick={() => onNavigate({ name: 'create_service' })} className="text-sm text-green-600 font-medium flex items-center">
              <Plus className="w-4 h-4 mr-1" /> Adicionar
            </button>
          </div>

          <motion.div 
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
            }}
            className="space-y-4"
          >
            <motion.div variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-bold text-gray-900">Instalação Split 9.000 a 12.000 BTUs</h4>
                <button className="text-gray-400 hover:text-gray-600"><Edit2 className="w-4 h-4" /></button>
              </div>
              <p className="text-sm text-gray-500 mb-3">Incluso tubulação até 3m. Não inclui suporte externo.</p>
              
              <div className="flex items-center justify-between">
                <span className="font-bold text-lg text-gray-900">R$ 350,00</span>
                <div className="bg-green-50 text-green-700 text-xs px-2 py-1 rounded-md flex items-center border border-green-100">
                  <Sparkles className="w-3 h-3 mr-1" />
                  Preço Justo IA
                </div>
              </div>
              
              <div className="mt-3 pt-3 border-t border-gray-100 flex items-start text-xs text-gray-500">
                <ShieldCheck className="w-4 h-4 text-green-500 mr-1.5 flex-shrink-0" />
                <p>A IA do MeChama sugere um mínimo de <strong>R$ 280,00</strong> para este serviço na sua região, garantindo que você não sofra com leilão de preços.</p>
              </div>
            </motion.div>

            <motion.div variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-bold text-gray-900">Limpeza e Higienização</h4>
                <button className="text-gray-400 hover:text-gray-600"><Edit2 className="w-4 h-4" /></button>
              </div>
              <p className="text-sm text-gray-500 mb-3">Limpeza completa da evaporadora e condensadora.</p>
              
              <div className="flex items-center justify-between">
                <span className="font-bold text-lg text-gray-900">R$ 150,00</span>
                <div className="bg-green-50 text-green-700 text-xs px-2 py-1 rounded-md flex items-center border border-green-100">
                  <Sparkles className="w-3 h-3 mr-1" />
                  Preço Justo IA
                </div>
              </div>
            </motion.div>
          </motion.div>
        </section>
      </div>
    </div>
  );
}
