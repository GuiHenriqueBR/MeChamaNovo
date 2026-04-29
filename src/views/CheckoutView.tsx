import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft, Camera, ShieldCheck, CreditCard, Wallet,
  QrCode, Clock, Tag, CheckSquare, Gift,
} from 'lucide-react';
import { motion } from 'motion/react';

import { useToast } from '../components/Toast';
import { useProfessional, useAddresses, useCoupons, useOrders } from '../hooks/useData';
import { isDemoModeEnabled, isPaymentGatewayConfigured } from '../lib/supabase';
import { cn } from '../lib/utils';
import type { ViewState } from '../App';
import type { Address, Coupon } from '../data/mock';

const PAYMENT_METHODS = [
  { id: 'pix' as const, label: 'Pix', description: 'Aprovação instantânea', icon: QrCode },
  { id: 'card' as const, label: 'Cartão de Crédito', description: 'Até 3x sem juros', icon: CreditCard },
  { id: 'wallet' as const, label: 'MeChama Pay', description: 'Use seu saldo', icon: Wallet },
];

type PaymentMethod = 'pix' | 'card' | 'wallet';

function generateDates(count: number): Date[] {
  const dates: Date[] = [];
  const today = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    dates.push(d);
  }
  return dates;
}

function generateTimeSlots(): string[] {
  const slots: string[] = [];
  for (let h = 8; h <= 18; h++) {
    slots.push(`${String(h).padStart(2, '0')}:00`);
  }
  return slots;
}

const AVAILABLE_DATES = generateDates(14);
const TIME_SLOTS = generateTimeSlots();
const FEE_RATE = 0.1;

const ADDONS = [
  { label: 'Limpeza pós-serviço', price: 30 },
  { label: 'Material incluso', price: 50 },
  { label: 'Urgência (prioridade)', price: 40 },
];

const TIP_OPTIONS = [
  { label: 'Nenhuma', value: 0 },
  { label: 'R$ 5', value: 5 },
  { label: 'R$ 10', value: 10 },
  { label: 'R$ 15', value: 15 },
];

export function CheckoutView({
  proId,
  serviceId,
  onNavigate,
}: {
  proId: string;
  serviceId: string;
  onNavigate: (view: ViewState) => void;
}) {
  const { showToast } = useToast();
  const { professional: pro, loading: proLoading } = useProfessional(proId);
  const { addresses: userAddresses } = useAddresses();
  const { coupons: allCoupons } = useCoupons();
  const { createOrder } = useOrders();
  const service = pro?.services.find(s => s.id === serviceId) ?? null;
  const canProcessPayment = isDemoModeEnabled() || isPaymentGatewayConfigured();

  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<(string | null)[]>([null, null, null]);
  const [selectedDate, setSelectedDate] = useState<number | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedAddress, setSelectedAddress] = useState<string>(userAddresses[0]?.id ?? '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [selectedAddons, setSelectedAddons] = useState<Set<number>>(new Set());
  const [tipAmount, setTipAmount] = useState<number>(0);
  const [serviceType, setServiceType] = useState<'presencial' | 'online'>('presencial');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!selectedAddress && userAddresses[0]) {
      setSelectedAddress(userAddresses[0].id);
    }
  }, [selectedAddress, userAddresses]);

  const subtotal = service?.price ?? 0;
  const fee = Math.round(subtotal * FEE_RATE * 100) / 100;

  const couponDiscount = useMemo(() => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.discountType === 'percent') {
      return Math.round(subtotal * (appliedCoupon.discount / 100) * 100) / 100;
    }
    return Math.min(appliedCoupon.discount, subtotal);
  }, [appliedCoupon, subtotal]);

  const addonsTotal = useMemo(
    () => ADDONS.reduce((sum, addon, idx) => (selectedAddons.has(idx) ? sum + addon.price : sum), 0),
    [selectedAddons],
  );

  const total = subtotal + fee - couponDiscount + addonsTotal + tipAmount;

  if (proLoading) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!pro || !service) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-500">Serviço não encontrado</p>
      </div>
    );
  }

  const handleApplyCoupon = () => {
    setCouponError('');
    const upper = couponCode.trim().toUpperCase();
    if (!upper) {
      setCouponError('Informe um cupom para aplicar.');
      setAppliedCoupon(null);
      return;
    }

    if (upper.length < 3) {
      setCouponError('Cupom muito curto.');
      setAppliedCoupon(null);
      return;
    }

    const found = allCoupons.find((c) => c.code === upper && c.status === 'active');
    if (!found) {
      setCouponError('Cupom inválido ou expirado.');
      setAppliedCoupon(null);
      return;
    }
    if (found.minValue && subtotal < found.minValue) {
      setCouponError(`Valor mínimo para este cupom: R$${found.minValue}`);
      setAppliedCoupon(null);
      return;
    }
    setAppliedCoupon(found);
    showToast('Cupom aplicado com sucesso!', 'success');
  };

  const handleSimulatePhoto = (index: number) => {
    void index;
    showToast('Envio de fotos precisa ser conectado ao Supabase Storage real.', 'error');
  };

  const isFormValid =
    description.trim().length >= 20 &&
    selectedDate !== null &&
    selectedTime !== null &&
    (serviceType === 'online' || selectedAddress !== '') &&
    agreedTerms;

  const handleConfirm = async () => {
    if (!isFormValid || selectedDate === null || !selectedTime) return;

    if (!canProcessPayment) {
      showToast('Gateway de pagamento não configurado. Não é possível confirmar cobrança real.', 'error');
      return;
    }

    setIsSubmitting(true);
    const scheduledDate = AVAILABLE_DATES[selectedDate].toISOString().split('T')[0];
    const uploadedPhotos = photos.filter((photo): photo is string => Boolean(photo));

    try {
      const { error } = await createOrder({
        professionalId: pro.id,
        serviceId: service.id,
        addressId: serviceType === 'presencial' ? selectedAddress : undefined,
        problemDescription: description.trim(),
        scheduledDate,
        scheduledTime: selectedTime,
        paymentMethod,
        price: subtotal,
        total,
        photos: uploadedPhotos,
      });

      if (error) {
        showToast(error, 'error');
        return;
      }

      showToast(
        isDemoModeEnabled()
          ? 'Pedido criado em modo demo.'
          : 'Pedido criado. Pagamento enviado para processamento.',
        'success',
      );
      onNavigate({ name: 'orders' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDateLabel = (d: Date) => {
    const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    return {
      day: d.getDate(),
      weekday: dayNames[d.getDay()],
      month: d.toLocaleDateString('pt-BR', { month: 'short' }),
    };
  };

  const formatAddress = (addr: Address) =>
    `${addr.street}, ${addr.number}${addr.complement ? ` - ${addr.complement}` : ''}, ${addr.neighborhood}, ${addr.city}/${addr.state}`;

  return (
    <div className="flex flex-col min-h-full bg-gray-50 pb-40">
      {/* Header */}
      <div className="bg-white pt-12 pb-4 px-4 shadow-sm sticky top-0 z-20 flex items-center">
        <button
          onClick={() => onNavigate({ name: 'profile', proId })}
          className="p-2 -ml-2 mr-2 text-gray-600 hover:bg-gray-100 rounded-full"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg font-bold text-gray-900">Finalizar Agendamento</h1>
      </div>

      <div className="p-4 space-y-5">
        {/* Service Summary */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center gap-3 mb-3 pb-3 border-b border-gray-100">
            <img src={pro.avatar} alt={pro.name} className="w-12 h-12 rounded-full object-cover" />
            <div>
              <h3 className="font-bold text-gray-900">{pro.name}</h3>
              <p className="text-sm text-gray-500">{pro.category}</p>
            </div>
          </div>
          <h4 className="font-bold text-gray-800">{service.name}</h4>
          <div className="flex items-center justify-between mt-2">
            <span className="text-sm text-gray-500 flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {service.estimatedDuration}
            </span>
            <span className="font-bold text-blue-600">R$ {service.price.toFixed(2)}</span>
          </div>
          <div className="mt-3 pt-3 border-t border-gray-100">
            <p className="text-sm font-medium text-gray-700 mb-2">Tipo de atendimento</p>
            <div className="flex gap-2">
              <button
                onClick={() => setServiceType('presencial')}
                className={cn(
                  'flex-1 py-2 rounded-xl text-sm font-semibold border transition-colors',
                  serviceType === 'presencial'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300',
                )}
              >
                Presencial
              </button>
              <button
                onClick={() => setServiceType('online')}
                className={cn(
                  'flex-1 py-2 rounded-xl text-sm font-semibold border transition-colors',
                  serviceType === 'online'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300',
                )}
              >
                Online
              </button>
            </div>
          </div>
        </motion.section>

        {/* Problem Description */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100"
        >
          <h3 className="font-bold text-gray-900 mb-3">Descreva o problema ou o que precisa</h3>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ex: O ar não está gelando, faz barulho ao ligar. Preciso de limpeza e verificação do gás..."
            rows={4}
            className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none placeholder-gray-400"
          />
          <p
            className={cn(
              'text-xs mt-1 text-right',
              description.trim().length < 20 ? 'text-gray-400' : 'text-blue-600',
            )}
          >
            {description.trim().length}/20 caracteres mínimos
          </p>
        </motion.section>

        {/* Photos */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100"
        >
          <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Camera className="w-5 h-5 text-blue-600" />
            Fotos (opcional)
          </h3>
          <div className="flex gap-3">
            {photos.map((photo, idx) => (
              <button
                key={idx}
                onClick={() => handleSimulatePhoto(idx)}
                className="w-20 h-20 rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden hover:border-blue-300 transition-colors"
              >
                {photo ? (
                  <img src={photo} alt={`Foto ${idx + 1}`} className="w-full h-full object-cover" />
                ) : (
                  <Camera className="w-6 h-6 text-gray-300" />
                )}
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-2">Até 3 fotos para ajudar o profissional</p>
        </motion.section>

        {/* Add-ons */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100"
        >
          <h3 className="font-bold text-gray-900 mb-3">Itens Adicionais</h3>
          <div className="space-y-2">
            {ADDONS.map((addon, idx) => {
              const isSelected = selectedAddons.has(idx);
              return (
                <label
                  key={idx}
                  className={cn(
                    'flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-colors',
                    isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white',
                  )}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => {
                        setSelectedAddons((prev) => {
                          const next = new Set(prev);
                          if (next.has(idx)) next.delete(idx);
                          else next.add(idx);
                          return next;
                        });
                      }}
                      className="accent-blue-600"
                    />
                    <span className="text-sm text-gray-800">{addon.label}</span>
                  </div>
                  <span className="text-sm font-semibold text-gray-700">
                    + R$ {addon.price.toFixed(2)}
                  </span>
                </label>
              );
            })}
          </div>
        </motion.section>

        {/* Date Picker */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100"
        >
          <h3 className="font-bold text-gray-900 mb-3">Data</h3>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-1 px-1">
            {AVAILABLE_DATES.map((d, idx) => {
              const info = formatDateLabel(d);
              const isSelected = selectedDate === idx;
              return (
                <button
                  key={idx}
                  onClick={() => setSelectedDate(idx)}
                  className={cn(
                    'flex flex-col items-center px-3 py-2 rounded-xl border min-w-[56px] flex-shrink-0 transition-colors',
                    isSelected
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300',
                  )}
                >
                  <span className="text-[10px] font-medium">{info.weekday}</span>
                  <span className="text-lg font-bold">{info.day}</span>
                  <span className="text-[10px]">{info.month}</span>
                </button>
              );
            })}
          </div>
        </motion.section>

        {/* Time Picker */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100"
        >
          <h3 className="font-bold text-gray-900 mb-3">Horário</h3>
          <div className="grid grid-cols-4 gap-2">
            {TIME_SLOTS.map((slot) => (
              <button
                key={slot}
                onClick={() => setSelectedTime(slot)}
                className={cn(
                  'py-2 rounded-xl text-sm font-medium border transition-colors',
                  selectedTime === slot
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300',
                )}
              >
                {slot}
              </button>
            ))}
          </div>
        </motion.section>

        {/* Address */}
        {serviceType === 'presencial' && (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100"
        >
          <h3 className="font-bold text-gray-900 mb-3">Endereço</h3>
          <div className="space-y-3">
            {userAddresses.map((addr) => (
              <label
                key={addr.id}
                className={cn(
                  'flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors',
                  selectedAddress === addr.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 bg-white',
                )}
              >
                <input
                  type="radio"
                  name="address"
                  value={addr.id}
                  checked={selectedAddress === addr.id}
                  onChange={() => setSelectedAddress(addr.id)}
                  className="mt-1 accent-blue-600"
                />
                <div>
                  <p className="text-sm font-semibold text-gray-900">{addr.label}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{formatAddress(addr)}</p>
                  <p className="text-xs text-gray-400">CEP {addr.zipCode}</p>
                </div>
              </label>
            ))}
          </div>
        </motion.section>
        )}

        {/* Payment Method */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100"
        >
          <h3 className="font-bold text-gray-900 mb-3">Forma de Pagamento</h3>
          <div className="space-y-2">
            {PAYMENT_METHODS.map((method) => {
              const Icon = method.icon;
              return (
                <label
                  key={method.id}
                  className={cn(
                    'flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors',
                    paymentMethod === method.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 bg-white',
                  )}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={method.id}
                    checked={paymentMethod === method.id}
                    onChange={() => setPaymentMethod(method.id)}
                    className="accent-blue-600"
                  />
                  <Icon className="w-5 h-5 text-gray-600" />
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{method.label}</p>
                    <p className="text-xs text-gray-400">{method.description}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </motion.section>

        {/* Tip */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.32 }}
          className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100"
        >
          <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Gift className="w-5 h-5 text-blue-600" />
            Gorjeta para o profissional
          </h3>
          <div className="flex gap-2">
            {TIP_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => setTipAmount(option.value)}
                className={cn(
                  'flex-1 py-2 rounded-xl text-sm font-medium border transition-colors',
                  tipAmount === option.value
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300',
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </motion.section>

        {/* Coupon */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100"
        >
          <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Tag className="w-5 h-5 text-blue-600" />
            Cupom de Desconto
          </h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="Digite o código"
              className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm uppercase focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <button
              onClick={handleApplyCoupon}
              className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
              Aplicar
            </button>
          </div>
          {couponError && <p className="text-xs text-red-500 mt-1.5">{couponError}</p>}
          {appliedCoupon && (
            <p className="text-xs text-blue-600 mt-1.5 font-medium">
              {appliedCoupon.description} — desconto de{' '}
              {appliedCoupon.discountType === 'percent'
                ? `${appliedCoupon.discount}%`
                : `R$${appliedCoupon.discount.toFixed(2)}`}
            </p>
          )}
        </motion.section>

        {/* Price Breakdown */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100"
        >
          <h3 className="font-bold text-gray-900 mb-3">Resumo</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>R$ {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Taxa de serviço (10%)</span>
              <span>R$ {fee.toFixed(2)}</span>
            </div>
            {addonsTotal > 0 && (
              <div className="flex justify-between text-gray-600">
                <span>Itens adicionais</span>
                <span>R$ {addonsTotal.toFixed(2)}</span>
              </div>
            )}
            {tipAmount > 0 && (
              <div className="flex justify-between text-gray-600">
                <span>Gorjeta</span>
                <span>R$ {tipAmount.toFixed(2)}</span>
              </div>
            )}
            {appliedCoupon && (
              <div className="flex justify-between text-blue-600">
                <span>Desconto ({appliedCoupon.code})</span>
                <span>- R$ {couponDiscount.toFixed(2)}</span>
              </div>
            )}
            <div className="pt-2 mt-2 border-t border-gray-100 flex justify-between font-bold text-lg text-gray-900">
              <span>Total</span>
              <span>R$ {total.toFixed(2)}</span>
            </div>
          </div>

          <div className="mt-4 bg-blue-50 p-3 rounded-xl flex items-start border border-blue-100">
            <ShieldCheck className="w-5 h-5 text-blue-600 mr-2 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-blue-800 leading-relaxed">
              <strong>Pagamento Escrow:</strong> O valor será cobrado agora, mas só será repassado ao
              profissional após você confirmar a conclusão do serviço.
            </p>
          </div>

          {!canProcessPayment && (
            <div className="mt-3 rounded-xl border border-red-100 bg-red-50 p-3 text-xs leading-relaxed text-red-700">
              Gateway de pagamento não configurado. Defina VITE_PAYMENT_GATEWAY_ENABLED=true depois de integrar o provedor real.
            </div>
          )}
        </motion.section>

        {/* Terms */}
        <label className="flex items-start gap-3 px-1 cursor-pointer">
          <button
            onClick={() => setAgreedTerms((v) => !v)}
            className={cn(
              'w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors',
              agreedTerms
                ? 'bg-blue-600 border-blue-600 text-white'
                : 'border-gray-300 bg-white',
            )}
          >
            {agreedTerms && <CheckSquare className="w-4 h-4" />}
          </button>
          <span className="text-xs text-gray-600 leading-relaxed">
            Concordo com os termos de uso e política de custódia do MeChama.
          </span>
        </label>
      </div>

      {/* Fixed Bottom Bar */}
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', damping: 20, stiffness: 100 }}
        className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-gray-200 p-4 pb-safe z-50"
      >
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm text-gray-500">Total a pagar</span>
          <span className="text-xl font-bold text-gray-900">R$ {total.toFixed(2)}</span>
        </div>
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={handleConfirm}
          disabled={!isFormValid || isSubmitting || !canProcessPayment}
          className={cn(
            'w-full font-bold py-3.5 rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2',
            isFormValid && !isSubmitting && canProcessPayment
              ? 'bg-blue-600 hover:bg-blue-700 text-white'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed',
          )}
        >
          <ShieldCheck className="w-5 h-5" />
          {isSubmitting ? 'Confirmando...' : canProcessPayment ? 'Confirmar e Pagar' : 'Pagamento não configurado'}
        </motion.button>
      </motion.div>
    </div>
  );
}
