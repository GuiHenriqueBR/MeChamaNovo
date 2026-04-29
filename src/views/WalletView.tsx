import { useState, useMemo } from 'react';
import type { ElementType } from 'react';
import {
  Plus, ArrowUpRight, FileText, CreditCard, QrCode, Briefcase, RotateCcw, Gift,
  ShieldCheck, ChevronRight, Lock,
} from 'lucide-react';
import { ViewState } from '../App';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useToast } from '../components/Toast';
import { isDemoModeEnabled } from '../lib/supabase';
import { type WalletTransaction } from '../data/mock';
import { useWallet } from '../hooks/useData';

type QuickAction = 'add' | 'transfer' | 'statement' | null;

const CATEGORY_ICONS: Record<string, ElementType> = {
  service: Briefcase,
  withdrawal: ArrowUpRight,
  refund: RotateCcw,
  bonus: Gift,
  transfer: ArrowUpRight,
};

function formatCurrency(value: number): string {
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function groupByMonth(transactions: WalletTransaction[]): Record<string, WalletTransaction[]> {
  const groups: Record<string, WalletTransaction[]> = {};
  for (const tx of transactions) {
    const d = new Date(tx.date);
    const key = d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    if (!groups[key]) groups[key] = [];
    groups[key].push(tx);
  }
  return groups;
}

export function WalletView({ onNavigate, role = 'client' }: { onNavigate: (view: ViewState) => void; role?: 'client' | 'pro' }) {
  const { showToast } = useToast();
  const [activeAction, setActiveAction] = useState<QuickAction>(null);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [addAmount, setAddAmount] = useState<string>('');
  const [transferKey, setTransferKey] = useState<string>('');
  const [transferAmount, setTransferAmount] = useState<string>('');
  const { balance, transactions, loading: walletLoading } = useWallet();
  const isDemoMode = isDemoModeEnabled();
  const escrowBalance = isDemoMode ? 850 : 0;

  const grouped = useMemo(() => groupByMonth(transactions), [transactions]);

  function toggleAction(action: QuickAction) {
    setActiveAction(prev => (prev === action ? null : action));
  }

  function parseAmount(value: string): number {
    return parseFloat(value.replace(',', '.'));
  }

  function ensureDemoWalletOperation(message: string): boolean {
    if (isDemoMode) return true;
    showToast(message, 'error');
    return false;
  }

  function handleWithdraw() {
    if (!ensureDemoWalletOperation('Saque precisa de integração real com provedor Pix/bancário.')) return;

    const amount = parseAmount(withdrawAmount);
    if (!amount || amount <= 0) {
      showToast('Informe um valor válido', 'error');
      return;
    }
    if (amount > balance) {
      showToast('Saldo insuficiente', 'error');
      return;
    }
    showToast(`Saque de R$ ${formatCurrency(amount)} solicitado via Pix em modo demo.`, 'info');
    setWithdrawAmount('');
  }

  if (walletLoading) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Balance Header */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-700 pt-12 pb-6 px-4 rounded-b-3xl text-white shadow-lg">
        <h1 className="text-xl font-bold mb-5">MeChama Pay</h1>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20"
        >
          <p className="text-sm opacity-80">Saldo disponível</p>
          <h2 className="text-3xl font-bold mt-1">R$ {formatCurrency(balance)}</h2>
          <div className="border-t border-white/10 mt-3 pt-3 flex items-center justify-between">
            <span className="text-sm text-white/60 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              Saldo em custódia
            </span>
            <span className="text-sm font-bold text-yellow-300">R$ {formatCurrency(escrowBalance)}</span>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <div className="flex gap-3 mt-5">
          {([
            { key: 'add' as const, icon: Plus, label: 'Adicionar' },
            { key: 'transfer' as const, icon: ArrowUpRight, label: 'Transferir' },
            { key: 'statement' as const, icon: FileText, label: 'Extrato' },
          ]).map(action => (
            <button
              key={action.key}
              onClick={() => toggleAction(action.key)}
              className={cn(
                'flex-1 flex flex-col items-center py-3 rounded-xl transition-colors',
                activeAction === action.key
                  ? 'bg-white text-blue-700'
                  : 'bg-blue-700/50 text-white border border-blue-500/50',
              )}
            >
              <action.icon className="w-5 h-5 mb-1" />
              <span className="text-xs font-semibold">{action.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-8">
        {/* Quick Action Sections */}
        <AnimatePresence>
          {activeAction === 'add' && (
            <motion.div
              key="add"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-900 mb-3">Adicionar Saldo</h3>
                <div className="flex flex-wrap gap-2 mb-4">
                  {['20', '50', '100', '200'].map(v => (
                    <button
                      key={v}
                      onClick={() => setAddAmount(v)}
                      className={cn(
                        'px-4 py-2 rounded-full text-sm font-semibold border transition-colors',
                        addAmount === v
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-gray-50 text-gray-700 border-gray-200',
                      )}
                    >
                      R$ {v}
                    </button>
                  ))}
                </div>
                <div className="relative mb-4">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-semibold">R$</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={addAmount}
                    onChange={e => setAddAmount(e.target.value)}
                    placeholder="0,00"
                    className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <button
                  onClick={() => {
                    if (!ensureDemoWalletOperation('Adicionar saldo precisa gerar cobrança Pix real no gateway.')) return;

                    const parsed = parseAmount(addAmount);
                    if (!parsed || parsed <= 0) {
                      showToast('Informe um valor válido', 'error');
                      return;
                    }
                    showToast('QR Code Pix gerado em modo demo.', 'info');
                    setAddAmount('');
                  }}
                  className="w-full py-3 rounded-xl bg-blue-600 text-white font-bold text-sm flex items-center justify-center gap-2"
                >
                  <QrCode className="w-4 h-4" />
                  Via Pix
                </button>
              </div>
            </motion.div>
          )}

          {activeAction === 'transfer' && (
            <motion.div
              key="transfer"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-900 mb-3">Transferir</h3>
                <input
                  type="text"
                  value={transferKey}
                  onChange={e => setTransferKey(e.target.value)}
                  placeholder="Chave Pix do destinatário"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm mb-3 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
                <div className="relative mb-4">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-semibold">R$</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={transferAmount}
                    onChange={e => setTransferAmount(e.target.value)}
                    placeholder="0,00"
                    className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <button
                  onClick={() => {
                    if (!transferKey.trim()) {
                      showToast('Informe a chave Pix do destinatário', 'error');
                      return;
                    }
                    if (!ensureDemoWalletOperation('Transferência Pix precisa ser processada por um provedor financeiro real.')) return;

                    const parsed = parseAmount(transferAmount);
                    if (!parsed || parsed <= 0) {
                      showToast('Informe um valor válido', 'error');
                      return;
                    }
                    if (parsed > balance) {
                      showToast('Saldo insuficiente', 'error');
                      return;
                    }
                    showToast(`Transferência de R$ ${formatCurrency(parsed)} enviada via Pix em modo demo.`, 'info');
                    setTransferKey('');
                    setTransferAmount('');
                  }}
                  className="w-full py-3 rounded-xl bg-blue-600 text-white font-bold text-sm flex items-center justify-center gap-2"
                >
                  <ArrowUpRight className="w-4 h-4" />
                  Transferir via Pix
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Payment Methods */}
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h3 className="font-bold text-gray-900 mb-3">Métodos de Pagamento</h3>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-100">
            {isDemoMode ? (
              <>
                <div className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-gray-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900">Cartão demo ****1234</p>
                    <p className="text-xs text-gray-400">Crédito em modo demo</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-300" />
                </div>
                <div className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <QrCode className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900">Chave Pix</p>
                    <p className="text-xs text-gray-400">demo@mechama.com</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-300" />
                </div>
              </>
            ) : (
              <div className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-gray-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900">Nenhum método tokenizado</p>
                  <p className="text-xs text-gray-400">Cadastre métodos pelo gateway de pagamento real.</p>
                </div>
              </div>
            )}
            <button onClick={() => showToast('Cadastro de método precisa ser feito pelo gateway tokenizado.', 'error')} className="w-full p-4 flex items-center justify-center gap-2 text-sm font-semibold text-blue-600">
              <Plus className="w-4 h-4" />
              Adicionar método
            </button>
          </div>
        </motion.section>

        {/* Pro: Withdraw via Pix */}
        {role === 'pro' && (
          <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
            <h3 className="font-bold text-gray-900 mb-3">Sacar via Pix</h3>
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <div className="flex gap-2">
                <input
                  type="text"
                  inputMode="decimal"
                  value={withdrawAmount}
                  onChange={e => setWithdrawAmount(e.target.value)}
                  placeholder="R$ 0,00"
                  className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
                <button
                  onClick={handleWithdraw}
                  className="px-5 py-3 rounded-xl bg-blue-600 text-white font-bold text-sm"
                >
                  Solicitar Saque
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-2">O valor será transferido para sua chave Pix cadastrada.</p>
            </div>
          </motion.section>
        )}

        {/* Transactions */}
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h3 className="font-bold text-gray-900 mb-3">Transações</h3>
          <div className="space-y-4">
            {Object.entries(grouped).map(([month, transactions]: [string, WalletTransaction[]]) => (
              <div key={month}>
                <p className="text-xs font-semibold text-gray-400 uppercase mb-2 pl-1">{month}</p>
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-100">
                  {transactions.map((tx, i) => {
                    const Icon = CATEGORY_ICONS[tx.category] ?? Briefcase;
                    return (
                      <motion.div
                        key={tx.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.04 }}
                        className="p-4 flex items-center gap-3"
                      >
                        <div className={cn(
                          'w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0',
                          tx.type === 'in' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600',
                        )}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate">{tx.title}</p>
                          <p className="text-xs text-gray-400 truncate">{tx.description}</p>
                          <p className="text-[11px] text-gray-300 mt-0.5">
                            {new Date(tx.date).toLocaleDateString('pt-BR')}
                          </p>
                        </div>
                        <span className={cn('font-bold text-sm flex-shrink-0', tx.type === 'in' ? 'text-green-600' : 'text-red-500')}>
                          {tx.type === 'in' ? '+' : '-'} R$ {formatCurrency(tx.amount)}
                        </span>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </motion.section>

        {/* Security Banner */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-blue-50 p-4 rounded-xl flex items-start border border-blue-100"
        >
          <ShieldCheck className="w-6 h-6 text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-blue-900 text-sm">Segurança MeChama</h4>
            <p className="text-xs text-blue-700 mt-1">
              Seus pagamentos ficam retidos em custódia até a conclusão do serviço, garantindo segurança para ambas as partes.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
