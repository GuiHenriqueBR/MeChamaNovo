import React, { useState } from 'react';
import { ArrowLeft, Send, ShieldCheck, Camera, CheckCircle2 } from 'lucide-react';
import { ViewState } from '../App';
import { motion } from 'motion/react';

export function ChatView({ onNavigate, orderId, role }: { onNavigate: (view: ViewState) => void, orderId?: string, role: 'client' | 'pro' }) {
  const [msg, setMsg] = useState('');
  const [messages, setMessages] = useState([
    { id: 1, text: 'Olá! Confirmo o agendamento para hoje às 14h.', sender: 'pro', time: '09:00' },
    { id: 2, text: 'Perfeito, estarei em casa.', sender: 'client', time: '09:05' },
  ]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (msg.trim()) {
      setMessages([...messages, { id: Date.now(), text: msg, sender: role, time: 'Agora' }]);
      setMsg('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white pt-12 pb-4 px-4 shadow-sm sticky top-0 z-20 flex items-center justify-between">
        <div className="flex items-center">
          <button onClick={() => onNavigate(role === 'client' ? { name: 'orders' } : { name: 'pro_agenda' })} className="p-2 -ml-2 mr-2 text-gray-600 hover:bg-gray-100 rounded-full">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-gray-900">{role === 'client' ? 'Carlos Silva' : 'João Pedro'}</h1>
            <p className="text-xs text-green-600 font-medium">Instalação Split 9.000 BTUs</p>
          </div>
        </div>
      </div>

      {/* Escrow Banner */}
      <div className="bg-blue-50 p-3 flex items-start border-b border-blue-100">
        <ShieldCheck className="w-5 h-5 text-blue-600 mr-2 flex-shrink-0" />
        <p className="text-xs text-blue-800">
          {role === 'client' 
            ? 'O pagamento de R$ 354,99 está retido. Libere apenas quando o serviço for concluído.' 
            : 'O pagamento de R$ 354,99 está garantido pelo MeChama. Solicite a liberação após concluir o serviço.'}
        </p>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m, index) => {
          const isMe = m.sender === role;
          return (
            <motion.div 
              key={m.id} 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
            >
              <div className={`max-w-[80%] p-3 rounded-2xl ${isMe ? 'bg-green-600 text-white rounded-tr-none' : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none'}`}>
                <p className="text-sm">{m.text}</p>
              </div>
              <span className="text-[10px] text-gray-400 mt-1">{m.time}</span>
            </motion.div>
          );
        })}
      </div>

      {/* Action Bar (Escrow) */}
      <motion.div initial={{ y: 20 }} animate={{ y: 0 }} className="p-4 bg-white border-t border-gray-100">
        {role === 'client' ? (
          <motion.button whileTap={{ scale: 0.98 }} className="w-full mb-3 bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl shadow-sm transition-colors flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 mr-2" />
            Aprovar Serviço e Liberar Pagamento
          </motion.button>
        ) : (
          <motion.button whileTap={{ scale: 0.98 }} className="w-full mb-3 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-sm transition-colors flex items-center justify-center">
            <Camera className="w-5 h-5 mr-2" />
            Enviar Fotos e Solicitar Pagamento
          </motion.button>
        )}

        {/* Input */}
        <form onSubmit={handleSend} className="flex items-center space-x-2">
          <button type="button" className="p-2 text-gray-400 hover:text-gray-600 bg-gray-100 rounded-full">
            <Camera className="w-5 h-5" />
          </button>
          <input 
            type="text" 
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            placeholder="Digite uma mensagem..." 
            className="flex-1 border border-gray-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
          />
          <motion.button whileTap={{ scale: 0.9 }} type="submit" disabled={!msg.trim()} className="p-2 bg-green-600 text-white rounded-full disabled:opacity-50 disabled:bg-gray-400">
            <Send className="w-5 h-5" />
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
