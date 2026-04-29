import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowLeft, Plus, Tag, Calendar, ToggleLeft, ToggleRight, BarChart3, Ticket } from 'lucide-react';
import { ViewState } from '../App';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useToast } from '../components/Toast';
import { useCoupons, useCurrentPro, useProfessionalPromotions } from '../hooks/useData';
import { isDemoModeEnabled } from '../lib/supabase';

export function ProPromotionsView({ onNavigate }: { onNavigate: (view: ViewState) => void }) {
  const { pro, loading: proLoading } = useCurrentPro();
  const { coupons, loading: couponsLoading } = useCoupons();
  const { promotions, loading: promotionsLoading, createPromotion, setPromotionActive } = useProfessionalPromotions();
  const { showToast } = useToast();
  const isDemoMode = isDemoModeEnabled();
  const [showForm, setShowForm] = useState(false);
  const [newServiceId, setNewServiceId] = useState(pro?.services[0]?.id ?? '');
  const [newDiscount, setNewDiscount] = useState(15);
  const [newValidity, setNewValidity] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!newServiceId && pro?.services[0]) setNewServiceId(pro.services[0].id);
  }, [newServiceId, pro?.services]);

  if (proLoading || promotionsLoading || !pro) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  async function togglePromotion(id: string, active: boolean) {
    const { error } = await setPromotionActive(id, active);
    if (error) {
      showToast(error, 'error');
      return;
    }

    showToast(isDemoMode ? 'Promoção atualizada em modo demo.' : 'Promoção atualizada.', 'success');
  }

  async function handleCreatePromotion(event: FormEvent) {
    event.preventDefault();
    const service = pro.services.find(s => s.id === newServiceId);
    if (!service) {
      showToast('Selecione um serviço válido', 'error');
      return;
    }

    if (!newValidity) {
      showToast('Informe a validade da promoção', 'error');
      return;
    }

    setIsSubmitting(true);
    const { error } = await createPromotion({
      serviceId: newServiceId,
      title: newDescription.trim() || `Desconto ${service.name}`,
      discount: newDiscount,
      validUntil: newValidity,
    });
    setIsSubmitting(false);

    if (error) {
      showToast(error, 'error');
      return;
    }

    setShowForm(false);
    setNewDescription('');
    setNewDiscount(15);
    setNewValidity('');
    showToast(isDemoMode ? 'Promoção criada em modo demo.' : 'Promoção criada com sucesso.', 'success');
  }

  return (
    <div className="flex flex-col h-full bg-gray-50 pb-20 overflow-y-auto">
      {/* Header */}
      <div className="bg-white pt-12 pb-4 px-4 shadow-sm sticky top-0 z-20 flex items-center justify-between">
        <div className="flex items-center">
          <button onClick={() => onNavigate({ name: 'pro_profile' })} className="p-2 -ml-2 mr-2 text-gray-600 hover:bg-gray-100 rounded-full">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-bold text-gray-900">Promoções</h1>
        </div>
        {!showForm && (
          <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 bg-blue-600 text-white px-3 py-2 rounded-xl text-sm font-bold">
            <Plus className="w-4 h-4" />
            Nova Promoção
          </button>
        )}
      </div>

      <div className="p-4 space-y-5">
        {/* New Promotion Form */}
        <AnimatePresence>
          {showForm && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleCreatePromotion}
              className="bg-white rounded-2xl shadow-sm border border-blue-200 overflow-hidden"
            >
              <div className="p-4 space-y-4">
                <h2 className="font-bold text-gray-900 text-sm">Nova Promoção</h2>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Serviço</label>
                  <select
                    value={newServiceId}
                    onChange={e => setNewServiceId(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-blue-500 outline-none bg-white"
                    required
                  >
                    {pro.services.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Desconto: {newDiscount}%</label>
                  <input
                    type="range"
                    min={5}
                    max={50}
                    value={newDiscount}
                    onChange={e => setNewDiscount(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                  <div className="flex justify-between text-[10px] text-gray-400">
                    <span>5%</span>
                    <span>50%</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Validade</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="date"
                      value={newValidity}
                      onChange={e => setNewValidity(e.target.value)}
                      className="w-full border border-gray-200 rounded-xl pl-9 pr-3 py-2.5 text-sm focus:border-blue-500 outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Descrição</label>
                  <input
                    value={newDescription}
                    onChange={e => setNewDescription(e.target.value)}
                    placeholder="Ex: Promoção de Verão"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-blue-500 outline-none"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="flex-1 py-2.5 rounded-xl text-sm font-medium border border-gray-200 text-gray-600"
                  >
                    Cancelar
                  </button>
                  <button type="submit" disabled={isSubmitting} className="flex-1 py-2.5 rounded-xl text-sm font-bold bg-blue-600 text-white disabled:opacity-60">
                    {isSubmitting ? 'Criando...' : 'Criar'}
                  </button>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Active Promotions */}
        <div>
          <h2 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Tag className="w-4 h-4 text-blue-600" />
            Minhas Promoções
          </h2>
          <div className="space-y-3">
            {promotions.map((promo, idx) => (
              <motion.div
                key={promo.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.07 }}
                className={cn(
                  'bg-white rounded-2xl p-4 shadow-sm border',
                  promo.active ? 'border-blue-200' : 'border-gray-100 opacity-70'
                )}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-gray-900 text-sm">{promo.title}</h3>
                      <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        -{promo.discount}%
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Até {new Date(promo.validUntil).toLocaleDateString('pt-BR')}
                      </span>
                      <span className="flex items-center gap-1">
                        <BarChart3 className="w-3 h-3" />
                        {promo.usageCount} usos
                      </span>
                    </div>
                  </div>
                  <button onClick={() => void togglePromotion(promo.id, !promo.active)} className="shrink-0">
                    {promo.active ? (
                      <ToggleRight className="w-8 h-8 text-blue-600" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-gray-300" />
                    )}
                  </button>
                </div>
                <span className={cn(
                  'text-[10px] font-bold px-2 py-0.5 rounded-full',
                  promo.active ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-500'
                )}>
                  {promo.active ? 'Ativa' : 'Inativa'}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Available Coupons */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h2 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Ticket className="w-4 h-4 text-blue-600" />
            Cupons Disponíveis
          </h2>
          <div className="space-y-2.5">
            {couponsLoading && (
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-sm text-gray-500">
                Carregando cupons...
              </div>
            )}

            {!couponsLoading && coupons.length === 0 && (
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-sm text-gray-500">
                Nenhum cupom disponível no momento.
              </div>
            )}

            {!couponsLoading && coupons.map((coupon, index) => (
              <motion.div
                key={coupon.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 + index * 0.06 }}
                className={cn(
                  'bg-white rounded-2xl p-4 shadow-sm border relative overflow-hidden',
                  coupon.status === 'active' ? 'border-blue-200' : 'border-gray-100 opacity-60'
                )}
              >
                <div className="absolute top-0 left-0 w-1 h-full bg-blue-500" />
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-gray-900 text-sm">{coupon.code}</span>
                      <span className={cn(
                        'text-[10px] font-bold px-1.5 py-0.5 rounded-full',
                        coupon.status === 'active' ? 'bg-green-100 text-green-700' :
                        coupon.status === 'used' ? 'bg-gray-100 text-gray-500' :
                        'bg-red-100 text-red-700'
                      )}>
                        {coupon.status === 'active' ? 'Ativo' : coupon.status === 'used' ? 'Usado' : 'Expirado'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{coupon.description}</p>
                    <p className="text-[10px] text-gray-400 mt-1">
                      Válido até {new Date(coupon.validUntil).toLocaleDateString('pt-BR')}
                      {coupon.minValue ? ` · Mín. R$ ${coupon.minValue}` : ''}
                    </p>
                  </div>
                  <div className="bg-blue-50 px-3 py-2 rounded-xl text-center shrink-0">
                    <span className="text-lg font-bold text-blue-700">
                      {coupon.discountType === 'percent' ? `${coupon.discount}%` : `R$${coupon.discount}`}
                    </span>
                    <p className="text-[9px] text-blue-500 font-medium">OFF</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
