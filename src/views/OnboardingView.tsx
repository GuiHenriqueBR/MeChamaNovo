import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ViewState } from '../App';
import {
  ArrowLeft, ArrowRight, CheckCircle, Briefcase,
  Wind, Paintbrush, Zap, Droplets, Sparkles, Wrench, Leaf, Hammer,
  User, Phone, Mail, MapPin, Check,
} from 'lucide-react';
import { useToast } from '../components/Toast';
import { Logo } from '../components/Logo';
import { cn } from '../lib/utils';
import { useCategories } from '../hooks/useData';

interface OnboardingViewProps {
  onComplete: () => void;
  onNavigate: (view: ViewState) => void;
}

const ICON_MAP: Record<string, React.ReactNode> = {
  Wind: <Wind className="w-7 h-7" />,
  Paintbrush: <Paintbrush className="w-7 h-7" />,
  Zap: <Zap className="w-7 h-7" />,
  Droplets: <Droplets className="w-7 h-7" />,
  Sparkles: <Sparkles className="w-7 h-7" />,
  Wrench: <Wrench className="w-7 h-7" />,
  Leaf: <Leaf className="w-7 h-7" />,
  Hammer: <Hammer className="w-7 h-7" />,
};

const BRAZILIAN_STATES = [
  'AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG',
  'PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO',
];

const EXPERIENCE_OPTIONS = ['Menos de 1 ano', '1-3 anos', '3-5 anos', '5-10 anos', '10+ anos'];

function maskPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function maskCEP(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

function extractDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function OnboardingView({ onComplete, onNavigate }: OnboardingViewProps) {
  const { categories } = useCategories();
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isComplete, setIsComplete] = useState(false);
  const { showToast } = useToast();

  // Step 1
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [isPro, setIsPro] = useState(false);

  // Step 2
  const [cep, setCep] = useState('');
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [complement, setComplement] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');

  // Step 3
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  // Step 4 (PRO)
  const [bio, setBio] = useState('');
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [experience, setExperience] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});

  const totalSteps = isPro ? 4 : 3;

  useEffect(() => {
    if (!isComplete) return;
    const timer = setTimeout(() => {
      onComplete();
      onNavigate({ name: 'home' });
    }, 2000);
    return () => clearTimeout(timer);
  }, [isComplete, onComplete, onNavigate]);

  const validateStep = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (currentStep === 0) {
      if (!name.trim()) newErrors.name = 'Nome é obrigatório';
      if (extractDigits(phone).length !== 11) newErrors.phone = 'Telefone deve ter 11 dígitos';
      if (!email.trim() || !email.includes('@')) newErrors.email = 'Email inválido';
    } else if (currentStep === 1) {
      if (extractDigits(cep).length !== 8) newErrors.cep = 'CEP deve ter 8 dígitos';
      if (!street.trim()) newErrors.street = 'Rua é obrigatória';
      if (!number.trim()) newErrors.number = 'Número é obrigatório';
      if (!neighborhood.trim()) newErrors.neighborhood = 'Bairro é obrigatório';
      if (!city.trim()) newErrors.city = 'Cidade é obrigatória';
      if (!state) newErrors.state = 'Estado é obrigatório';
    } else if (currentStep === 2) {
      if (selectedCategories.length === 0) newErrors.categories = 'Selecione pelo menos uma categoria';
    } else if (currentStep === 3 && isPro) {
      if (!bio.trim()) newErrors.bio = 'Bio é obrigatória';
      if (specialties.length === 0) newErrors.specialties = 'Selecione pelo menos uma especialidade';
      if (!experience) newErrors.experience = 'Experiência é obrigatória';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (!validateStep()) {
      showToast('Preencha os campos obrigatórios', 'error');
      return;
    }

    if (currentStep < totalSteps - 1) {
      setDirection(1);
      setCurrentStep((prev) => prev + 1);
    } else {
      setIsComplete(true);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setDirection(-1);
      setCurrentStep((prev) => prev - 1);
    } else {
      onNavigate({ name: 'login' });
    }
  };

  const toggleCategory = (id: string) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
    setErrors((prev) => ({ ...prev, categories: '' }));
  };

  const toggleSpecialty = (id: string) => {
    setSpecialties((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
    setErrors((prev) => ({ ...prev, specialties: '' }));
  };

  if (isComplete) {
    return (
      <div className="flex flex-col h-full bg-white items-center justify-center px-6">
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 12 }}
          className="flex flex-col items-center text-center"
        >
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6">
            <CheckCircle className="w-14 h-14 text-green-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Conta criada com sucesso!</h1>
          <p className="text-gray-500">Vamos começar!</p>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ duration: 2, ease: 'linear' }}
            className="h-1 bg-green-500 rounded-full mt-8 max-w-[200px]"
          />
        </motion.div>
      </div>
    );
  }

  const inputClass = (field: string) =>
    cn(
      'w-full bg-gray-50 border rounded-xl py-3 px-4 focus:outline-none focus:ring-2 transition-all text-sm',
      errors[field] ? 'border-red-400 focus:ring-red-200' : 'border-gray-200 focus:ring-blue-200 focus:border-blue-500'
    );

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="px-6 pt-12 pb-4">
        <div className="flex items-center justify-between mb-6">
          <button onClick={handleBack} className="p-2 -ml-2 rounded-full hover:bg-gray-100">
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </button>
          <Logo size="sm" />
          <span className="text-sm font-medium text-gray-500">
            Passo {currentStep + 1} de {totalSteps}
          </span>
        </div>

        {/* Step Indicator */}
        <div className="flex gap-2">
          {Array.from({ length: totalSteps }).map((_, idx) => (
            <div
              key={idx}
              className={cn(
                'h-1.5 flex-1 rounded-full transition-all duration-300',
                idx <= currentStep ? 'bg-blue-500' : 'bg-gray-200'
              )}
            />
          ))}
        </div>
      </div>

      {/* Step Content */}
      <div className="flex-1 overflow-y-auto px-6 pb-4">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentStep}
            custom={direction}
            initial={{ x: direction * 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -direction * 300, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
          >
            {currentStep === 0 && (
              <div className="space-y-4 pt-4">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Sobre você</h2>
                  <p className="text-gray-500 text-sm mt-1">Conte-nos um pouco sobre você</p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Nome completo *</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Seu nome"
                      value={name}
                      onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: '' })); }}
                      className={cn(inputClass('name'), 'pl-10')}
                    />
                  </div>
                  {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Telefone *</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="tel"
                      placeholder="(11) 99999-9999"
                      value={phone}
                      onChange={(e) => { setPhone(maskPhone(e.target.value)); setErrors((p) => ({ ...p, phone: '' })); }}
                      className={cn(inputClass('phone'), 'pl-10')}
                    />
                  </div>
                  {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Email *</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      placeholder="seu@email.com"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: '' })); }}
                      className={cn(inputClass('email'), 'pl-10')}
                    />
                  </div>
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                </div>

                <div className="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-xl mt-4">
                  <div className="flex items-center gap-3">
                    <Briefcase className="w-5 h-5 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">Sou Profissional</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsPro(!isPro)}
                    className={cn('relative w-11 h-6 rounded-full transition-colors', isPro ? 'bg-blue-500' : 'bg-gray-300')}
                  >
                    <span className={cn('absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform', isPro && 'translate-x-5')} />
                  </button>
                </div>
              </div>
            )}

            {currentStep === 1 && (
              <div className="space-y-4 pt-4">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Seu endereço</h2>
                  <p className="text-gray-500 text-sm mt-1">Onde podemos encontrar você?</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-1">
                    <label className="text-sm font-medium text-gray-700 mb-1 block">CEP *</label>
                    <input
                      type="text"
                      placeholder="00000-000"
                      value={cep}
                      onChange={(e) => { setCep(maskCEP(e.target.value)); setErrors((p) => ({ ...p, cep: '' })); }}
                      className={inputClass('cep')}
                    />
                    {errors.cep && <p className="text-red-500 text-xs mt-1">{errors.cep}</p>}
                  </div>
                  <div className="col-span-1">
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Número *</label>
                    <input
                      type="text"
                      placeholder="123"
                      value={number}
                      onChange={(e) => { setNumber(e.target.value); setErrors((p) => ({ ...p, number: '' })); }}
                      className={inputClass('number')}
                    />
                    {errors.number && <p className="text-red-500 text-xs mt-1">{errors.number}</p>}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Rua *</label>
                  <input
                    type="text"
                    placeholder="Rua, Avenida..."
                    value={street}
                    onChange={(e) => { setStreet(e.target.value); setErrors((p) => ({ ...p, street: '' })); }}
                    className={inputClass('street')}
                  />
                  {errors.street && <p className="text-red-500 text-xs mt-1">{errors.street}</p>}
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Complemento</label>
                  <input
                    type="text"
                    placeholder="Apto, Bloco..."
                    value={complement}
                    onChange={(e) => setComplement(e.target.value)}
                    className={inputClass('_none')}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Bairro *</label>
                  <input
                    type="text"
                    placeholder="Seu bairro"
                    value={neighborhood}
                    onChange={(e) => { setNeighborhood(e.target.value); setErrors((p) => ({ ...p, neighborhood: '' })); }}
                    className={inputClass('neighborhood')}
                  />
                  {errors.neighborhood && <p className="text-red-500 text-xs mt-1">{errors.neighborhood}</p>}
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Cidade *</label>
                    <input
                      type="text"
                      placeholder="Sua cidade"
                      value={city}
                      onChange={(e) => { setCity(e.target.value); setErrors((p) => ({ ...p, city: '' })); }}
                      className={inputClass('city')}
                    />
                    {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Estado *</label>
                    <select
                      value={state}
                      onChange={(e) => { setState(e.target.value); setErrors((p) => ({ ...p, state: '' })); }}
                      className={cn(inputClass('state'), 'appearance-none')}
                    >
                      <option value="">UF</option>
                      {BRAZILIAN_STATES.map((uf) => (
                        <option key={uf} value={uf}>{uf}</option>
                      ))}
                    </select>
                    {errors.state && <p className="text-red-500 text-xs mt-1">{errors.state}</p>}
                  </div>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="pt-4">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Seus interesses</h2>
                  <p className="text-gray-500 text-sm mt-1">Selecione as categorias que te interessam</p>
                </div>
                {errors.categories && <p className="text-red-500 text-xs mb-3">{errors.categories}</p>}

                <div className="grid grid-cols-2 gap-3">
                  {categories.map((cat) => {
                    const isSelected = selectedCategories.includes(cat.id);
                    return (
                      <motion.button
                        key={cat.id}
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => toggleCategory(cat.id)}
                        className={cn(
                          'relative flex flex-col items-center p-4 rounded-2xl border-2 transition-all text-center',
                          isSelected
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 bg-white hover:border-gray-300'
                        )}
                      >
                        {isSelected && (
                          <div className="absolute top-2 right-2 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                            <Check className="w-3 h-3 text-white" />
                          </div>
                        )}
                        <div className={cn('mb-2', isSelected ? 'text-blue-600' : 'text-gray-500')}>
                          {ICON_MAP[cat.icon] ?? <MapPin className="w-7 h-7" />}
                        </div>
                        <span className={cn('text-sm font-semibold', isSelected ? 'text-blue-700' : 'text-gray-700')}>
                          {cat.name}
                        </span>
                        <span className="text-xs text-gray-400 mt-0.5">{cat.description}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}

            {currentStep === 3 && isPro && (
              <div className="space-y-4 pt-4">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Perfil Profissional</h2>
                  <p className="text-gray-500 text-sm mt-1">Conte mais sobre sua atuação</p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Bio *</label>
                  <textarea
                    placeholder="Descreva sua experiência e diferenciais..."
                    value={bio}
                    onChange={(e) => { setBio(e.target.value); setErrors((p) => ({ ...p, bio: '' })); }}
                    rows={4}
                    className={cn(inputClass('bio'), 'resize-none')}
                  />
                  {errors.bio && <p className="text-red-500 text-xs mt-1">{errors.bio}</p>}
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Especialidades *</label>
                  {errors.specialties && <p className="text-red-500 text-xs mb-2">{errors.specialties}</p>}
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => {
                      const isSelected = specialties.includes(cat.id);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => toggleSpecialty(cat.id)}
                          className={cn(
                            'px-3 py-1.5 rounded-full text-sm font-medium border transition-colors',
                            isSelected
                              ? 'bg-blue-500 text-white border-blue-500'
                              : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                          )}
                        >
                          {cat.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Experiência *</label>
                  <select
                    value={experience}
                    onChange={(e) => { setExperience(e.target.value); setErrors((p) => ({ ...p, experience: '' })); }}
                    className={cn(inputClass('experience'), 'appearance-none')}
                  >
                    <option value="">Selecione...</option>
                    {EXPERIENCE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                  {errors.experience && <p className="text-red-500 text-xs mt-1">{errors.experience}</p>}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Navigation */}
      <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
        <button
          onClick={handleBack}
          className="flex-1 py-3.5 rounded-xl border border-gray-200 text-gray-700 font-semibold text-sm hover:bg-gray-50 transition-colors flex items-center justify-center"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Voltar
        </button>
        <button
          onClick={handleNext}
          className="flex-[2] py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 text-white font-semibold text-sm shadow-md hover:from-blue-700 hover:to-blue-600 transition-all flex items-center justify-center"
        >
          {currentStep === totalSteps - 1 ? 'Concluir' : 'Próximo'}
          <ArrowRight className="w-4 h-4 ml-1" />
        </button>
      </div>
    </div>
  );
}
