import React, { useState } from 'react';
import { Calendar, Clock, MapPin, ShieldCheck, CreditCard, ArrowLeft } from 'lucide-react';
import { PROFESSIONALS } from '../data/mock';
import { ViewState } from '../App';
import { motion } from 'motion/react';

export function CheckoutView({ proId, serviceId, onNavigate }: { proId: string, serviceId: string, onNavigate: (view: ViewState) => void }) {
  const pro = PROFESSIONALS.find(p => p.id === proId);
  const service = pro?.services.find(s => s.id === serviceId);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  if (!pro || !service) return <div>Serviço não encontrado</div>;

  const taxaCliente = 4.99;
  const total = service.price + taxaCliente;

  const handleConfirm = () => {
    alert('Pedido confirmado! O valor foi retido (Escrow) e será liberado após a conclusão.');
    onNavigate({ name: 'orders' });
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-white pt-12 pb-4 px-4 shadow-sm sticky top-0 z-20 flex items-center">
        <button onClick={() => onNavigate({ name: 'profile', proId })} className="p-2 -ml-2 mr-2 text-gray-600 hover:bg-gray-100 rounded-full">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg font-bold text-gray-900">Agendar Serviço</h1>
      </div>

      <div className="p-4 space-y-6">
        {/* Service Summary */}
        <motion.section 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center space-x-3 mb-4 pb-4 border-b border-gray-100">
            <img src={pro.avatar} alt={pro.name} className="w-12 h-12 rounded-full object-cover" />
            <div>
              <h3 className="font-bold text-gray-900">{pro.name}</h3>
              <p className="text-sm text-gray-500">{pro.category}</p>
            </div>
          </div>
          <div>
            <h4 className="font-bold text-gray-800">{service.name}</h4>
            <p className="text-sm text-gray-500 mt-1">{service.description}</p>
          </div>
        </motion.section>

        {/* Date & Time */}
        <motion.section 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100"
        >
          <h3 className="font-bold text-gray-900 mb-4 flex items-center">
            <Calendar className="w-5 h-5 mr-2 text-green-600" />
            Data e Horário
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Data</label>
              <input 
                type="date" 
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Horário</label>
              <input 
                type="time" 
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              />
            </div>
          </div>
        </motion.section>

        {/* Address */}
        <motion.section 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100"
        >
          <h3 className="font-bold text-gray-900 mb-3 flex items-center">
            <MapPin className="w-5 h-5 mr-2 text-green-600" />
            Endereço
          </h3>
          <div className="bg-gray-50 p-3 rounded-xl border border-gray-200">
            <p className="text-sm font-medium text-gray-900">Casa</p>
            <p className="text-sm text-gray-500">Rua das Flores, 123 - Apto 45</p>
            <p className="text-sm text-gray-500">São Paulo, SP</p>
          </div>
        </motion.section>

        {/* Payment Summary */}
        <motion.section 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100"
        >
          <h3 className="font-bold text-gray-900 mb-4 flex items-center">
            <CreditCard className="w-5 h-5 mr-2 text-green-600" />
            Resumo do Pagamento
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Valor do Serviço</span>
              <span>R$ {service.price.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Taxa MeChama (Segurança)</span>
              <span>R$ {taxaCliente.toFixed(2)}</span>
            </div>
            <div className="pt-2 mt-2 border-t border-gray-100 flex justify-between font-bold text-lg text-gray-900">
              <span>Total</span>
              <span>R$ {total.toFixed(2)}</span>
            </div>
          </div>

          <div className="mt-4 bg-blue-50 p-3 rounded-xl flex items-start border border-blue-100">
            <ShieldCheck className="w-5 h-5 text-blue-600 mr-2 flex-shrink-0" />
            <p className="text-xs text-blue-800 leading-tight">
              <strong>Pagamento Escrow:</strong> O valor será cobrado agora, mas só será repassado ao profissional após você confirmar a conclusão do serviço.
            </p>
          </div>
        </motion.section>
      </div>

      {/* Fixed Bottom Bar */}
      <motion.div 
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', damping: 20, stiffness: 100 }}
        className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-gray-200 p-4 pb-safe z-30"
      >
        <motion.button 
          whileTap={{ scale: 0.98 }}
          onClick={handleConfirm}
          disabled={!date || !time}
          className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl shadow-lg transition-colors flex items-center justify-center"
        >
          <ShieldCheck className="w-5 h-5 mr-2" />
          Pagar e Agendar
        </motion.button>
      </motion.div>
    </div>
  );
}
