import { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, Camera, CheckCircle2, ChevronRight, Clock, MapPin, Send, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

import { useToast } from '../components/Toast';
import { useAddresses, useCategories, useCreateCustomRequest } from '../hooks/useData';
import { isDemoModeEnabled } from '../lib/supabase';
import { cn } from '../lib/utils';

import type { ViewState } from '../App';

interface CustomRequestViewProps {
  onNavigate: (view: ViewState) => void;
  className?: string;
}

const URGENCY_OPTIONS = [
  { value: 'normal', label: 'Normal', activeClass: 'border-green-600 bg-green-50 text-green-700' },
  { value: 'urgent', label: 'Urgente', activeClass: 'border-yellow-600 bg-yellow-50 text-yellow-700' },
  { value: 'emergency', label: 'Emergência', activeClass: 'border-red-600 bg-red-50 text-red-700' },
] as const;

export function CustomRequestView({ onNavigate }: CustomRequestViewProps) {
  const { showToast } = useToast();
  const { addresses, loading: addressesLoading } = useAddresses();
  const { categories, loading: categoriesLoading } = useCategories();
  const { createCustomRequest } = useCreateCustomRequest();
  const isDemoMode = isDemoModeEnabled();
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [isDemoSubmission, setIsDemoSubmission] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Step 1
  const [selectedCategory, setSelectedCategory] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);

  // Step 2
  const [locationType, setLocationType] = useState<'saved' | 'new'>('saved');
  const [selectedAddress, setSelectedAddress] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [urgency, setUrgency] = useState<'normal' | 'urgent' | 'emergency'>('normal');

  useEffect(() => {
    if (!selectedAddress && addresses.length > 0) {
      setSelectedAddress(addresses[0].id);
    }
  }, [addresses, selectedAddress]);

  const handleAddPhoto = () => {
    showToast(
      isDemoMode
        ? 'Fotos não são simuladas no modo demo. Conecte o Storage para anexos reais.'
        : 'Upload de fotos precisa usar Storage antes de aparecer na solicitação.',
      'error',
    );
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const canProceedStep1 = Boolean(selectedCategory && title.trim().length >= 5 && description.trim().length >= 10);
  const canProceedStep2 = Boolean(locationType === 'saved' && selectedAddress && preferredDate && preferredTime);

  const handleSubmit = async () => {
    if (!canProceedStep2 || isSubmitting) return;

    const budgetValue = budget.trim() ? Number(budget) : null;
    if (budgetValue !== null && (!Number.isFinite(budgetValue) || budgetValue < 0)) {
      showToast('Informe um orçamento válido', 'error');
      return;
    }

    setIsSubmitting(true);
    const { error } = await createCustomRequest({
      categoryId: selectedCategory,
      title: title.trim(),
      description: description.trim(),
      budget: budgetValue,
      photos,
      addressId: selectedAddress,
      preferredDate,
      preferredTime,
      urgency,
    });
    setIsSubmitting(false);

    if (error) {
      showToast(error, 'error');
      return;
    }

    setIsDemoSubmission(isDemoMode);
    setSubmitted(true);
    showToast(isDemoMode ? 'Solicitação criada em modo demo.' : 'Solicitação enviada com sucesso!', 'success');
  };

  const selectedCategoryData = categories.find(c => c.id === selectedCategory);
  const selectedAddressData = addresses.find(a => a.id === selectedAddress);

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
            className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <CheckCircle2 className="w-10 h-10 text-blue-600" />
          </motion.div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Solicitação Enviada!</h2>
          <p className="text-gray-500 mb-2">
            {isDemoSubmission ? 'Fluxo concluído em modo demo.' : 'Profissionais da categoria'}{' '}
            {!isDemoSubmission && <span className="font-semibold text-blue-600">{selectedCategoryData?.name}</span>}
            {!isDemoSubmission && ' receberão sua solicitação.'}
          </p>
          <p className="text-sm text-gray-400 mb-8">
            Você será notificado quando receber propostas.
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
      <div className="bg-white border-b border-gray-100 px-4 py-4 flex items-center gap-3">
        <button onClick={() => step > 1 ? setStep(step - 1) : onNavigate({ name: 'home' })} className="p-1">
          <ArrowLeft className="w-5 h-5 text-gray-700" />
        </button>
        <div className="flex-1">
          <h1 className="text-lg font-bold text-gray-900">Solicitar Serviço</h1>
          <p className="text-xs text-gray-400">Etapa {step} de 3</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white px-4 pb-3">
        <div className="flex gap-2">
          {[1, 2, 3].map(s => (
            <div key={s} className="flex-1 h-1.5 rounded-full overflow-hidden bg-gray-200">
              <motion.div
                className="h-full bg-blue-600 rounded-full"
                initial={{ width: '0%' }}
                animate={{ width: s <= step ? '100%' : '0%' }}
                transition={{ duration: 0.3 }}
              />
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* Step 1 — Details */}
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="p-4 space-y-5"
          >
            {/* Category */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Categoria do serviço *</label>
              <div className="grid grid-cols-2 gap-2">
                {categoriesLoading && (
                  <div className="col-span-2 flex justify-center py-6">
                    <div className="h-6 w-6 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
                  </div>
                )}
                {!categoriesLoading && categories.length === 0 && (
                  <div className="col-span-2 rounded-xl border border-yellow-200 bg-yellow-50 p-3 text-xs text-yellow-700">
                    Configure categorias no Supabase para receber solicitações reais.
                  </div>
                )}
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={cn(
                      'p-3 rounded-xl border-2 text-left transition-all',
                      selectedCategory === cat.id
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 bg-white'
                    )}
                  >
                    <p className={cn('text-sm font-semibold', selectedCategory === cat.id ? 'text-blue-700' : 'text-gray-700')}>{cat.name}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{cat.description}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Título *</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Ex: Instalar ar-condicionado no quarto"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                maxLength={100}
              />
              <p className="text-[10px] text-gray-400 mt-1 text-right">{title.length}/100</p>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Descrição do problema *</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Descreva o que precisa ser feito com o máximo de detalhes..."
                rows={4}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                maxLength={500}
              />
              <p className="text-[10px] text-gray-400 mt-1 text-right">{description.length}/500</p>
            </div>

            {/* Budget */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Orçamento estimado (opcional)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gray-400">R$</span>
                <input
                  type="number"
                  value={budget}
                  onChange={e => setBudget(e.target.value)}
                  placeholder="0,00"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Photos */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Fotos (opcional)</label>
              <div className="flex gap-2 flex-wrap">
                {photos.map((photo, i) => (
                  <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden">
                    <img src={photo} alt="" className="w-full h-full object-cover" />
                    <button onClick={() => handleRemovePhoto(i)} className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                {photos.length < 5 && (
                  <button
                    onClick={handleAddPhoto}
                    className="w-16 h-16 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 hover:border-blue-500 hover:text-blue-500 transition-colors"
                  >
                    <Camera className="w-5 h-5" />
                  </button>
                )}
              </div>
              <p className="text-[10px] text-gray-400 mt-1">{photos.length}/5 fotos</p>
            </div>

            {/* Next */}
            <button
              onClick={() => setStep(2)}
              disabled={!canProceedStep1}
              className={cn(
                'w-full py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all',
                canProceedStep1
                  ? 'bg-blue-600 text-white active:scale-[0.98]'
                  : 'bg-gray-200 text-gray-400'
              )}
            >
              Próximo <ChevronRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {/* Step 2 — Location & Time */}
        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="p-4 space-y-5"
          >
            {/* Location Type */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Local do serviço *</label>
              <div className="flex gap-2 mb-3">
                {(['saved', 'new'] as const).map(type => (
                  <button
                    key={type}
                    onClick={() => setLocationType(type)}
                    className={cn(
                      'flex-1 py-2.5 rounded-xl text-sm font-medium border-2 transition-all',
                      locationType === type ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-500'
                    )}
                  >
                    {type === 'saved' ? 'Endereço salvo' : 'Novo endereço'}
                  </button>
                ))}
              </div>

              {locationType === 'saved' ? (
                <div className="space-y-2">
                  {addressesLoading && (
                    <div className="flex justify-center py-6">
                      <div className="h-6 w-6 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
                    </div>
                  )}
                  {!addressesLoading && addresses.length === 0 && (
                    <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-3 text-xs text-yellow-700">
                      Cadastre um endereço no perfil antes de enviar uma solicitação.
                    </div>
                  )}
                  {addresses.map(addr => (
                    <button
                      key={addr.id}
                      onClick={() => setSelectedAddress(addr.id)}
                      className={cn(
                        'w-full p-3 rounded-xl border-2 text-left flex items-start gap-3 transition-all',
                        selectedAddress === addr.id ? 'border-blue-600 bg-blue-50' : 'border-gray-200 bg-white'
                      )}
                    >
                      <MapPin className={cn('w-5 h-5 mt-0.5 shrink-0', selectedAddress === addr.id ? 'text-blue-600' : 'text-gray-400')} />
                      <div>
                        <p className={cn('text-sm font-semibold', selectedAddress === addr.id ? 'text-blue-700' : 'text-gray-700')}>{addr.label}</p>
                        <p className="text-xs text-gray-400">{addr.street}, {addr.number}{addr.complement ? ` — ${addr.complement}` : ''}</p>
                        <p className="text-xs text-gray-400">{addr.neighborhood}, {addr.city}</p>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3">
                  <p className="text-xs text-yellow-700">Adicione um novo endereço no seu perfil para usá-lo aqui.</p>
                </div>
              )}
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  <Calendar className="w-3.5 h-3.5 inline mr-1" />Data *
                </label>
                <input
                  type="date"
                  value={preferredDate}
                  onChange={e => setPreferredDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-3 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  <Clock className="w-3.5 h-3.5 inline mr-1" />Horário *
                </label>
                <input
                  type="time"
                  value={preferredTime}
                  onChange={e => setPreferredTime(e.target.value)}
                  className="w-full px-3 py-3 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Urgency */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Urgência</label>
              <div className="flex gap-2">
                {URGENCY_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setUrgency(opt.value)}
                    className={cn(
                      'flex-1 py-2.5 rounded-xl text-sm font-medium border-2 transition-all',
                      urgency === opt.value ? opt.activeClass : 'border-gray-200 text-gray-500'
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Next */}
            <button
              onClick={() => setStep(3)}
              disabled={!canProceedStep2}
              className={cn(
                'w-full py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all',
                canProceedStep2
                  ? 'bg-blue-600 text-white active:scale-[0.98]'
                  : 'bg-gray-200 text-gray-400'
              )}
            >
              Revisar <ChevronRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {/* Step 3 — Review */}
        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="p-4 space-y-4"
          >
            <h2 className="text-lg font-bold text-gray-900">Revise sua solicitação</h2>

            {/* Summary Cards */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden divide-y divide-gray-100">
              <div className="p-4">
                <p className="text-xs text-gray-400 mb-1">Categoria</p>
                <p className="text-sm font-semibold text-gray-900">{selectedCategoryData?.name}</p>
              </div>
              <div className="p-4">
                <p className="text-xs text-gray-400 mb-1">Título</p>
                <p className="text-sm font-semibold text-gray-900">{title}</p>
              </div>
              <div className="p-4">
                <p className="text-xs text-gray-400 mb-1">Descrição</p>
                <p className="text-sm text-gray-700">{description}</p>
              </div>
              {budget && (
                <div className="p-4">
                  <p className="text-xs text-gray-400 mb-1">Orçamento estimado</p>
                  <p className="text-sm font-semibold text-blue-600">R$ {Number(budget).toFixed(2)}</p>
                </div>
              )}
              {photos.length > 0 && (
                <div className="p-4">
                  <p className="text-xs text-gray-400 mb-2">Fotos ({photos.length})</p>
                  <div className="flex gap-2">
                    {photos.map((photo, i) => (
                      <img key={i} src={photo} alt="" className="w-12 h-12 rounded-lg object-cover" />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden divide-y divide-gray-100">
              <div className="p-4">
                <p className="text-xs text-gray-400 mb-1">Local</p>
                {selectedAddressData && (
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{selectedAddressData.label}</p>
                      <p className="text-xs text-gray-500">{selectedAddressData.street}, {selectedAddressData.number}</p>
                    </div>
                  </div>
                )}
              </div>
              <div className="p-4 flex gap-6">
                <div>
                  <p className="text-xs text-gray-400 mb-1">Data</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {preferredDate ? new Date(preferredDate + 'T12:00:00').toLocaleDateString('pt-BR') : '—'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">Horário</p>
                  <p className="text-sm font-semibold text-gray-900">{preferredTime || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">Urgência</p>
                  <p className={cn(
                    'text-sm font-semibold',
                    urgency === 'normal' && 'text-green-600',
                    urgency === 'urgent' && 'text-yellow-600',
                    urgency === 'emergency' && 'text-red-600'
                  )}>
                    {urgency === 'normal' ? 'Normal' : urgency === 'urgent' ? 'Urgente' : 'Emergência'}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
              <p className="text-xs text-blue-700">
                Profissionais da região receberão sua solicitação e poderão enviar propostas. Você escolhe a melhor!
              </p>
            </div>

            {/* Submit */}
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="w-full bg-blue-600 text-white py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-transform disabled:opacity-60"
            >
              <Send className="w-4 h-4" /> {isSubmitting ? 'Enviando...' : 'Enviar Solicitação'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
