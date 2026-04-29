import { useMemo, useState } from 'react';
import { ArrowLeft, Copy, Share2, Gift, Users, TrendingUp, ChevronRight, Star, Crown, Award, Trophy, Gem, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

import { useToast } from '../components/Toast';
import { useReferralProgram } from '../hooks/useData';
import { isDemoModeEnabled } from '../lib/supabase';
import { cn } from '../lib/utils';
import type { ViewState } from '../App';
import type { ReferralProgramReferral } from '../hooks/useData';

interface ReferralViewProps {
  onNavigate: (view: ViewState) => void;
  className?: string;
}

const TIERS = [
  { name: 'Bronze', icon: Award, min: 0, max: 4, commission: 5, color: 'text-amber-700', bg: 'bg-amber-100', border: 'border-amber-300' },
  { name: 'Prata', icon: Star, min: 5, max: 14, commission: 7, color: 'text-gray-500', bg: 'bg-gray-100', border: 'border-gray-300' },
  { name: 'Ouro', icon: Trophy, min: 15, max: 29, commission: 10, color: 'text-yellow-600', bg: 'bg-yellow-100', border: 'border-yellow-300' },
  { name: 'Diamante', icon: Gem, min: 30, max: 49, commission: 12, color: 'text-blue-500', bg: 'bg-blue-100', border: 'border-blue-300' },
  { name: 'Elite', icon: Crown, min: 50, max: Infinity, commission: 15, color: 'text-purple-600', bg: 'bg-purple-100', border: 'border-purple-300' },
];

const DEMO_REFERRALS: ReferralProgramReferral[] = [
  { id: 'ref1', name: 'Ana Souza', avatarUrl: null, date: '2025-07-10', status: 'completed', earnings: 25 },
  { id: 'ref2', name: 'Pedro Lima', avatarUrl: null, date: '2025-07-08', status: 'active', earnings: 12.5 },
  { id: 'ref3', name: 'Julia Santos', avatarUrl: null, date: '2025-07-05', status: 'completed', earnings: 30 },
  { id: 'ref4', name: 'Marco Ferreira', avatarUrl: null, date: '2025-07-01', status: 'pending', earnings: 0 },
  { id: 'ref5', name: 'Carla Ribeiro', avatarUrl: null, date: '2025-06-28', status: 'completed', earnings: 18 },
];

const STATUS_CONFIG = {
  pending: { label: 'Pendente', color: 'text-yellow-600', bg: 'bg-yellow-100' },
  active: { label: 'Ativo', color: 'text-blue-600', bg: 'bg-blue-100' },
  completed: { label: 'Completado', color: 'text-green-600', bg: 'bg-green-100' },
  cancelled: { label: 'Cancelado', color: 'text-gray-600', bg: 'bg-gray-100' },
};

export function ReferralView({ onNavigate }: ReferralViewProps) {
  const { showToast } = useToast();
  const isDemoMode = isDemoModeEnabled();
  const { code, referrals: persistedReferrals, loading } = useReferralProgram();
  const [filter, setFilter] = useState<'all' | 'pending' | 'active' | 'completed'>('all');

  const referrals = isDemoMode ? DEMO_REFERRALS : persistedReferrals;
  const referralCode = isDemoMode ? code || 'MECHAMA-DEMO' : code;
  const totalEarnings = useMemo(() => referrals.reduce((sum, referral) => sum + referral.earnings, 0), [referrals]);
  const completedCount = referrals.filter(referral => referral.status === 'completed').length;
  const currentTier = TIERS.find(tier => referrals.length >= tier.min && referrals.length <= tier.max) ?? TIERS[0];
  const nextTier = TIERS[TIERS.indexOf(currentTier) + 1];

  const filteredReferrals = filter === 'all'
    ? referrals
    : referrals.filter(referral => referral.status === filter);

  const handleCopyCode = () => {
    if (!referralCode) {
      showToast('Código de indicação indisponível', 'error');
      return;
    }

    navigator.clipboard.writeText(referralCode).then(
      () => showToast('Código copiado!', 'success'),
      () => showToast('Não foi possível copiar o código', 'error'),
    );
  };

  const handleShare = () => {
    if (!referralCode) {
      showToast('Código de indicação indisponível', 'error');
      return;
    }

    const shareText = `Use meu código ${referralCode} no MeChama e ganhe desconto no primeiro serviço!`;
    if (navigator.share) {
      navigator.share({ title: 'MeChama - Indicação', text: shareText }).catch(error => {
        if ((error as Error).name !== 'AbortError') showToast('Não foi possível compartilhar agora', 'error');
      });
    } else {
      navigator.clipboard.writeText(shareText).then(
        () => showToast('Texto de compartilhamento copiado!', 'success'),
        () => showToast('Não foi possível copiar o texto', 'error'),
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-4 py-4 flex items-center gap-3">
        <button onClick={() => onNavigate({ name: 'home' })} className="p-1">
          <ArrowLeft className="w-5 h-5 text-gray-700" />
        </button>
        <h1 className="text-lg font-bold text-gray-900">Programa de Indicação</h1>
      </div>

      <div className="p-4 space-y-4">
        {/* Hero Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-5 text-white"
        >
          <div className="flex items-center gap-2 mb-3">
            <Gift className="w-6 h-6" />
            <h2 className="text-lg font-bold">Indique e Ganhe!</h2>
          </div>
          <p className="text-sm text-blue-100 mb-4">
            Compartilhe seu código com amigos. Quando eles usarem o MeChama, vocês dois ganham!
          </p>

          {/* Code */}
          <div className="bg-white/15 backdrop-blur-sm rounded-xl p-4 mb-4">
            <p className="text-xs text-blue-200 mb-1">Seu código</p>
            <div className="flex items-center justify-between">
              <span className="text-xl font-bold tracking-widest">{loading ? 'Carregando...' : referralCode || 'Indisponível'}</span>
              <button onClick={handleCopyCode} className="p-2 bg-white/20 rounded-lg active:scale-95 transition-transform">
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Share Buttons */}
          <div className="flex gap-2">
            <button
              onClick={handleShare}
              className="flex-1 bg-white text-blue-700 py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
            >
              <Share2 className="w-4 h-4" /> Compartilhar
            </button>
            <button
              onClick={handleCopyCode}
              className="px-4 bg-white/20 rounded-xl text-sm font-medium flex items-center gap-2"
            >
              <Copy className="w-4 h-4" /> Copiar
            </button>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Total ganho', value: `R$ ${totalEarnings.toFixed(0)}`, icon: TrendingUp, color: 'text-blue-600' },
            { label: 'Indicações', value: String(referrals.length), icon: Users, color: 'text-blue-600' },
            { label: 'Convertidas', value: String(completedCount), icon: CheckCircle2, color: 'text-blue-600' },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index }}
              className="bg-white rounded-xl border border-gray-200 p-3 text-center"
            >
              <stat.icon className={cn('w-5 h-5 mx-auto mb-1', stat.color)} />
              <p className="text-lg font-bold text-gray-900">{stat.value}</p>
              <p className="text-[10px] text-gray-400">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Tier System */}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-gray-900">Seu nível</h3>
            <div className={cn('flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold', currentTier.bg, currentTier.color)}>
              <currentTier.icon className="w-3.5 h-3.5" />
              {currentTier.name}
            </div>
          </div>

          {nextTier && (
            <div className="mb-4">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>{referrals.length} indicações</span>
                <span>{nextTier.min} para {nextTier.name}</span>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-blue-600 rounded-full"
                  initial={{ width: '0%' }}
                  animate={{ width: `${Math.min((referrals.length / nextTier.min) * 100, 100)}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            {TIERS.map(tier => {
              const TierIcon = tier.icon;
              const isCurrent = tier === currentTier;
              return (
                <div
                  key={tier.name}
                  className={cn(
                    'flex items-center gap-3 p-2.5 rounded-lg transition-all',
                    isCurrent ? `${tier.bg} border ${tier.border}` : 'bg-gray-50'
                  )}
                >
                  <TierIcon className={cn('w-5 h-5', isCurrent ? tier.color : 'text-gray-300')} />
                  <div className="flex-1">
                    <p className={cn('text-sm font-semibold', isCurrent ? tier.color : 'text-gray-400')}>{tier.name}</p>
                    <p className="text-[10px] text-gray-400">
                      {tier.max === Infinity ? `${tier.min}+ indicações` : `${tier.min}–${tier.max} indicações`}
                    </p>
                  </div>
                  <span className={cn('text-sm font-bold', isCurrent ? tier.color : 'text-gray-300')}>
                    {tier.commission}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2">
          {([
            { value: 'all', label: 'Todas' },
            { value: 'pending', label: 'Pendentes' },
            { value: 'active', label: 'Ativos' },
            { value: 'completed', label: 'Convertidos' },
          ] as const).map(tab => (
            <button
              key={tab.value}
              onClick={() => setFilter(tab.value)}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-semibold transition-all',
                filter === tab.value ? 'bg-blue-600 text-white' : 'bg-white text-gray-500 border border-gray-200'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Referrals List */}
        <div className="space-y-2">
          {filteredReferrals.map((referral, index) => {
            const status = STATUS_CONFIG[referral.status];
            return (
              <motion.div
                key={referral.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * index }}
                className="bg-white rounded-xl border border-gray-200 p-3 flex items-center gap-3"
              >
                {referral.avatarUrl ? (
                  <img src={referral.avatarUrl} alt="" className="w-10 h-10 rounded-full object-cover" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center text-sm font-bold">
                    {referral.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{referral.name}</p>
                  <p className="text-xs text-gray-400">{new Date(referral.date).toLocaleDateString('pt-BR')}</p>
                </div>
                <div className="text-right">
                  <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded-full', status.bg, status.color)}>
                    {status.label}
                  </span>
                  {referral.earnings > 0 && (
                    <p className="text-xs font-semibold text-blue-600 mt-1">+R$ {referral.earnings.toFixed(0)}</p>
                  )}
                </div>
                <ChevronRight className="w-4 h-4 text-gray-300 shrink-0" />
              </motion.div>
            );
          })}
        </div>

        {filteredReferrals.length === 0 && (
          <div className="text-center py-8">
            <Users className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-500">Nenhuma indicação neste status</p>
          </div>
        )}
      </div>
    </div>
  );
}
