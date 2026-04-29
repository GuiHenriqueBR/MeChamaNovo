import { useState } from 'react';
import { ArrowLeft, AlertTriangle, Clock, CheckCircle2, MessageSquare, Upload, FileText, Shield } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

import { useToast } from '../components/Toast';
import { useDispute, useOrder } from '../hooks/useData';
import { isDemoModeEnabled } from '../lib/supabase';
import { cn } from '../lib/utils';

import type { ViewState } from '../App';

interface DisputeViewProps {
  orderId: string;
  onNavigate: (view: ViewState) => void;
  className?: string;
}

const DISPUTE_REASONS = [
  'Serviço não realizado',
  'Serviço incompleto',
  'Qualidade insatisfatória',
  'Danos ao imóvel',
  'Profissional não compareceu',
  'Cobrança indevida',
] as const;

const EXPECTED_OUTCOMES = [
  { value: 'full_refund', label: 'Reembolso total' },
  { value: 'partial_refund', label: 'Reembolso parcial' },
  { value: 'redo_service', label: 'Refazer o serviço' },
  { value: 'mediation', label: 'Mediação com o profissional' },
] as const;

function getStatusConfig(status: string) {
  switch (status) {
    case 'open':
      return { label: 'Aberta', icon: AlertTriangle, color: 'text-yellow-600', bg: 'bg-yellow-100' };
    case 'under_review':
      return { label: 'Em análise', icon: Clock, color: 'text-blue-600', bg: 'bg-blue-100' };
    case 'resolved_client':
      return { label: 'Resolvida (a favor do cliente)', icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-100' };
    case 'resolved_pro':
      return { label: 'Resolvida (a favor do profissional)', icon: CheckCircle2, color: 'text-gray-600', bg: 'bg-gray-100' };
    default:
      return { label: 'Desconhecido', icon: AlertTriangle, color: 'text-gray-600', bg: 'bg-gray-100' };
  }
}

function getExpectedOutcomeLabel(value: string | null): string | null {
  return EXPECTED_OUTCOMES.find(outcome => outcome.value === value)?.label ?? null;
}

export function DisputeView({ orderId, onNavigate }: DisputeViewProps) {
  const { showToast } = useToast();
  const { order, loading: orderLoading } = useOrder(orderId);
  const { createDispute, dispute: existingDispute, loading: disputeLoading } = useDispute(orderId);
  const isDemoMode = isDemoModeEnabled();

  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [expectedOutcome, setExpectedOutcome] = useState<(typeof EXPECTED_OUTCOMES)[number]['value'] | ''>('');
  const [evidence, setEvidence] = useState<string[]>([]);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddEvidence = () => {
    showToast(
      isDemoMode
        ? 'Evidências não são simuladas no modo demo. Conecte o Storage para anexos reais.'
        : 'Evidências precisam ser enviadas pelo Storage antes de abrir disputa.',
      'error',
    );
  };

  const canSubmit = Boolean(reason && description.trim().length >= 20 && expectedOutcome && agreedTerms);

  const handleSubmit = async () => {
    if (!canSubmit || !expectedOutcome || isSubmitting) return;

    setIsSubmitting(true);
    const { error } = await createDispute({
      orderId,
      reason,
      description: description.trim(),
      expectedOutcome,
      evidence,
    });
    setIsSubmitting(false);

    if (error) {
      showToast(error, 'error');
      return;
    }

    setSubmitted(true);
    showToast(isDemoMode ? 'Disputa aberta em modo demo.' : 'Disputa aberta com sucesso', 'success');
  };

  if (orderLoading || disputeLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-red-500 border-t-transparent" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
          <p className="text-gray-700 font-semibold mb-2">Pedido não encontrado</p>
          <button onClick={() => onNavigate({ name: 'orders' })} className="text-blue-600 font-medium text-sm">
            Voltar aos pedidos
          </button>
        </div>
      </div>
    );
  }

  // Existing Dispute View
  if (existingDispute) {
    const statusConfig = getStatusConfig(existingDispute.status);
    const StatusIcon = statusConfig.icon;
    const expectedOutcomeLabel = getExpectedOutcomeLabel(existingDispute.expected_outcome);

    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-100 px-4 py-4 flex items-center gap-3">
          <button onClick={() => onNavigate({ name: 'order_detail', orderId })} className="p-1">
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </button>
          <h1 className="text-lg font-bold text-gray-900">Disputa #{existingDispute.id}</h1>
        </div>

        <div className="p-4 space-y-4">
          {/* Status Badge */}
          <div className={cn('flex items-center gap-3 p-4 rounded-xl', statusConfig.bg)}>
            <StatusIcon className={cn('w-6 h-6', statusConfig.color)} />
            <div>
              <p className={cn('font-semibold text-sm', statusConfig.color)}>{statusConfig.label}</p>
              <p className="text-xs text-gray-500">
                Aberta em {new Date(existingDispute.created_at).toLocaleDateString('pt-BR')}
              </p>
            </div>
          </div>

          {/* Order Info */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-xs text-gray-400 mb-1">Pedido</p>
            <div className="flex items-center gap-3">
              <img src={order.proAvatar} alt="" className="w-10 h-10 rounded-full object-cover" />
              <div>
                <p className="text-sm font-semibold text-gray-900">{order.serviceName}</p>
                <p className="text-xs text-gray-500">{order.proName} • {new Date(order.date).toLocaleDateString('pt-BR')}</p>
              </div>
            </div>
          </div>

          {/* Dispute Details */}
          <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
            <div className="p-4">
              <p className="text-xs text-gray-400 mb-1">Motivo</p>
              <p className="text-sm font-semibold text-gray-900">{existingDispute.reason}</p>
            </div>
            <div className="p-4">
              <p className="text-xs text-gray-400 mb-1">Descrição</p>
              <p className="text-sm text-gray-700">{existingDispute.description}</p>
            </div>
            {expectedOutcomeLabel && (
              <div className="p-4">
                <p className="text-xs text-gray-400 mb-1">Resolução esperada</p>
                <p className="text-sm font-semibold text-gray-900">{expectedOutcomeLabel}</p>
              </div>
            )}
            {existingDispute.evidence.length > 0 && (
              <div className="p-4">
                <p className="text-xs text-gray-400 mb-2">Evidências</p>
                <div className="flex gap-2">
                  {existingDispute.evidence.map((item, index) => (
                    <img key={item} src={item} alt={`Evidência ${index + 1}`} className="w-12 h-12 rounded-lg object-cover" />
                  ))}
                </div>
              </div>
            )}
            {existingDispute.resolution && (
              <div className="p-4">
                <p className="text-xs text-gray-400 mb-1">Resolução</p>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />
                  <p className="text-sm text-green-700 font-medium">{existingDispute.resolution}</p>
                </div>
              </div>
            )}
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-sm font-semibold text-gray-900 mb-3">Histórico</p>
            <div className="space-y-4">
              {[
                { label: 'Disputa aberta', date: existingDispute.created_at, icon: AlertTriangle, color: 'text-yellow-600' },
                ...(existingDispute.status !== 'open'
                  ? [{ label: 'Em análise pela equipe', date: existingDispute.created_at, icon: Clock, color: 'text-blue-600' }]
                  : []),
                ...(existingDispute.resolution
                  ? [{ label: 'Disputa resolvida', date: existingDispute.resolved_at ?? existingDispute.created_at, icon: CheckCircle2, color: 'text-green-600' }]
                  : []),
              ].map((event, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="flex flex-col items-center">
                    <event.icon className={cn('w-4 h-4', event.color)} />
                    {i < 2 && <div className="w-px h-6 bg-gray-200 mt-1" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{event.label}</p>
                    <p className="text-xs text-gray-400">{new Date(event.date).toLocaleString('pt-BR')}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Support */}
          <button onClick={() => onNavigate({ name: 'help' })} className="w-full bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3">
            <MessageSquare className="w-5 h-5 text-blue-600" />
            <div className="text-left flex-1">
              <p className="text-sm font-semibold text-gray-900">Falar com suporte</p>
              <p className="text-xs text-gray-400">Envie uma mensagem sobre esta disputa</p>
            </div>
          </button>
        </div>
      </div>
    );
  }

  // Submitted Success
  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 15 }}
          className="text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', damping: 10 }}
            className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <Shield className="w-10 h-10 text-yellow-600" />
          </motion.div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Disputa Registrada</h2>
          <p className="text-gray-500 mb-1">Analisaremos seu caso em até 48 horas úteis.</p>
          <p className="text-sm text-gray-400 mb-8">Você será notificado sobre o andamento.</p>
          <button
            onClick={() => onNavigate({ name: 'order_detail', orderId })}
            className="w-full bg-blue-600 text-white py-3.5 rounded-xl font-semibold active:scale-[0.98] transition-transform"
          >
            Voltar ao Pedido
          </button>
        </motion.div>
      </div>
    );
  }

  // New Dispute Form
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 px-4 py-4 flex items-center gap-3">
        <button onClick={() => onNavigate({ name: 'order_detail', orderId })} className="p-1">
          <ArrowLeft className="w-5 h-5 text-gray-700" />
        </button>
        <h1 className="text-lg font-bold text-gray-900">Abrir Disputa</h1>
      </div>

      <div className="p-4 space-y-5">
        {/* Order Context */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3">
          <img src={order.proAvatar} alt="" className="w-12 h-12 rounded-full object-cover" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-900">{order.serviceName}</p>
            <p className="text-xs text-gray-500">{order.proName} • R$ {order.total.toFixed(2)}</p>
          </div>
        </div>

        {/* Warning */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
          <p className="text-xs text-yellow-700">
            Disputas são analisadas pela equipe MeChama. Tentamos resolver de forma justa para ambas as partes.
          </p>
        </div>

        {/* Reason */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Motivo da disputa *</label>
          <div className="space-y-2">
            {DISPUTE_REASONS.map(r => (
              <button
                key={r}
                onClick={() => setReason(r)}
                className={cn(
                  'w-full p-3 rounded-xl border-2 text-left text-sm font-medium transition-all',
                  reason === r ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-200 text-gray-700 bg-white'
                )}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Descreva o problema *</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Explique em detalhes o que aconteceu (mínimo 20 caracteres)..."
            rows={4}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm resize-none focus:outline-none focus:ring-2 focus:ring-red-400"
            maxLength={1000}
          />
          <p className="text-[10px] text-gray-400 mt-1 text-right">{description.length}/1000</p>
        </div>

        {/* Evidence */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Evidências (opcional)</label>
          <div className="flex gap-2 flex-wrap">
            {evidence.map((ev, i) => (
              <div key={i} className="w-16 h-16 rounded-lg overflow-hidden relative">
                <img src={ev} alt={`Evidência ${i + 1}`} className="w-full h-full object-cover" />
              </div>
            ))}
            {evidence.length < 3 && (
              <button
                onClick={handleAddEvidence}
                className="w-16 h-16 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400"
              >
                <Upload className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Expected Outcome */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Resolução esperada *</label>
          <div className="grid grid-cols-2 gap-2">
            {EXPECTED_OUTCOMES.map(opt => (
              <button
                key={opt.value}
                onClick={() => setExpectedOutcome(opt.value)}
                className={cn(
                  'p-3 rounded-xl border-2 text-sm font-medium transition-all',
                  expectedOutcome === opt.value
                    ? 'border-red-500 bg-red-50 text-red-700'
                    : 'border-gray-200 text-gray-700 bg-white'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Terms */}
        <label className="flex items-start gap-3 p-3 bg-white rounded-xl border border-gray-200 cursor-pointer">
          <input
            type="checkbox"
            checked={agreedTerms}
            onChange={e => setAgreedTerms(e.target.checked)}
            className="mt-0.5 w-4 h-4 text-red-600 rounded"
          />
          <div>
            <p className="text-sm text-gray-700">
              Declaro que as informações são verdadeiras e estou ciente dos{' '}
              <span className="text-blue-600 font-medium">termos de uso</span>.
            </p>
          </div>
        </label>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={!canSubmit || isSubmitting}
          className={cn(
            'w-full py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all',
            canSubmit && !isSubmitting
              ? 'bg-red-600 text-white active:scale-[0.98]'
              : 'bg-gray-200 text-gray-400'
          )}
        >
          <FileText className="w-4 h-4" /> {isSubmitting ? 'Abrindo...' : 'Abrir Disputa'}
        </button>
      </div>
    </div>
  );
}
