import React from 'react';
import { Wallet, ArrowUpRight, ArrowDownLeft, CreditCard, ShieldCheck } from 'lucide-react';
import { ViewState } from '../App';
import { motion } from 'motion/react';

export function WalletView({ onNavigate }: { onNavigate: (view: ViewState) => void }) {
  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="bg-green-600 pt-12 pb-6 px-4 shadow-md rounded-b-3xl text-white">
        <h1 className="text-xl font-bold mb-6">MeChama Pay</h1>
        
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20">
          <p className="text-sm opacity-80 mb-1">Saldo Disponível</p>
          <h2 className="text-3xl font-bold">R$ 1.250,00</h2>
          
          <div className="flex space-x-3 mt-6">
            <button className="flex-1 bg-white text-green-700 font-bold py-2.5 rounded-xl shadow-sm flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4 mr-1" />
              Transferir
            </button>
            <button className="flex-1 bg-green-700/50 text-white font-bold py-2.5 rounded-xl border border-green-500 flex items-center justify-center">
              <ArrowDownLeft className="w-4 h-4 mr-1" />
              Depositar
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Cards */}
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h3 className="font-bold text-gray-900 mb-3">Meus Cartões</h3>
          <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-6">
                <CreditCard className="w-8 h-8 opacity-80" />
                <span className="text-xs font-bold bg-white/20 px-2 py-1 rounded-md">Crédito</span>
              </div>
              <p className="font-mono text-lg tracking-widest mb-2">**** **** **** 4589</p>
              <div className="flex justify-between text-sm opacity-80">
                <span>Carlos Silva</span>
                <span>12/28</span>
              </div>
            </div>
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/5 rounded-full blur-2xl" />
          </div>
        </motion.section>

        {/* Transactions */}
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-gray-900">Últimas Transações</h3>
            <button className="text-sm text-green-600 font-medium">Ver extrato</button>
          </div>
          
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-100">
            {[
              { id: 1, title: 'Serviço - Ana Souza', date: 'Hoje, 14:30', amount: -404.99, type: 'out' },
              { id: 2, title: 'Transferência Pix', date: 'Ontem, 09:15', amount: 500.00, type: 'in' },
              { id: 3, title: 'Serviço - Roberto Gomes', date: '12 Mar, 10:00', amount: -204.99, type: 'out' },
            ].map(tx => (
              <div key={tx.id} className="p-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.type === 'in' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                    {tx.type === 'in' ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm">{tx.title}</h4>
                    <p className="text-xs text-gray-500">{tx.date}</p>
                  </div>
                </div>
                <span className={`font-bold ${tx.type === 'in' ? 'text-green-600' : 'text-gray-900'}`}>
                  {tx.type === 'in' ? '+' : '-'} R$ {Math.abs(tx.amount).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </motion.section>

        {/* Escrow Info */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-blue-50 p-4 rounded-xl flex items-start border border-blue-100">
          <ShieldCheck className="w-6 h-6 text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-blue-900 text-sm">Segurança MeChama</h4>
            <p className="text-xs text-blue-700 mt-1">Seus pagamentos de serviços ficam retidos em segurança até a conclusão do trabalho.</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
