import React, { useState } from 'react';
import { ArrowLeft, Sparkles, ShieldCheck, Info } from 'lucide-react';
import { ViewState } from '../App';
import { motion } from 'motion/react';

export function CreateServiceView({ onNavigate }: { onNavigate: (view: ViewState) => void }) {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [price, setPrice] = useState('');
  const [isCheckingPrice, setIsCheckingPrice] = useState(false);
  const [priceStatus, setPriceStatus] = useState<'idle' | 'checking' | 'fair' | 'low'>('idle');

  const handleCheckPrice = () => {
    if (!price) return;
    setIsCheckingPrice(true);
    setPriceStatus('checking');
    
    // Simulate AI check
    setTimeout(() => {
      setIsCheckingPrice(false);
      const numPrice = parseFloat(price);
      if (numPrice >= 150) {
        setPriceStatus('fair');
      } else {
        setPriceStatus('low');
      }
    }, 1500);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (priceStatus === 'low') {
      alert('O preço está abaixo do mínimo sugerido pela IA para a sua região. Ajuste para manter a qualidade do ecossistema.');
      return;
    }
    alert('Serviço criado com sucesso!');
    onNavigate({ name: 'pro_profile' });
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="bg-white pt-12 pb-4 px-4 shadow-sm sticky top-0 z-20 flex items-center">
        <button onClick={() => onNavigate({ name: 'pro_profile' })} className="p-2 -ml-2 mr-2 text-gray-600 hover:bg-gray-100 rounded-full">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg font-bold text-gray-900">Novo Serviço</h1>
      </div>

      <div className="p-4 flex-1 overflow-y-auto">
        <form onSubmit={handleSave} className="space-y-5">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
            <label className="block text-sm font-bold text-gray-900 mb-1">Nome do Serviço</label>
            <input 
              type="text" 
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Instalação de Ar-condicionado Split"
              className="w-full border-b border-gray-200 py-2 text-sm focus:border-green-500 outline-none transition-colors"
            />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
            <label className="block text-sm font-bold text-gray-900 mb-1">Descrição</label>
            <p className="text-xs text-gray-500 mb-2">Deixe claro o que está incluso e o que é cobrado à parte.</p>
            <textarea 
              required
              rows={3}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Ex: Incluso mão de obra e tubulação até 3m. Suporte externo não incluso."
              className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none resize-none"
            />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
            <label className="block text-sm font-bold text-gray-900 mb-1">Preço (R$)</label>
            <div className="flex items-center space-x-3">
              <input 
                type="number" 
                required
                value={price}
                onChange={(e) => {
                  setPrice(e.target.value);
                  setPriceStatus('idle');
                }}
                onBlur={handleCheckPrice}
                placeholder="0,00"
                className="w-1/2 border-b border-gray-200 py-2 text-lg font-bold text-gray-900 focus:border-green-500 outline-none transition-colors"
              />
              
              {priceStatus === 'checking' && (
                <div className="flex items-center text-xs text-blue-600 font-medium animate-pulse">
                  <Sparkles className="w-4 h-4 mr-1" /> Analisando IA...
                </div>
              )}
              {priceStatus === 'fair' && (
                <div className="flex items-center text-xs text-green-600 font-bold bg-green-50 px-2 py-1 rounded-md border border-green-100">
                  <ShieldCheck className="w-4 h-4 mr-1" /> Preço Justo IA
                </div>
              )}
              {priceStatus === 'low' && (
                <div className="flex items-center text-xs text-red-600 font-bold bg-red-50 px-2 py-1 rounded-md border border-red-100">
                  <Info className="w-4 h-4 mr-1" /> Abaixo do Mínimo
                </div>
              )}
            </div>

            {priceStatus === 'low' && (
              <div className="mt-3 p-3 bg-red-50 rounded-xl border border-red-100 text-xs text-red-800">
                A IA do MeChama sugere um preço mínimo de <strong>R$ 150,00</strong> para este serviço na sua região. Ajuste o valor para prosseguir.
              </div>
            )}
            {priceStatus === 'fair' && (
              <div className="mt-3 p-3 bg-green-50 rounded-xl border border-green-100 text-xs text-green-800">
                Excelente! Seu preço está dentro da média da região e receberá o selo de destaque nas buscas.
              </div>
            )}
          </motion.div>

          <motion.button 
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={priceStatus === 'low' || !name || !price}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl shadow-md transition-colors mt-6"
          >
            Salvar Serviço
          </motion.button>
        </form>
      </div>
    </div>
  );
}
