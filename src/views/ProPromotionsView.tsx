import React, { useState } from 'react';
import { ArrowLeft, Tag, Plus, Percent, Calendar } from 'lucide-react';
import { ViewState } from '../App';
import { motion } from 'motion/react';

export function ProPromotionsView({ onNavigate }: { onNavigate: (view: ViewState) => void }) {
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="flex flex-col h-full bg-gray-50 pb-20">
      <div className="bg-white pt-12 pb-4 px-4 shadow-sm sticky top-0 z-20 flex items-center justify-between">
        <div className="flex items-center">
          <button onClick={() => onNavigate({ name: 'pro_profile' })} className="p-2 -ml-2 mr-2 text-gray-600 hover:bg-gray-100 rounded-full">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-bold text-gray-900">Promoções e Cupons</h1>
        </div>
        {!showForm && (
          <button onClick={() => setShowForm(true)} className="p-2 bg-green-100 text-green-700 rounded-full">
            <Plus className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="p-4 flex-1 overflow-y-auto">
        {showForm ? (
          <motion.form 
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
            onSubmit={(e) => { e.preventDefault(); setShowForm(false); alert('Cupom criado com sucesso!'); }}
          >
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
              <label className="block text-sm font-bold text-gray-900 mb-1">Código do Cupom</label>
              <input type="text" placeholder="Ex: VERAO10" className="w-full border-b border-gray-200 py-2 text-sm focus:border-green-500 outline-none uppercase" required />
            </div>
            
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex space-x-4">
              <div className="flex-1">
                <label className="block text-sm font-bold text-gray-900 mb-1">Desconto (%)</label>
                <div className="flex items-center">
                  <Percent className="w-4 h-4 text-gray-400 mr-2" />
                  <input type="number" placeholder="10" className="w-full border-b border-gray-200 py-2 text-sm focus:border-green-500 outline-none" required />
                </div>
              </div>
              <div className="flex-1">
                <label className="block text-sm font-bold text-gray-900 mb-1">Validade</label>
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                  <input type="date" className="w-full border-b border-gray-200 py-2 text-sm focus:border-green-500 outline-none" required />
                </div>
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl">Cancelar</button>
              <button type="submit" className="flex-1 py-3 bg-green-600 text-white font-bold rounded-xl shadow-md">Salvar Cupom</button>
            </div>
          </motion.form>
        ) : (
          <div className="space-y-4">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-r from-green-500 to-emerald-600 p-5 rounded-2xl text-white shadow-md relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-2">
                  <span className="bg-white/20 px-2 py-1 rounded text-xs font-bold backdrop-blur-sm">ATIVO</span>
                  <span className="font-bold text-lg">10% OFF</span>
                </div>
                <h3 className="font-bold text-xl mb-1">CLIENTENOVO</h3>
                <p className="text-xs text-green-100">Válido até 30/04/2026 • Apenas primeiro serviço</p>
              </div>
              <Tag className="absolute -right-4 -bottom-4 w-24 h-24 text-white opacity-20" />
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white p-5 rounded-2xl border border-gray-200 relative overflow-hidden opacity-60">
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-2">
                  <span className="bg-gray-200 text-gray-600 px-2 py-1 rounded text-xs font-bold">EXPIRADO</span>
                  <span className="font-bold text-lg text-gray-900">R$ 50 OFF</span>
                </div>
                <h3 className="font-bold text-xl mb-1 text-gray-900">DIADAMULHER</h3>
                <p className="text-xs text-gray-500">Válido até 08/03/2026</p>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
