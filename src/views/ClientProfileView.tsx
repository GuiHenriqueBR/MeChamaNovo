import { useEffect, useState } from 'react';
import {
  Settings, MapPin, CreditCard, Tag, Bell, Star, ChevronDown,
  Plus, Trash2, Pencil, Copy, Package, LogOut, X, Check,
  User, Mail, Phone, Calendar, Award, ShoppingBag,
  ToggleLeft, ToggleRight, Heart, Gift, HelpCircle, FileText,
  Briefcase,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { useToast } from '../components/Toast';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications, useAddresses, useCoupons, useAddressMutations, useUserSettings } from '../hooks/useData';
import { isDemoModeEnabled, isPaymentGatewayConfigured } from '../lib/supabase';
import { cn } from '../lib/utils';
import type { ReactNode } from 'react';
import type { ViewState } from '../App';
import type { Address } from '../data/mock';

interface ClientProfileViewProps {
  onNavigate: (view: ViewState) => void;
  onLogout?: () => void;
  onSwitchRole?: () => void;
  isSwitchingRole?: boolean;
}

type AccordionSection = 'addresses' | 'payments' | 'coupons' | 'notifications' | 'preferences';

function maskCEP(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function getNotificationIcon(type: string): ReactNode {
  switch (type) {
    case 'order': return <Package className="w-5 h-5 text-blue-500" />;
    case 'payment': return <CreditCard className="w-5 h-5 text-green-500" />;
    case 'review': return <Star className="w-5 h-5 text-yellow-500" />;
    case 'promotion': return <Tag className="w-5 h-5 text-orange-500" />;
    case 'system': return <Bell className="w-5 h-5 text-gray-500" />;
    default: return <Bell className="w-5 h-5 text-gray-500" />;
  }
}

const BRAZILIAN_STATES = [
  'AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG',
  'PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO',
];

interface AddressFormData {
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
}

interface PaymentMethodData {
  id: string;
  type: 'card' | 'pix';
  label: string;
  detail: string;
  isDefault: boolean;
}

interface PaymentFormData {
  type: 'card' | 'pix';
  label: string;
  detail: string;
}

const emptyAddressForm: AddressFormData = {
  cep: '', street: '', number: '', complement: '', neighborhood: '', city: '', state: '',
};

const defaultPaymentMethods: PaymentMethodData[] = [
  { id: 'pay_card_1', type: 'card', label: 'Cartão demo ****1234', detail: 'Válido apenas no demo', isDefault: true },
  { id: 'pay_pix_1', type: 'pix', label: 'Chave Pix demo', detail: 'demo@mechama.com', isDefault: false },
];

const emptyPaymentForm: PaymentFormData = {
  type: 'card',
  label: '',
  detail: '',
};

export function ClientProfileView({ onNavigate, onLogout, onSwitchRole, isSwitchingRole = false }: ClientProfileViewProps) {
  const { profile } = useAuth();
  const { notifications, markAsRead } = useNotifications();
  const { addresses: loadedAddresses } = useAddresses();
  const { saveAddress, deleteAddress } = useAddressMutations();
  const { coupons: allCoupons } = useCoupons();
  const { settings: userSettings, updateUserSettings } = useUserSettings();
  const [expandedSection, setExpandedSection] = useState<AccordionSection | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const isDemoMode = isDemoModeEnabled();
  const canManagePaymentMethods = isDemoMode || isPaymentGatewayConfigured();
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodData[]>(isDemoMode ? defaultPaymentMethods : []);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentForm, setPaymentForm] = useState<PaymentFormData>(emptyPaymentForm);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addressForm, setAddressForm] = useState<AddressFormData>(emptyAddressForm);
  const [readNotifications, setReadNotifications] = useState<Set<string>>(
    new Set(notifications.filter((n) => n.read).map((n) => n.id))
  );
  const { showToast } = useToast();

  // Sync addresses from hook into local state
  useEffect(() => {
    if (loadedAddresses.length > 0) {
      setAddresses(loadedAddresses);
    }
  }, [loadedAddresses]);

  const toggleSection = (section: AccordionSection) => {
    setExpandedSection((prev) => (prev === section ? null : section));
  };

  const handleCopyCode = async (code: string) => {
    if (!navigator.clipboard) {
      showToast('Copiar não está disponível neste navegador', 'error');
      return;
    }

    try {
      await navigator.clipboard.writeText(code);
      showToast('Código copiado!', 'success');
    } catch (error) {
      console.error('Failed to copy referral code:', error);
      showToast('Não foi possível copiar', 'error');
    }
  };

  const handleMarkAsRead = (id: string) => {
    setReadNotifications((prev) => new Set(prev).add(id));
    void markAsRead(id);
  };

  const handleSaveAddress = async () => {
    const { cep, street, number, neighborhood, city, state } = addressForm;
    if (!cep || !street || !number || !neighborhood || !city || !state) {
      showToast('Preencha todos os campos obrigatórios', 'error');
      return;
    }

    const fallbackAddress: Address = {
      id: editingAddressId ?? `addr_${Date.now()}`,
      label: 'Novo',
      zipCode: cep,
      street,
      number,
      complement: addressForm.complement || undefined,
      neighborhood,
      city,
      state,
    };

    const { address, error } = await saveAddress({
      id: editingAddressId ?? undefined,
      label: fallbackAddress.label,
      zipCode: cep,
      street,
      number,
      complement: addressForm.complement,
      neighborhood,
      city,
      state,
    });

    if (error) {
      showToast(error, 'error');
      return;
    }

    const savedAddress = address ?? fallbackAddress;
    if (editingAddressId) {
      setAddresses((prev) => prev.map((item) => item.id === editingAddressId ? savedAddress : item));
      showToast(isDemoMode ? 'Endereço atualizado em modo demo.' : 'Endereço atualizado.', 'success');
    } else {
      setAddresses((prev) => [savedAddress, ...prev]);
      showToast(isDemoMode ? 'Endereço adicionado em modo demo.' : 'Endereço adicionado.', 'success');
    }

    setEditingAddressId(null);
    setAddressForm(emptyAddressForm);
    setShowAddressForm(false);
  };

  const handleEditAddress = (address: Address) => {
    setEditingAddressId(address.id);
    setAddressForm({
      cep: address.zipCode,
      street: address.street,
      number: address.number,
      complement: address.complement ?? '',
      neighborhood: address.neighborhood,
      city: address.city,
      state: address.state,
    });
    setShowAddressForm(true);
  };

  const handleDeleteAddress = async (id: string) => {
    const { error } = await deleteAddress(id);
    if (error) {
      showToast(error, 'error');
      return;
    }

    setAddresses((prev) => prev.filter((address) => address.id !== id));
    showToast(isDemoMode ? 'Endereço removido em modo demo.' : 'Endereço removido.', 'info');
  };

  const handleSavePaymentMethod = () => {
    if (!canManagePaymentMethods) {
      showToast('Métodos de pagamento precisam ser tokenizados por um gateway real.', 'error');
      return;
    }

    if (!paymentForm.label.trim() || !paymentForm.detail.trim()) {
      showToast('Preencha os dados do método de pagamento', 'error');
      return;
    }

    const newMethod: PaymentMethodData = {
      id: `pay_${Date.now()}`,
      type: paymentForm.type,
      label: paymentForm.label.trim(),
      detail: paymentForm.detail.trim(),
      isDefault: paymentMethods.length === 0,
    };

    setPaymentMethods(prev => [...prev, newMethod]);
    setPaymentForm(emptyPaymentForm);
    setShowPaymentForm(false);
    showToast(isDemoMode ? 'Método de pagamento adicionado em modo demo.' : 'Método de pagamento tokenizado.', 'success');
  };

  const handleDeletePaymentMethod = (id: string) => {
    setPaymentMethods(prev => prev.filter(method => method.id !== id));
    showToast('Método de pagamento removido', 'info');
  };

  const handleLogout = () => {
    showToast('Você saiu da conta', 'info');
    onLogout?.();
  };

  const handlePreferenceChange = async (
    section: 'notifications' | 'preferences',
    value: Record<string, boolean>,
  ) => {
    const { error } = section === 'notifications'
      ? await updateUserSettings('notifications', value)
      : await updateUserSettings('preferences', value);

    if (error) {
      showToast(error, 'error');
      return;
    }

    showToast(isDemoMode ? 'Preferência salva em modo demo.' : 'Preferência salva.', 'success');
  };

  const renderToggle = (value: boolean, onToggle: () => void) => (
    <button type="button" onClick={onToggle}>
      {value
        ? <ToggleRight className="w-8 h-8 text-green-500" />
        : <ToggleLeft className="w-8 h-8 text-gray-300" />}
    </button>
  );

  const renderSectionHeader = (
    section: AccordionSection,
    icon: ReactNode,
    label: string,
    badge?: number,
  ) => (
    <button
      onClick={() => toggleSection(section)}
      className="w-full flex items-center justify-between p-4"
    >
      <div className="flex items-center gap-3">
        {icon}
        <span className="font-semibold text-gray-900 text-sm">{label}</span>
        {badge !== undefined && badge > 0 && (
          <span className="bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
            {badge}
          </span>
        )}
      </div>
      <ChevronDown
        className={cn('w-5 h-5 text-gray-400 transition-transform duration-200', expandedSection === section && 'rotate-180')}
      />
    </button>
  );

  const addressFormFields = (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      className="overflow-hidden"
    >
      <div className="p-4 pt-0 space-y-3 border-t border-gray-100">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">CEP *</label>
            <input
              type="text"
              placeholder="00000-000"
              value={addressForm.cep}
              onChange={(e) => setAddressForm((p) => ({ ...p, cep: maskCEP(e.target.value) }))}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Número *</label>
            <input
              type="text"
              placeholder="123"
              value={addressForm.number}
              onChange={(e) => setAddressForm((p) => ({ ...p, number: e.target.value }))}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
            />
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-gray-500 mb-1 block">Rua *</label>
          <input
            type="text"
            placeholder="Rua, Avenida..."
            value={addressForm.street}
            onChange={(e) => setAddressForm((p) => ({ ...p, street: e.target.value }))}
            className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-gray-500 mb-1 block">Complemento</label>
          <input
            type="text"
            placeholder="Apto, Bloco..."
            value={addressForm.complement}
            onChange={(e) => setAddressForm((p) => ({ ...p, complement: e.target.value }))}
            className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-gray-500 mb-1 block">Bairro *</label>
          <input
            type="text"
            placeholder="Seu bairro"
            value={addressForm.neighborhood}
            onChange={(e) => setAddressForm((p) => ({ ...p, neighborhood: e.target.value }))}
            className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
          />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <label className="text-xs font-medium text-gray-500 mb-1 block">Cidade *</label>
            <input
              type="text"
              placeholder="Sua cidade"
              value={addressForm.city}
              onChange={(e) => setAddressForm((p) => ({ ...p, city: e.target.value }))}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">UF *</label>
            <select
              value={addressForm.state}
              onChange={(e) => setAddressForm((p) => ({ ...p, state: e.target.value }))}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500 appearance-none"
            >
              <option value="">UF</option>
              {BRAZILIAN_STATES.map((uf) => (
                <option key={uf} value={uf}>{uf}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex gap-2 pt-1">
          <button
            onClick={() => void handleSaveAddress()}
            className="flex-1 bg-blue-600 text-white py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-1 hover:bg-blue-700 transition-colors"
          >
            <Check className="w-4 h-4" /> Salvar
          </button>
          <button
            onClick={() => { setShowAddressForm(false); setEditingAddressId(null); setAddressForm(emptyAddressForm); }}
            className="flex-1 border border-gray-200 text-gray-700 py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-1 hover:bg-gray-50 transition-colors"
          >
            <X className="w-4 h-4" /> Cancelar
          </button>
        </div>
      </div>
    </motion.div>
  );

  const unreadCount = notifications.filter((n) => !readNotifications.has(n.id)).length;
  const displayName = profile?.full_name ?? 'Cliente';
  const initials = displayName.split(' ').filter(Boolean).slice(0, 2).map(part => part.charAt(0).toUpperCase()).join('') || 'MC';
  const memberSince = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })
    : 'cadastro recente';

  return (
    <div className="flex flex-col h-full bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-700 pt-12 pb-6 px-4 shadow-md rounded-b-3xl text-white">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-lg font-bold">Meu Perfil</h1>
          <button className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
            <Settings className="w-5 h-5" />
          </button>
        </div>
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-2xl font-bold border-2 border-white/30">
            {initials}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold">{displayName}</h2>
            <div className="flex items-center gap-2 text-blue-100 text-xs mt-1">
              <Mail className="w-3 h-3" />
              <span>{profile?.email ?? 'E-mail não informado'}</span>
            </div>
            <div className="flex items-center gap-2 text-blue-100 text-xs mt-0.5">
              <Phone className="w-3 h-3" />
              <span>{profile?.phone ?? 'Telefone não informado'}</span>
            </div>
            <div className="flex items-center gap-2 text-blue-100 text-xs mt-0.5">
              <Calendar className="w-3 h-3" />
              <span>Membro desde {memberSince}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-4 -mt-4 bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex justify-around"
      >
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-blue-600 mb-1">
            <ShoppingBag className="w-4 h-4" />
          </div>
          <p className="text-lg font-bold text-gray-900">12</p>
          <p className="text-xs text-gray-500">Serviços</p>
        </div>
        <div className="w-px bg-gray-200" />
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-yellow-500 mb-1">
            <Star className="w-4 h-4" />
          </div>
          <p className="text-lg font-bold text-gray-900">4.8</p>
          <p className="text-xs text-gray-500">Avaliação</p>
        </div>
        <div className="w-px bg-gray-200" />
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-blue-500 mb-1">
            <Award className="w-4 h-4" />
          </div>
          <p className="text-lg font-bold text-gray-900">2 anos</p>
          <p className="text-xs text-gray-500">Membro</p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.04 }}
        className="mx-4 mt-3 bg-white rounded-2xl shadow-sm border border-gray-100 p-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Briefcase className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-gray-900">Perfil profissional</p>
            <p className="text-xs text-gray-500">Alterne para gerenciar agenda, serviços e recebimentos.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onSwitchRole}
          disabled={!onSwitchRole || isSwitchingRole}
          className="mt-3 w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {isSwitchingRole ? 'Trocando...' : 'Usar perfil profissional'}
        </button>
      </motion.div>

      {/* Quick Navigation Links */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="mx-4 mt-3 grid grid-cols-3 gap-2"
      >
        {[
          { icon: Heart, label: 'Favoritos', view: { name: 'favorites' } as ViewState, color: 'text-red-500 bg-red-50' },
          { icon: Bell, label: 'Notificações', view: { name: 'notifications' } as ViewState, color: 'text-blue-500 bg-blue-50' },
          { icon: Settings, label: 'Configurações', view: { name: 'settings' } as ViewState, color: 'text-gray-600 bg-gray-100' },
          { icon: HelpCircle, label: 'Ajuda', view: { name: 'help' } as ViewState, color: 'text-orange-500 bg-orange-50' },
          { icon: Gift, label: 'Indicações', view: { name: 'referral' } as ViewState, color: 'text-purple-500 bg-purple-50' },
          { icon: FileText, label: 'Pedido Custom', view: { name: 'custom_request' } as ViewState, color: 'text-blue-600 bg-blue-50' },
        ].map((item) => (
          <button
            key={item.label}
            onClick={() => onNavigate(item.view)}
            className="flex flex-col items-center gap-2 py-3 bg-white rounded-2xl border border-gray-100 shadow-sm"
          >
            <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', item.color)}>
              <item.icon className="w-5 h-5" />
            </div>
            <span className="text-xs font-medium text-gray-700">{item.label}</span>
          </button>
        ))}
      </motion.div>

      {/* Accordion Sections */}
      <div className="p-4 space-y-3 overflow-y-auto flex-1">
        {/* Addresses */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
        >
          {renderSectionHeader('addresses', <MapPin className="w-5 h-5 text-blue-600" />, 'Endereços')}
          <AnimatePresence>
            {expandedSection === 'addresses' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-4 space-y-3 border-t border-gray-100 pt-3">
                  {addresses.map((addr) => (
                    <div key={addr.id} className="flex items-start justify-between bg-gray-50 p-3 rounded-xl">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-gray-900">{addr.label}</p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {addr.street}, {addr.number}
                          {addr.complement ? ` - ${addr.complement}` : ''}
                        </p>
                        <p className="text-xs text-gray-500">
                          {addr.neighborhood}, {addr.city} - {addr.state}
                        </p>
                        <p className="text-xs text-gray-400">{addr.zipCode}</p>
                      </div>
                      <div className="flex gap-1 ml-2">
                        <button
                          onClick={() => handleEditAddress(addr)}
                          className="p-1.5 rounded-lg hover:bg-gray-200 transition-colors"
                        >
                          <Pencil className="w-4 h-4 text-gray-500" />
                        </button>
                        <button
                          onClick={() => void handleDeleteAddress(addr.id)}
                          className="p-1.5 rounded-lg hover:bg-red-100 transition-colors"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <AnimatePresence>
                    {showAddressForm && addressFormFields}
                  </AnimatePresence>

                  {!showAddressForm && (
                    <button
                      onClick={() => { setShowAddressForm(true); setEditingAddressId(null); setAddressForm(emptyAddressForm); }}
                      className="w-full flex items-center justify-center gap-2 py-2.5 border-2 border-dashed border-gray-300 rounded-xl text-sm font-medium text-gray-500 hover:border-blue-400 hover:text-blue-600 transition-colors"
                    >
                      <Plus className="w-4 h-4" /> Adicionar endereço
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Payment Methods */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
        >
          {renderSectionHeader('payments', <CreditCard className="w-5 h-5 text-blue-600" />, 'Métodos de Pagamento')}
          <AnimatePresence>
            {expandedSection === 'payments' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-4 space-y-3 border-t border-gray-100 pt-3">
                  {paymentMethods.map(method => (
                    <div key={method.id} className="flex items-center justify-between bg-gray-50 p-3 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className={cn('w-10 h-7 rounded flex items-center justify-center', method.type === 'card' ? 'bg-blue-600' : 'bg-teal-500')}>
                          <span className="text-white text-[10px] font-bold">{method.type === 'card' ? 'CARD' : 'PIX'}</span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{method.label}</p>
                          <p className="text-xs text-gray-500">{method.detail}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {method.isDefault && (
                          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">Principal</span>
                        )}
                        {!method.isDefault && (
                          <button
                            onClick={() => handleDeletePaymentMethod(method.id)}
                            className="p-1.5 rounded-lg hover:bg-red-100 transition-colors"
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}

                  <AnimatePresence>
                    {showPaymentForm && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="space-y-3 bg-blue-50 border border-blue-100 rounded-xl p-3">
                          <div className="grid grid-cols-2 gap-2">
                            {(['card', 'pix'] as const).map(type => (
                              <button
                                key={type}
                                onClick={() => setPaymentForm(prev => ({ ...prev, type }))}
                                className={cn(
                                  'py-2 rounded-lg text-xs font-semibold border transition-colors',
                                  paymentForm.type === type
                                    ? 'bg-blue-600 text-white border-blue-600'
                                    : 'bg-white text-gray-600 border-gray-200',
                                )}
                              >
                                {type === 'card' ? 'Cartão' : 'Pix'}
                              </button>
                            ))}
                          </div>
                          <input
                            type="text"
                            value={paymentForm.label}
                            onChange={e => setPaymentForm(prev => ({ ...prev, label: e.target.value }))}
                            placeholder={paymentForm.type === 'card' ? 'Ex: Mastercard ****9876' : 'Ex: Chave Pix'}
                            className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
                          />
                          <input
                            type="text"
                            value={paymentForm.detail}
                            onChange={e => setPaymentForm(prev => ({ ...prev, detail: e.target.value }))}
                            placeholder={paymentForm.type === 'card' ? 'Ex: Válido até 10/29' : 'Ex: email@dominio.com'}
                            className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={handleSavePaymentMethod}
                              className="flex-1 bg-blue-600 text-white py-2 rounded-lg text-sm font-semibold"
                            >
                              Salvar
                            </button>
                            <button
                              onClick={() => { setShowPaymentForm(false); setPaymentForm(emptyPaymentForm); }}
                              className="flex-1 bg-white border border-gray-200 text-gray-700 py-2 rounded-lg text-sm font-semibold"
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {!showPaymentForm && (
                    <button
                      onClick={() => {
                        if (!canManagePaymentMethods) {
                          showToast('Métodos de pagamento precisam ser cadastrados por um gateway real.', 'error');
                          return;
                        }

                        setShowPaymentForm(true);
                      }}
                      className="w-full flex items-center justify-center gap-2 py-2.5 border-2 border-dashed border-gray-300 rounded-xl text-sm font-medium text-gray-500 hover:border-blue-400 hover:text-blue-600 transition-colors"
                    >
                      <Plus className="w-4 h-4" /> Adicionar método
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Coupons */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
        >
          {renderSectionHeader('coupons', <Tag className="w-5 h-5 text-orange-500" />, 'Cupons', allCoupons.filter((c) => c.status === 'active').length)}
          <AnimatePresence>
            {expandedSection === 'coupons' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-4 space-y-3 border-t border-gray-100 pt-3">
                  {allCoupons.map((coupon) => (
                    <div key={coupon.id} className="bg-gray-50 p-3 rounded-xl">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded text-sm">
                          {coupon.code}
                        </span>
                        <button
                          onClick={() => handleCopyCode(coupon.code)}
                          className="flex items-center gap-1 text-xs text-blue-600 font-medium hover:text-blue-700"
                        >
                          <Copy className="w-3 h-3" /> Copiar
                        </button>
                      </div>
                      <p className="text-sm font-semibold text-gray-900 mt-1">
                        {coupon.discountType === 'percent' ? `${coupon.discount}% OFF` : `R$ ${coupon.discount},00 OFF`}
                      </p>
                      <p className="text-xs text-gray-500">{coupon.description}</p>
                      <div className="flex items-center justify-between mt-2 text-xs text-gray-400">
                        <span>Válido até {formatDate(coupon.validUntil)}</span>
                        {coupon.minValue && <span>Mín. R$ {coupon.minValue}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Notifications */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
        >
          {renderSectionHeader('notifications', <Bell className="w-5 h-5 text-purple-500" />, 'Notificações', unreadCount)}
          <AnimatePresence>
            {expandedSection === 'notifications' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-4 space-y-2 border-t border-gray-100 pt-3">
                  {notifications.map((notif) => {
                    const isRead = readNotifications.has(notif.id);
                    return (
                      <button
                        key={notif.id}
                        onClick={() => handleMarkAsRead(notif.id)}
                        className={cn(
                          'w-full flex items-start gap-3 p-3 rounded-xl text-left transition-colors',
                          isRead ? 'bg-white' : 'bg-blue-50'
                        )}
                      >
                        <div className="mt-0.5">{getNotificationIcon(notif.type)}</div>
                        <div className="flex-1 min-w-0">
                          <p className={cn('text-sm', isRead ? 'text-gray-700' : 'font-bold text-gray-900')}>
                            {notif.title}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{notif.message}</p>
                          <p className="text-xs text-gray-400 mt-1">{formatDate(notif.date)}</p>
                        </div>
                        {!isRead && <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Preferences */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
        >
          {renderSectionHeader('preferences', <Settings className="w-5 h-5 text-gray-500" />, 'Preferências')}
          <AnimatePresence>
            {expandedSection === 'preferences' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-4 space-y-1 border-t border-gray-100 pt-3">
                  <div className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-3">
                      <Bell className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-700">Notificações push</span>
                    </div>
                            {renderToggle(userSettings.notifications.push, () => void handlePreferenceChange('notifications', { push: !userSettings.notifications.push }))}
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-3">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-700">Notificações por e-mail</span>
                    </div>
                    {renderToggle(userSettings.notifications.email, () => void handlePreferenceChange('notifications', { email: !userSettings.notifications.email }))}
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-3">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-700">Notificações por SMS</span>
                    </div>
                    {renderToggle(userSettings.notifications.sms, () => void handlePreferenceChange('notifications', { sms: !userSettings.notifications.sms }))}
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-3">
                      <User className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-700">Modo escuro</span>
                    </div>
                    {renderToggle(userSettings.preferences.darkTheme, () => void handlePreferenceChange('preferences', { darkTheme: !userSettings.preferences.darkTheme }))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Logout */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-4 text-red-600 font-semibold text-sm mt-2"
        >
          <LogOut className="w-5 h-5" /> Sair da conta
        </motion.button>
      </div>
    </div>
  );
}
