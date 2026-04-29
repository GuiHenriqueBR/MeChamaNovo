import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Zap, Droplets, AlertTriangle, Flame, Bug, HelpCircle, MapPin, Clock, Star, CheckCircle2, Phone, Shield, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

import { useToast } from '../components/Toast';
import { useAddresses, useCreateSOSRequest, useProfessionals } from '../hooks/useData';
import { isDemoModeEnabled } from '../lib/supabase';
import { cn } from '../lib/utils';

import type { ViewState } from '../App';
import type { Professional } from '../data/mock';

interface SOSViewProps {
  onNavigate: (view: ViewState) => void;
  className?: string;
}

const SOS_CATEGORIES = [
  { id: 'electrical', name: 'Emergência Elétrica', icon: Zap, color: 'text-yellow-600', bg: 'bg-yellow-100', description: 'Curto-circuito, falta de energia' },
  { id: 'plumbing', name: 'Vazamento', icon: Droplets, color: 'text-blue-600', bg: 'bg-blue-100', description: 'Vazamento de água ou esgoto' },
  { id: 'fire_damage', name: 'Danos por fogo', icon: Flame, color: 'text-red-600', bg: 'bg-red-100', description: 'Danos após incêndio' },
  { id: 'pest', name: 'Pragas', icon: Bug, color: 'text-orange-600', bg: 'bg-orange-100', description: 'Insetos, roedores' },
  { id: 'structural', name: 'Risco Estrutural', icon: AlertTriangle, color: 'text-purple-600', bg: 'bg-purple-100', description: 'Rachadura, desabamento parcial' },
  { id: 'other', name: 'Outra Emergência', icon: HelpCircle, color: 'text-gray-600', bg: 'bg-gray-100', description: 'Descreva o problema' },
] as const;

type Step = 'category' | 'describe' | 'matching' | 'results';

export function SOSView({ onNavigate }: SOSViewProps) {
  const { showToast } = useToast();
  const { addresses, loading: addressesLoading } = useAddresses();
  const { createSOSRequest } = useCreateSOSRequest();
  const { professionals, loading: professionalsLoading } = useProfessionals();
  const isDemoMode = isDemoModeEnabled();
  const [step, setStep] = useState<Step>('category');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [description, setDescription] = useState('');
  const [selectedAddress, setSelectedAddress] = useState('');
  const [matchedPros, setMatchedPros] = useState<Professional[]>([]);
  const [selectedPro, setSelectedPro] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const matchingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (matchingTimerRef.current) clearTimeout(matchingTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!selectedAddress && addresses.length > 0) {
      setSelectedAddress(addresses[0].id);
    }
  }, [addresses, selectedAddress]);

  const handleSelectCategory = (id: string) => {
    setSelectedCategory(id);
    setStep('describe');
  };

  const handleStartMatching = () => {
    if (!selectedAddress) {
      showToast('Selecione um endereço para acionar o SOS', 'error');
      return;
    }

    if (description.trim().length < 10) {
      showToast('Descreva a emergência com pelo menos 10 caracteres', 'error');
      return;
    }

    if (professionalsLoading) {
      showToast('Ainda estamos carregando profissionais disponíveis', 'info');
      return;
    }

    if (professionals.length === 0) {
      showToast('Nenhum profissional disponível para acionar agora', 'error');
      return;
    }

    setStep('matching');
    matchingTimerRef.current = setTimeout(() => {
      const rankedPros = isDemoMode
        ? [...professionals].sort(() => Math.random() - 0.5)
        : [...professionals].sort((first, second) => {
          if (second.rating !== first.rating) return second.rating - first.rating;
          return second.completedJobs - first.completedJobs;
        });

      setMatchedPros(rankedPros.slice(0, 3));
      setStep('results');
    }, 2500);
  };

  const handleConfirm = async () => {
    if (!selectedPro) {
      showToast('Selecione um profissional', 'error');
      return;
    }

    setIsSubmitting(true);
    const { error } = await createSOSRequest({
      emergencyType: selectedCategory as (typeof SOS_CATEGORIES)[number]['id'],
      description: description.trim(),
      addressId: selectedAddress,
      assignedProfessionalId: selectedPro,
    });
    setIsSubmitting(false);

    if (error) {
      showToast(error, 'error');
      return;
    }

    setConfirmed(true);
    showToast(isDemoMode ? 'Profissional acionado em modo demo.' : 'Profissional acionado! Ele está a caminho.', 'success');
  };

  const selectedCategoryData = SOS_CATEGORIES.find(c => c.id === selectedCategory);
  const selectedProData = matchedPros.find(p => p.id === selectedPro);
  const selectedAddressData = addresses.find(a => a.id === selectedAddress);

  if (confirmed) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 15 }}
          className="text-center w-full"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', damping: 10 }}
            className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <CheckCircle2 className="w-10 h-10 text-blue-600" />
          </motion.div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Profissional Acionado!</h2>
          {selectedProData && (
            <div className="bg-white rounded-xl border border-gray-200 p-4 mt-4 mb-6 flex items-center gap-3">
              <img src={selectedProData.avatar} alt="" className="w-14 h-14 rounded-full object-cover" />
              <div className="text-left flex-1">
                <p className="text-sm font-bold text-gray-900">{selectedProData.name}</p>
                <p className="text-xs text-gray-500">{selectedProData.category}</p>
                <div className="flex items-center gap-1 mt-1">
                  <Phone className="w-3 h-3 text-blue-600" />
                  <span className="text-xs text-blue-600 font-medium">A caminho</span>
                </div>
              </div>
            </div>
          )}
          <p className="text-sm text-gray-500 mb-6">
            O profissional receberá seu endereço e entrará em contato em instantes.
          </p>
          <button
            onClick={() => onNavigate({ name: 'orders' })}
            className="w-full bg-blue-600 text-white py-3.5 rounded-xl font-semibold active:scale-[0.98] transition-transform"
          >
            Ver Meus Pedidos
          </button>
          <button
            onClick={() => onNavigate({ name: 'home' })}
            className="w-full mt-3 text-gray-500 py-3 font-medium"
          >
            Voltar ao Início
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-red-600 px-4 py-4 flex items-center gap-3">
        <button
          onClick={() => {
            if (step === 'category') {
              onNavigate({ name: 'home' });
            } else if (step === 'describe') {
              setStep('category');
            } else if (step === 'results') {
              setStep('describe');
            }
          }}
          className="p-1"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        <div className="flex-1">
          <h1 className="text-lg font-bold text-white flex items-center gap-2">
            <Shield className="w-5 h-5" /> SOS MeChama
          </h1>
          <p className="text-xs text-red-200">Serviço de emergência 24h</p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* Step 1 — Category */}
        {step === 'category' && (
          <motion.div
            key="category"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="p-4"
          >
            <p className="text-sm text-gray-500 mb-4">Selecione o tipo de emergência:</p>
            <div className="grid grid-cols-2 gap-3">
              {SOS_CATEGORIES.map((cat, i) => {
                const Icon = cat.icon;
                return (
                  <motion.button
                    key={cat.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.05 * i }}
                    onClick={() => handleSelectCategory(cat.id)}
                    className="bg-white rounded-xl border border-gray-200 p-4 text-left active:scale-[0.97] transition-transform"
                  >
                    <div className={cn('w-10 h-10 rounded-full flex items-center justify-center mb-2', cat.bg)}>
                      <Icon className={cn('w-5 h-5', cat.color)} />
                    </div>
                    <p className="text-sm font-semibold text-gray-900">{cat.name}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{cat.description}</p>
                  </motion.button>
                );
              })}
            </div>

            <div className="mt-6 bg-red-50 border border-red-200 rounded-xl p-3">
              <p className="text-xs text-red-700 font-medium">
                ⚠️ Em caso de risco à vida, ligue 193 (Bombeiros) ou 190 (Polícia).
              </p>
            </div>
          </motion.div>
        )}

        {/* Step 2 — Describe */}
        {step === 'describe' && (
          <motion.div
            key="describe"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="p-4 space-y-5"
          >
            {selectedCategoryData && (
              <div className={cn('flex items-center gap-3 p-3 rounded-xl', selectedCategoryData.bg)}>
                <selectedCategoryData.icon className={cn('w-5 h-5', selectedCategoryData.color)} />
                <p className={cn('text-sm font-semibold', selectedCategoryData.color)}>{selectedCategoryData.name}</p>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Descreva o problema</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="O que está acontecendo? Quanto mais detalhes, melhor..."
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm resize-none focus:outline-none focus:ring-2 focus:ring-red-400"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <MapPin className="w-3.5 h-3.5 inline mr-1" /> Localização
              </label>
              <div className="space-y-2">
                {addressesLoading && (
                  <div className="flex justify-center py-6">
                    <div className="h-6 w-6 animate-spin rounded-full border-4 border-red-500 border-t-transparent" />
                  </div>
                )}
                {!addressesLoading && addresses.length === 0 && (
                  <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-3 text-xs text-yellow-700">
                    Cadastre um endereço no perfil antes de acionar o SOS.
                  </div>
                )}
                {addresses.map(addr => (
                  <button
                    key={addr.id}
                    onClick={() => setSelectedAddress(addr.id)}
                    className={cn(
                      'w-full p-3 rounded-xl border-2 text-left flex items-start gap-3 transition-all',
                      selectedAddress === addr.id ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-white'
                    )}
                  >
                    <MapPin className={cn('w-4 h-4 mt-0.5 shrink-0', selectedAddress === addr.id ? 'text-red-600' : 'text-gray-400')} />
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{addr.label}</p>
                      <p className="text-xs text-gray-400">{addr.street}, {addr.number}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleStartMatching}
              disabled={!selectedAddress || professionalsLoading}
              className={cn(
                'w-full py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all',
                selectedAddress && !professionalsLoading
                  ? 'bg-red-600 text-white active:scale-[0.98]'
                  : 'bg-gray-200 text-gray-400'
              )}
            >
              <Zap className="w-4 h-4" /> {professionalsLoading ? 'Carregando Profissionais...' : 'Buscar Profissional Agora'}
            </button>
          </motion.div>
        )}

        {/* Step 3 — Matching Animation */}
        {step === 'matching' && (
          <motion.div
            key="matching"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center justify-center p-8"
            style={{ minHeight: 'calc(100vh - 72px)' }}
          >
            <div className="text-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="w-20 h-20 border-4 border-red-200 border-t-red-600 rounded-full mx-auto mb-6"
              />
              <h2 className="text-xl font-bold text-gray-900 mb-2">Buscando profissionais...</h2>
              <p className="text-sm text-gray-500">Encontrando quem está mais perto de você</p>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-6 space-y-2"
              >
                {['Verificando disponibilidade...', 'Calculando distância...', 'Encontrando o melhor match...'].map((text, i) => (
                  <motion.p
                    key={text}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + i * 0.7 }}
                    className="text-xs text-gray-400 flex items-center justify-center gap-2"
                  >
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.8 + i * 0.7 }}
                    >
                      <CheckCircle2 className="w-3 h-3 text-green-500" />
                    </motion.span>
                    {text}
                  </motion.p>
                ))}
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* Step 4 — Results */}
        {step === 'results' && (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 space-y-4"
          >
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-bold text-gray-900">
                {matchedPros.length} profissionais encontrados!
              </h2>
            </div>

            <div className="space-y-3">
              {matchedPros.map((pro, i) => {
                const isBestMatch = i === 0;
                return (
                  <motion.button
                    key={pro.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * i }}
                    onClick={() => setSelectedPro(pro.id)}
                    className={cn(
                      'w-full bg-white rounded-xl border-2 p-4 text-left relative transition-all',
                      selectedPro === pro.id ? 'border-blue-600 bg-blue-50' : 'border-gray-200'
                    )}
                  >
                    {isBestMatch && (
                      <span className="absolute -top-2.5 left-3 bg-blue-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                        Melhor Match
                      </span>
                    )}
                    <div className="flex items-start gap-3">
                      <img src={pro.avatar} alt="" className="w-14 h-14 rounded-full object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-900">{pro.name}</p>
                        <p className="text-xs text-gray-500">{pro.category}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <div className="flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                            <span className="text-xs font-semibold text-gray-700">{pro.rating}</span>
                            <span className="text-xs text-gray-400">({pro.reviews})</span>
                          </div>
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <Clock className="w-3 h-3" />
                            {pro.responseTime}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 mt-1">
                          <MapPin className="w-3 h-3 text-gray-400" />
                          <span className="text-xs text-gray-400">{pro.location}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-blue-600">R$ {pro.price}</p>
                        <p className="text-[10px] text-gray-400">a partir de</p>
                      </div>
                    </div>
                    {pro.badges.length > 0 && (
                      <div className="flex gap-1 mt-2 flex-wrap">
                        {pro.badges.slice(0, 2).map(badge => (
                          <span key={badge} className="text-[9px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                            {badge}
                          </span>
                        ))}
                      </div>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Payment & Address Summary */}
            {selectedPro && selectedAddressData && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl border border-gray-200 p-4 space-y-3"
              >
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-gray-400">Endereço</p>
                    <p className="text-sm font-semibold text-gray-900">{selectedAddressData.label}</p>
                    <p className="text-xs text-gray-500">{selectedAddressData.street}, {selectedAddressData.number}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-gray-400">Tempo estimado</p>
                    <p className="text-sm font-semibold text-gray-900">15-30 minutos</p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Confirm */}
            <button
              onClick={handleConfirm}
              disabled={!selectedPro || isSubmitting}
              className={cn(
                'w-full py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all',
                selectedPro && !isSubmitting
                  ? 'bg-red-600 text-white active:scale-[0.98]'
                  : 'bg-gray-200 text-gray-400'
              )}
            >
              <Zap className="w-4 h-4" /> {isSubmitting ? 'Acionando...' : 'Acionar Profissional'}
            </button>

            <button
              onClick={() => onNavigate({ name: 'search' })}
              className="w-full text-center text-sm text-gray-500 py-2"
            >
              Buscar mais opções <ChevronRight className="w-3 h-3 inline" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
