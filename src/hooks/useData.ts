import { useState, useEffect, useCallback, useRef } from 'react';
import { isDemoModeEnabled, isSupabaseConfigured, supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import {
  PROFESSIONALS, MOCK_ORDERS, MOCK_REVIEWS, CATEGORIES, MOCK_WALLET_TRANSACTIONS, MOCK_NOTIFICATIONS,
  USER_ADDRESSES, MOCK_COUPONS, MOCK_COURSES, MOCK_DISPUTES,
  type Professional, type Order, type Review, type Category, type ServiceItem, type WalletTransaction,
  type Notification as MockNotification, type Address, type Coupon, type Course,
} from '../data/mock';
import type { Json, Tables } from '../lib/database.types';

type OrderStatus = Tables<'orders'>['status'];
type PaymentMethod = Tables<'orders'>['payment_method'];
type CouponDiscountType = Coupon['discountType'];
type CourseLevel = Course['level'];

interface CourseModuleRow {
  id: string;
  title: string;
  duration: string | null;
  completed?: boolean | null;
}

type CourseWithModules = Tables<'courses'> & {
  course_modules?: CourseModuleRow[] | null;
  enrolled?: boolean | null;
  progress?: number | null;
  image?: string | null;
};

type ProfileSummary = Pick<Tables<'profiles'>, 'full_name' | 'avatar_url'>;
type ServiceSummary = Pick<Tables<'services'>, 'name' | 'category_id'>;

function getCouponDiscountType(discountType: string): CouponDiscountType {
  return discountType === 'fixed' ? 'fixed' : 'percent';
}

function getCourseLevel(level: string | null): CourseLevel {
  if (level === 'Intermediário' || level === 'Avançado') return level;
  return 'Básico';
}

type ReviewWithClient = Tables<'reviews'> & {
  client?: ProfileSummary | null;
};

type ProfessionalDbRow = Tables<'professional_profiles'> & {
  profile?: Tables<'profiles'> | null;
  category?: Tables<'categories'> | null;
  services?: Tables<'services'>[] | null;
  portfolio_items?: Tables<'portfolio_items'>[] | null;
  availability?: Tables<'professional_availability'>[] | null;
};

type FavoriteProfessionalDbRow = Tables<'favorite_professionals'> & {
  professional?: ProfessionalDbRow | null;
};

type OrderDbRow = Tables<'orders'> & {
  service?: ServiceSummary | null;
  professional?: ProfileSummary | null;
  client?: ProfileSummary | null;
  timeline?: Tables<'order_timeline'>[] | null;
};

type ReferralDbRow = Tables<'referrals'> & {
  referred?: ProfileSummary | null;
};

export interface ReferralProgramReferral {
  id: string;
  name: string;
  avatarUrl: string | null;
  date: string;
  status: Tables<'referrals'>['status'];
  earnings: number;
}

export interface ReferralProgramData {
  code: string;
  referrals: ReferralProgramReferral[];
}

export interface ProfessionalPromotion {
  id: string;
  title: string;
  discount: number;
  validUntil: string;
  usageCount: number;
  active: boolean;
  serviceId: string;
}

interface CreateProfessionalPromotionInput {
  serviceId: string;
  title: string;
  discount: number;
  validUntil: string;
}

const DEMO_PROFESSIONAL_PROMOTIONS: ProfessionalPromotion[] = [
  { id: 'promo1', title: 'Limpeza de Verão', discount: 20, validUntil: '2025-08-31', usageCount: 14, active: true, serviceId: 's2' },
  { id: 'promo2', title: 'Combo Instalação + Limpeza', discount: 15, validUntil: '2025-09-15', usageCount: 8, active: true, serviceId: 's1' },
  { id: 'promo3', title: 'Desconto Fidelidade', discount: 10, validUntil: '2025-07-20', usageCount: 23, active: false, serviceId: 's2' },
];

interface RecurringAvailabilityDay {
  enabled: boolean;
  start: string;
  end: string;
}

type RecurringAvailability = Record<string, RecurringAvailabilityDay>;

const PROFESSIONAL_DAY_NUMBERS: Record<string, number> = {
  dom: 0,
  seg: 1,
  ter: 2,
  qua: 3,
  qui: 4,
  sex: 5,
  sab: 6,
};

export interface UserSettingsValues {
  notifications: {
    push: boolean;
    email: boolean;
    sms: boolean;
    promotions: boolean;
    orders: boolean;
    messages: boolean;
  };
  privacy: {
    publicProfile: boolean;
    showLocation: boolean;
    allowDirectMessages: boolean;
  };
  preferences: {
    darkTheme: boolean;
    language: string;
    currency: string;
  };
}

type UserSettingsSection = keyof UserSettingsValues;

const DEFAULT_USER_SETTINGS: UserSettingsValues = {
  notifications: {
    push: true,
    email: true,
    sms: false,
    promotions: true,
    orders: true,
    messages: true,
  },
  privacy: {
    publicProfile: true,
    showLocation: false,
    allowDirectMessages: true,
  },
  preferences: {
    darkTheme: false,
    language: 'pt-BR',
    currency: 'BRL',
  },
};

interface CreateOrderInput {
  professionalId: string;
  serviceId: string;
  addressId?: string;
  problemDescription: string;
  scheduledDate: string;
  scheduledTime: string;
  paymentMethod: PaymentMethod;
  price: number;
  total: number;
  photos?: string[];
}

interface CreateServiceInput {
  categoryId: string;
  name: string;
  description: string;
  price: number;
  priceType: Tables<'services'>['price_type'];
  estimatedDuration: string;
  included: string[];
  excluded: string[];
}

interface CreateCustomRequestInput {
  categoryId: string;
  title: string;
  description: string;
  budget: number | null;
  photos: string[];
  addressId: string;
  preferredDate: string;
  preferredTime: string;
  urgency: Tables<'custom_requests'>['urgency'];
}

interface CreateSOSRequestInput {
  emergencyType: Tables<'sos_requests'>['emergency_type'];
  description: string;
  addressId: string;
  assignedProfessionalId: string;
}

interface CreateSupportTicketInput {
  subject: string;
  message: string;
}

interface SaveAddressInput {
  id?: string;
  label: string;
  zipCode: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
}

interface CreateDisputeInput {
  orderId: string;
  reason: string;
  description: string;
  expectedOutcome: NonNullable<Tables<'disputes'>['expected_outcome']>;
  evidence: string[];
}

const ONLINE_ADDRESS: Address = {
  id: 'online',
  label: 'Online',
  street: 'Atendimento remoto',
  number: '—',
  neighborhood: 'Virtual',
  city: 'Online',
  state: 'BR',
  zipCode: '00000-000',
};

const ORDER_STATUS_TIMELINE: Record<OrderStatus, { label: string; description: string }> = {
  awaiting_payment: { label: 'Aguardando pagamento', description: 'Pedido aguardando confirmação de pagamento' },
  confirmed: { label: 'Pagamento confirmado', description: 'Valor recebido e protegido em custódia' },
  scheduled: { label: 'Serviço agendado', description: 'Novo horário confirmado para o serviço' },
  in_progress: { label: 'Serviço iniciado', description: 'Profissional iniciou o atendimento' },
  completed: { label: 'Serviço concluído', description: 'Serviço marcado como concluído' },
  cancelled: { label: 'Pedido cancelado', description: 'Pedido cancelado pelo usuário' },
  disputed: { label: 'Disputa aberta', description: 'Pedido encaminhado para análise da equipe MeChama' },
};

function canUseDemoData(): boolean {
  return isDemoModeEnabled();
}

function cloneDefaultUserSettings(): UserSettingsValues {
  return {
    notifications: { ...DEFAULT_USER_SETTINGS.notifications },
    privacy: { ...DEFAULT_USER_SETTINGS.privacy },
    preferences: { ...DEFAULT_USER_SETTINGS.preferences },
  };
}

function toSettingsRecord(value: Json | null | undefined): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return value as Record<string, unknown>;
}

function readBooleanSetting(record: Record<string, unknown>, key: string, fallback: boolean): boolean {
  return typeof record[key] === 'boolean' ? record[key] : fallback;
}

function readStringSetting(record: Record<string, unknown>, key: string, fallback: string): string {
  return typeof record[key] === 'string' ? record[key] : fallback;
}

function normalizeUserSettings(row?: Tables<'user_settings'> | null): UserSettingsValues {
  if (!row) return cloneDefaultUserSettings();

  const notifications = toSettingsRecord(row.notifications);
  const privacy = toSettingsRecord(row.privacy);
  const preferences = toSettingsRecord(row.preferences);

  return {
    notifications: {
      push: readBooleanSetting(notifications, 'push', DEFAULT_USER_SETTINGS.notifications.push),
      email: readBooleanSetting(notifications, 'email', DEFAULT_USER_SETTINGS.notifications.email),
      sms: readBooleanSetting(notifications, 'sms', DEFAULT_USER_SETTINGS.notifications.sms),
      promotions: readBooleanSetting(notifications, 'promotions', DEFAULT_USER_SETTINGS.notifications.promotions),
      orders: readBooleanSetting(notifications, 'orders', DEFAULT_USER_SETTINGS.notifications.orders),
      messages: readBooleanSetting(notifications, 'messages', DEFAULT_USER_SETTINGS.notifications.messages),
    },
    privacy: {
      publicProfile: readBooleanSetting(privacy, 'publicProfile', DEFAULT_USER_SETTINGS.privacy.publicProfile),
      showLocation: readBooleanSetting(privacy, 'showLocation', DEFAULT_USER_SETTINGS.privacy.showLocation),
      allowDirectMessages: readBooleanSetting(privacy, 'allowDirectMessages', DEFAULT_USER_SETTINGS.privacy.allowDirectMessages),
    },
    preferences: {
      darkTheme: readBooleanSetting(preferences, 'darkTheme', DEFAULT_USER_SETTINGS.preferences.darkTheme),
      language: readStringSetting(preferences, 'language', DEFAULT_USER_SETTINGS.preferences.language),
      currency: readStringSetting(preferences, 'currency', DEFAULT_USER_SETTINGS.preferences.currency),
    },
  };
}

function generateReferralCode(profileId: string, fullName?: string | null): string {
  const namePart = (fullName ?? 'MECHAMA')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 10)
    .toUpperCase()
    || 'MECHAMA';
  return `${namePart}-${profileId.slice(0, 6).toUpperCase()}`;
}

function mapReferral(row: ReferralDbRow): ReferralProgramReferral {
  return {
    id: row.id,
    name: row.referred?.full_name ?? row.referred_name ?? 'Indicação sem cadastro finalizado',
    avatarUrl: row.referred?.avatar_url ?? null,
    date: row.created_at,
    status: row.status,
    earnings: Number(row.earnings),
  };
}

function mapProfessionalPromotion(row: Tables<'professional_promotions'>): ProfessionalPromotion {
  return {
    id: row.id,
    title: row.title,
    discount: row.discount_percent,
    validUntil: row.valid_until,
    usageCount: row.usage_count,
    active: row.active,
    serviceId: row.service_id,
  };
}

let mockOrders: Order[] = [...MOCK_ORDERS];
const mockOrderListeners = new Set<() => void>();

function notifyMockOrdersChanged() {
  mockOrderListeners.forEach(listener => listener());
}

function subscribeMockOrders(listener: () => void) {
  mockOrderListeners.add(listener);
  return () => {
    mockOrderListeners.delete(listener);
  };
}

function getMockOrders(): Order[] {
  return [...mockOrders];
}

function getMockOrderById(orderId: string): Order | undefined {
  return mockOrders.find(order => order.id === orderId);
}

function createTimelineEntry(status: string, label: string, description: string): Order['timeline'][number] {
  return {
    status,
    label,
    description,
    date: new Date().toISOString(),
  };
}

function findMockProfessional(professionalId: string): Professional | undefined {
  return PROFESSIONALS.find(professional => professional.id === professionalId);
}

function findMockService(professional: Professional | undefined, serviceId: string): ServiceItem | undefined {
  return professional?.services.find(service => service.id === serviceId);
}

function resolveMockAddress(addressId?: string): Address {
  if (!addressId) return ONLINE_ADDRESS;
  return USER_ADDRESSES.find(address => address.id === addressId) ?? USER_ADDRESSES[0] ?? ONLINE_ADDRESS;
}

function createMockOrder(orderData: CreateOrderInput, profile: Tables<'profiles'> | null): Order | null {
  const professional = findMockProfessional(orderData.professionalId);
  const service = findMockService(professional, orderData.serviceId);

  if (!professional || !service) return null;

  const fee = Math.round(orderData.price * 0.1 * 100) / 100;
  const createdAt = new Date().toISOString();
  const paymentLabel = orderData.paymentMethod === 'pix'
    ? 'Pix recebido — valor em custódia'
    : orderData.paymentMethod === 'card'
      ? 'Cartão aprovado — valor em custódia'
      : 'Saldo MeChama Pay debitado — valor em custódia';

  const order: Order = {
    id: `ord_${Date.now()}`,
    clientName: profile?.full_name || 'Você',
    proId: professional.id,
    proName: professional.name,
    proAvatar: professional.avatar,
    serviceId: service.id,
    serviceName: service.name,
    problemDescription: orderData.problemDescription,
    date: orderData.scheduledDate,
    time: orderData.scheduledTime,
    status: 'confirmed',
    paymentStatus: 'escrow',
    paymentMethod: orderData.paymentMethod,
    price: orderData.price,
    fee,
    total: orderData.total,
    address: resolveMockAddress(orderData.addressId),
    timeline: [
      createTimelineEntry('created', 'Solicitação criada', 'Você solicitou o serviço'),
      createTimelineEntry('payment', 'Pagamento confirmado', paymentLabel),
      createTimelineEntry('confirmed', 'Profissional notificado', `${professional.name} recebeu a solicitação`),
    ],
    canCancel: true,
    canDispute: false,
    canReview: false,
    photos: orderData.photos ?? [],
  };

  order.timeline[0].date = createdAt;
  mockOrders = [order, ...mockOrders];
  notifyMockOrdersChanged();
  return order;
}

function getPaymentStatusForOrderStatus(status: OrderStatus, currentStatus: Order['paymentStatus']): Order['paymentStatus'] {
  if (status === 'confirmed' || status === 'scheduled' || status === 'in_progress') return 'escrow';
  if (status === 'completed') return 'released';
  if (status === 'cancelled') return 'refunded';
  return currentStatus;
}

function updateMockOrderStatus(orderId: string, status: OrderStatus): boolean {
  let wasUpdated = false;

  mockOrders = mockOrders.map(order => {
    if (order.id !== orderId) return order;

    wasUpdated = true;
    const timelineConfig = ORDER_STATUS_TIMELINE[status];

    return {
      ...order,
      status,
      paymentStatus: getPaymentStatusForOrderStatus(status, order.paymentStatus),
      canCancel: status === 'awaiting_payment' || status === 'confirmed' || status === 'scheduled',
      canDispute: status === 'completed' || status === 'in_progress' || status === 'disputed',
      canReview: status === 'completed',
      timeline: [
        ...order.timeline,
        createTimelineEntry(status, timelineConfig.label, timelineConfig.description),
      ],
    };
  });

  if (wasUpdated) notifyMockOrdersChanged();
  return wasUpdated;
}

function rescheduleMockOrder(orderId: string, scheduledDate: string, scheduledTime: string): boolean {
  let wasUpdated = false;

  mockOrders = mockOrders.map(order => {
    if (order.id !== orderId) return order;

    wasUpdated = true;

    return {
      ...order,
      date: scheduledDate,
      time: scheduledTime,
      status: order.status === 'confirmed' ? 'scheduled' : order.status,
      timeline: [
        ...order.timeline,
        createTimelineEntry(
          'rescheduled',
          'Serviço reagendado',
          `Novo horário: ${new Date(`${scheduledDate}T12:00:00`).toLocaleDateString('pt-BR')} às ${scheduledTime}`,
        ),
      ],
    };
  });

  if (wasUpdated) notifyMockOrdersChanged();
  return wasUpdated;
}

// ─── Current Pro (logged-in professional) ──────────────

export function useCurrentPro() {
  const { profile } = useAuth();
  const [pro, setPro] = useState<Professional | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setPro(canUseDemoData() ? PROFESSIONALS[0] : null);
      setLoading(false);
      return;
    }

    if (!profile || profile.role !== 'pro') {
      setPro(null);
      setLoading(false);
      return;
    }

    async function fetch() {
      setLoading(true);
      const { data, error } = await supabase
        .from('professional_profiles')
        .select(`
          *,
          profile:profiles(*),
          category:categories(*),
          services(*),
          portfolio_items(*),
          availability:professional_availability(*)
        `)
        .eq('id', profile!.id)
        .single();

      if (error) {
        console.error('Error fetching current pro profile:', error.message);
        setPro(null);
      } else if (data) {
        setPro(mapProfessionalFromDb(data as unknown as ProfessionalDbRow));
      }
      setLoading(false);
    }

    fetch();
  }, [profile]);

  return { pro, loading };
}

// ─── Single Order ──────────────────────────────────────

export function useOrder(orderId: string) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      if (!canUseDemoData()) {
        setOrder(null);
        setLoading(false);
        return;
      }

      const syncOrder = () => {
        setOrder(getMockOrderById(orderId) ?? null);
        setLoading(false);
      };

      syncOrder();
      return subscribeMockOrders(syncOrder);
    }

    if (!orderId) {
      setOrder(null);
      setLoading(false);
      return;
    }

    async function fetch() {
      setLoading(true);
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          service:services(name, category_id),
          professional:profiles!orders_professional_id_fkey(full_name, avatar_url),
          client:profiles!orders_client_id_fkey(full_name, avatar_url),
          timeline:order_timeline(*)
        `)
        .eq('id', orderId)
        .single();

      if (error) {
        console.error('Error fetching order:', error.message);
        setOrder(null);
      } else if (data) {
        setOrder(mapOrderFromDb(data as unknown as OrderDbRow));
      }
      setLoading(false);
    }

    fetch();
  }, [orderId]);

  return { order, loading };
}

// ─── Disputes ───────────────────────────────────────────

export function useDispute(orderId: string) {
  const { profile } = useAuth();
  const [dispute, setDispute] = useState<Tables<'disputes'> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) {
      setDispute(null);
      setLoading(false);
      return;
    }

    if (!isSupabaseConfigured()) {
      const mockDispute = canUseDemoData()
        ? MOCK_DISPUTES.find(item => item.orderId === orderId)
        : undefined;

      setDispute(mockDispute ? {
        id: mockDispute.id,
        order_id: mockDispute.orderId,
        opened_by: 'mock-user-id',
        reason: mockDispute.reason,
        description: mockDispute.description,
        expected_outcome: null,
        evidence: [],
        status: mockDispute.status,
        resolution: mockDispute.resolution ?? null,
        created_at: mockDispute.createdAt,
        resolved_at: mockDispute.resolution ? mockDispute.createdAt : null,
      } : null);
      setLoading(false);
      return;
    }

    async function fetch() {
      setLoading(true);
      const { data, error } = await supabase
        .from('disputes')
        .select('*')
        .eq('order_id', orderId)
        .maybeSingle();

      if (error) {
        console.error('Error fetching dispute:', error.message);
        setDispute(null);
      } else {
        setDispute(data ?? null);
      }
      setLoading(false);
    }

    fetch();
  }, [orderId]);

  const createDispute = async (input: CreateDisputeInput): Promise<{ error: string | null }> => {
    if (!isSupabaseConfigured()) {
      if (!canUseDemoData()) return { error: 'Supabase não configurado. Não é possível abrir disputa sem backend.' };

      setDispute({
        id: `dispute_${Date.now()}`,
        order_id: input.orderId,
        opened_by: profile?.id ?? 'mock-user-id',
        reason: input.reason,
        description: input.description,
        expected_outcome: input.expectedOutcome,
        evidence: input.evidence,
        status: 'open',
        resolution: null,
        created_at: new Date().toISOString(),
        resolved_at: null,
      });
      updateMockOrderStatus(input.orderId, 'disputed');
      return { error: null };
    }

    if (!profile) return { error: 'Usuário não autenticado' };

    const { data, error } = await supabase
      .from('disputes')
      .insert({
        order_id: input.orderId,
        opened_by: profile.id,
        reason: input.reason,
        description: input.description,
        expected_outcome: input.expectedOutcome,
        evidence: input.evidence,
      })
      .select()
      .single();

    if (!error && data) setDispute(data);
    return { error: error?.message ?? null };
  };

  return { createDispute, dispute, loading };
}

// ─── Professionals / Services ──────────────────────────

export function useProfessionals(categoryFilter?: string) {
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      if (!canUseDemoData()) {
        setProfessionals([]);
        setLoading(false);
        return;
      }

      const filtered = categoryFilter
        ? PROFESSIONALS.filter(p => p.category === categoryFilter)
        : PROFESSIONALS;
      setProfessionals(filtered);
      setLoading(false);
      return;
    }

    async function fetch() {
      setLoading(true);
      let query = supabase
        .from('professional_profiles')
        .select(`
          *,
          profile:profiles(*),
          category:categories(*),
          services(*),
          portfolio_items(*),
          availability:professional_availability(*)
        `);

      if (categoryFilter) {
        query = query.eq('category:categories.name', categoryFilter);
      }

      const { data, error } = await query;
      if (error) {
        console.error('Error fetching professionals:', error.message);
        setProfessionals([]);
      } else if (data) {
        setProfessionals((data as unknown as ProfessionalDbRow[]).map(mapProfessionalFromDb));
      }
      setLoading(false);
    }

    fetch();
  }, [categoryFilter]);

  return { professionals, loading };
}

export function useProfessional(proId: string) {
  const [professional, setProfessional] = useState<Professional | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setProfessional(canUseDemoData() ? PROFESSIONALS.find(p => p.id === proId) ?? null : null);
      setLoading(false);
      return;
    }

    async function fetch() {
      setLoading(true);
      const { data, error } = await supabase
        .from('professional_profiles')
        .select(`
          *,
          profile:profiles(*),
          category:categories(*),
          services(*),
          portfolio_items(*),
          availability:professional_availability(*)
        `)
        .eq('id', proId)
        .single();

      if (error) {
        console.error('Error fetching professional:', error.message);
        setProfessional(null);
      } else if (data) {
        setProfessional(mapProfessionalFromDb(data as unknown as ProfessionalDbRow));
      }
      setLoading(false);
    }

    fetch();
  }, [proId]);

  return { professional, loading };
}

export function useCreateService() {
  const { profile } = useAuth();

  const createService = async (serviceData: CreateServiceInput): Promise<{ error: string | null }> => {
    if (!isSupabaseConfigured()) {
      return { error: 'Supabase não configurado. Não é possível criar serviço sem backend.' };
    }

    if (!profile) return { error: 'Usuário não autenticado' };
    if (profile.role !== 'pro') return { error: 'Apenas profissionais podem criar serviços' };

    const { error } = await supabase.from('services').insert({
      professional_id: profile.id,
      category_id: serviceData.categoryId,
      name: serviceData.name,
      description: serviceData.description,
      price: serviceData.price,
      price_type: serviceData.priceType,
      estimated_duration: serviceData.estimatedDuration,
      included: serviceData.included,
      excluded: serviceData.excluded,
      active: true,
    });

    return { error: error?.message ?? null };
  };

  return { createService };
}

export function useFavorites() {
  const { profile } = useAuth();
  const [favorites, setFavorites] = useState<Professional[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFavorites = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setFavorites(canUseDemoData() ? PROFESSIONALS.slice(0, 4) : []);
      setLoading(false);
      return;
    }

    if (!profile) {
      setFavorites([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from('favorite_professionals')
      .select(`
        *,
        professional:professional_profiles(
          *,
          profile:profiles(*),
          category:categories(*),
          services(*),
          portfolio_items(*),
          availability:professional_availability(*)
        )
      `)
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching favorites:', error.message);
      setFavorites([]);
    } else if (data) {
      const rows = data as unknown as FavoriteProfessionalDbRow[];
      setFavorites(rows.flatMap(row => row.professional ? [mapProfessionalFromDb(row.professional)] : []));
    }

    setLoading(false);
  }, [profile]);

  useEffect(() => { fetchFavorites(); }, [fetchFavorites]);

  const removeFavorite = async (professionalId: string): Promise<{ error: string | null }> => {
    if (!isSupabaseConfigured()) {
      if (canUseDemoData()) setFavorites(prev => prev.filter(pro => pro.id !== professionalId));
      return { error: canUseDemoData() ? null : 'Supabase não configurado. Não é possível remover favorito sem backend.' };
    }

    if (!profile) return { error: 'Usuário não autenticado' };

    const { error } = await supabase
      .from('favorite_professionals')
      .delete()
      .eq('user_id', profile.id)
      .eq('professional_id', professionalId);

    if (!error) setFavorites(prev => prev.filter(pro => pro.id !== professionalId));
    return { error: error?.message ?? null };
  };

  const addFavorite = async (professionalId: string): Promise<{ error: string | null }> => {
    if (!isSupabaseConfigured()) {
      if (canUseDemoData()) {
        const favorite = PROFESSIONALS.find(pro => pro.id === professionalId);
        if (favorite) setFavorites(prev => prev.some(pro => pro.id === professionalId) ? prev : [favorite, ...prev]);
      }

      return { error: canUseDemoData() ? null : 'Supabase não configurado. Não é possível salvar favorito sem backend.' };
    }

    if (!profile) return { error: 'Usuário não autenticado' };

    const { error } = await supabase
      .from('favorite_professionals')
      .insert({ user_id: profile.id, professional_id: professionalId });

    if (!error) await fetchFavorites();
    return { error: error?.message ?? null };
  };

  return { addFavorite, favorites, loading, removeFavorite };
}

export function useCreateCustomRequest() {
  const { profile } = useAuth();

  const createCustomRequest = async (requestData: CreateCustomRequestInput): Promise<{ error: string | null }> => {
    if (!isSupabaseConfigured()) {
      return { error: canUseDemoData() ? null : 'Supabase não configurado. Não é possível enviar solicitação sem backend.' };
    }

    if (!profile) return { error: 'Usuário não autenticado' };

    const { error } = await supabase.from('custom_requests').insert({
      client_id: profile.id,
      category_id: requestData.categoryId,
      title: requestData.title,
      description: requestData.description,
      budget: requestData.budget,
      photos: requestData.photos,
      address_id: requestData.addressId,
      preferred_date: requestData.preferredDate,
      preferred_time: requestData.preferredTime,
      urgency: requestData.urgency,
    });

    return { error: error?.message ?? null };
  };

  return { createCustomRequest };
}

export function useCreateSOSRequest() {
  const { profile } = useAuth();

  const createSOSRequest = async (requestData: CreateSOSRequestInput): Promise<{ error: string | null }> => {
    if (!isSupabaseConfigured()) {
      return { error: canUseDemoData() ? null : 'Supabase não configurado. Não é possível acionar SOS sem backend.' };
    }

    if (!profile) return { error: 'Usuário não autenticado' };

    const { error } = await supabase.from('sos_requests').insert({
      client_id: profile.id,
      emergency_type: requestData.emergencyType,
      description: requestData.description,
      address_id: requestData.addressId,
      assigned_professional_id: requestData.assignedProfessionalId,
      status: 'dispatched',
    });

    return { error: error?.message ?? null };
  };

  return { createSOSRequest };
}

export function useCreateSupportTicket() {
  const { profile } = useAuth();

  const createSupportTicket = async (ticketData: CreateSupportTicketInput): Promise<{ error: string | null }> => {
    if (!isSupabaseConfigured()) {
      return { error: canUseDemoData() ? null : 'Supabase não configurado. Não é possível enviar suporte sem backend.' };
    }

    if (!profile) return { error: 'Usuário não autenticado' };

    const { error } = await supabase.from('support_tickets').insert({
      user_id: profile.id,
      subject: ticketData.subject,
      message: ticketData.message,
    });

    return { error: error?.message ?? null };
  };

  return { createSupportTicket };
}

export function useUserSettings() {
  const { profile } = useAuth();
  const [settings, setSettings] = useState<UserSettingsValues>(cloneDefaultUserSettings);
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setSettings(cloneDefaultUserSettings());
      setLoading(false);
      return;
    }

    if (!profile) {
      setSettings(cloneDefaultUserSettings());
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from('user_settings')
      .select('*')
      .eq('user_id', profile.id)
      .maybeSingle();

    if (error) {
      setSettings(cloneDefaultUserSettings());
      setLoading(false);
      return;
    }

    if (data) {
      setSettings(normalizeUserSettings(data));
      setLoading(false);
      return;
    }

    const defaultSettings = cloneDefaultUserSettings();
    const { data: insertedSettings, error: insertError } = await supabase
      .from('user_settings')
      .insert({
        user_id: profile.id,
        notifications: defaultSettings.notifications as unknown as Json,
        privacy: defaultSettings.privacy as unknown as Json,
        preferences: defaultSettings.preferences as unknown as Json,
      })
      .select('*')
      .single();

    setSettings(insertError ? defaultSettings : normalizeUserSettings(insertedSettings));
    setLoading(false);
  }, [profile]);

  useEffect(() => {
    void fetchSettings();
  }, [fetchSettings]);

  const updateUserSettings = async <Section extends UserSettingsSection>(
    section: Section,
    values: Partial<UserSettingsValues[Section]>,
  ): Promise<{ error: string | null }> => {
    if (!isSupabaseConfigured()) {
      if (canUseDemoData()) {
        setSettings(currentSettings => ({
          ...currentSettings,
          [section]: { ...currentSettings[section], ...values },
        }));
        return { error: null };
      }

      return { error: 'Supabase não configurado. Não é possível salvar configurações sem backend.' };
    }

    if (!profile) return { error: 'Usuário não autenticado' };

    const nextSettings = {
      ...settings,
      [section]: { ...settings[section], ...values },
    };

    setSettings(nextSettings);
    const { error } = await supabase.from('user_settings').upsert({
      user_id: profile.id,
      notifications: nextSettings.notifications as unknown as Json,
      privacy: nextSettings.privacy as unknown as Json,
      preferences: nextSettings.preferences as unknown as Json,
    }, { onConflict: 'user_id' });

    if (error) {
      setSettings(settings);
      return { error: error.message };
    }

    return { error: null };
  };

  return { settings, loading, updateUserSettings };
}

export function useAccountDeletionRequest() {
  const { profile } = useAuth();

  const requestAccountDeletion = async (): Promise<{ error: string | null }> => {
    if (!isSupabaseConfigured()) {
      return { error: canUseDemoData() ? null : 'Supabase não configurado. Não é possível solicitar exclusão sem backend.' };
    }

    if (!profile) return { error: 'Usuário não autenticado' };

    const { error } = await supabase.from('account_deletion_requests').insert({ user_id: profile.id });

    if (error?.code === '23505') {
      return { error: 'Já existe uma solicitação de exclusão pendente para esta conta.' };
    }

    return { error: error?.message ?? null };
  };

  return { requestAccountDeletion };
}

export function useReferralProgram() {
  const { profile } = useAuth();
  const [data, setData] = useState<ReferralProgramData>({ code: '', referrals: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function fetchReferralProgram() {
      if (!isSupabaseConfigured()) {
        if (active) {
          setData({ code: canUseDemoData() ? 'MECHAMA-DEMO' : '', referrals: [] });
          setLoading(false);
        }
        return;
      }

      if (!profile) {
        if (active) {
          setData({ code: '', referrals: [] });
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      const { data: existingCode } = await supabase
        .from('referral_codes')
        .select('code')
        .eq('user_id', profile.id)
        .maybeSingle();

      const referralCode = existingCode?.code ?? generateReferralCode(profile.id, profile.full_name);
      if (!existingCode) {
        await supabase.from('referral_codes').insert({ user_id: profile.id, code: referralCode });
      }

      const { data: referralRows } = await supabase
        .from('referrals')
        .select('*, referred:profiles!referrals_referred_user_id_fkey(full_name, avatar_url)')
        .eq('referrer_id', profile.id)
        .order('created_at', { ascending: false });

      if (active) {
        setData({
          code: referralCode,
          referrals: ((referralRows ?? []) as unknown as ReferralDbRow[]).map(mapReferral),
        });
        setLoading(false);
      }
    }

    void fetchReferralProgram();

    return () => {
      active = false;
    };
  }, [profile]);

  return { ...data, loading };
}

export function useProfessionalPromotions() {
  const { profile } = useAuth();
  const [promotions, setPromotions] = useState<ProfessionalPromotion[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPromotions = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setPromotions(canUseDemoData() ? DEMO_PROFESSIONAL_PROMOTIONS : []);
      setLoading(false);
      return;
    }

    if (!profile) {
      setPromotions([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from('professional_promotions')
      .select('*')
      .eq('professional_id', profile.id)
      .order('created_at', { ascending: false });

    setPromotions(error ? [] : (data ?? []).map(mapProfessionalPromotion));
    setLoading(false);
  }, [profile]);

  useEffect(() => {
    void fetchPromotions();
  }, [fetchPromotions]);

  const createPromotion = async (promotionData: CreateProfessionalPromotionInput): Promise<{ error: string | null }> => {
    if (!isSupabaseConfigured()) {
      if (canUseDemoData()) {
        setPromotions(currentPromotions => [{
          id: `promo-${Date.now()}`,
          title: promotionData.title,
          discount: promotionData.discount,
          validUntil: promotionData.validUntil,
          usageCount: 0,
          active: true,
          serviceId: promotionData.serviceId,
        }, ...currentPromotions]);
        return { error: null };
      }

      return { error: 'Supabase não configurado. Não é possível criar promoção sem backend.' };
    }

    if (!profile) return { error: 'Usuário não autenticado' };

    const { error } = await supabase.from('professional_promotions').insert({
      professional_id: profile.id,
      service_id: promotionData.serviceId,
      title: promotionData.title,
      discount_percent: promotionData.discount,
      valid_until: promotionData.validUntil,
    });

    if (!error) await fetchPromotions();
    return { error: error?.message ?? null };
  };

  const setPromotionActive = async (promotionId: string, active: boolean): Promise<{ error: string | null }> => {
    if (!isSupabaseConfigured()) {
      if (canUseDemoData()) {
        setPromotions(currentPromotions => currentPromotions.map(promotion => (
          promotion.id === promotionId ? { ...promotion, active } : promotion
        )));
        return { error: null };
      }

      return { error: 'Supabase não configurado. Não é possível atualizar promoção sem backend.' };
    }

    const { error } = await supabase
      .from('professional_promotions')
      .update({ active })
      .eq('id', promotionId);

    if (!error) await fetchPromotions();
    return { error: error?.message ?? null };
  };

  return { promotions, loading, createPromotion, setPromotionActive };
}

export function useProfessionalSchedule() {
  const { profile } = useAuth();
  const [blockedDates, setBlockedDates] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBlockedDates = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setBlockedDates(canUseDemoData() ? ['2026-04-20', '2026-04-25'] : []);
      setLoading(false);
      return;
    }

    if (!profile) {
      setBlockedDates([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from('professional_time_off')
      .select('date')
      .eq('professional_id', profile.id)
      .order('date', { ascending: true });

    setBlockedDates(error ? [] : (data ?? []).map(item => item.date));
    setLoading(false);
  }, [profile]);

  useEffect(() => {
    void fetchBlockedDates();
  }, [fetchBlockedDates]);

  const blockDate = async (date: string): Promise<{ error: string | null }> => {
    if (!isSupabaseConfigured()) {
      if (canUseDemoData()) {
        setBlockedDates(currentDates => currentDates.includes(date) ? currentDates : [...currentDates, date]);
        return { error: null };
      }

      return { error: 'Supabase não configurado. Não é possível bloquear agenda sem backend.' };
    }

    if (!profile) return { error: 'Usuário não autenticado' };

    const { error } = await supabase.from('professional_time_off').insert({
      professional_id: profile.id,
      date,
    });

    if (!error) await fetchBlockedDates();
    return { error: error?.code === '23505' ? 'Este dia já está bloqueado' : error?.message ?? null };
  };

  const unblockDate = async (date: string): Promise<{ error: string | null }> => {
    if (!isSupabaseConfigured()) {
      if (canUseDemoData()) {
        setBlockedDates(currentDates => currentDates.filter(currentDate => currentDate !== date));
        return { error: null };
      }

      return { error: 'Supabase não configurado. Não é possível desbloquear agenda sem backend.' };
    }

    if (!profile) return { error: 'Usuário não autenticado' };

    const { error } = await supabase
      .from('professional_time_off')
      .delete()
      .eq('professional_id', profile.id)
      .eq('date', date);

    if (!error) await fetchBlockedDates();
    return { error: error?.message ?? null };
  };

  const saveRecurringAvailability = async (availability: RecurringAvailability): Promise<{ error: string | null }> => {
    if (!isSupabaseConfigured()) {
      return { error: canUseDemoData() ? null : 'Supabase não configurado. Não é possível salvar disponibilidade sem backend.' };
    }

    if (!profile) return { error: 'Usuário não autenticado' };

    const rows = Object.entries(availability)
      .filter(([, day]) => day.enabled)
      .map(([dayKey, day]) => ({
        professional_id: profile.id,
        day_of_week: PROFESSIONAL_DAY_NUMBERS[dayKey],
        start_time: day.start,
        end_time: day.end,
      }));

    const { error: deleteError } = await supabase
      .from('professional_availability')
      .delete()
      .eq('professional_id', profile.id);

    if (deleteError) return { error: deleteError.message };

    if (rows.length === 0) return { error: null };

    const { error } = await supabase.from('professional_availability').insert(rows);
    return { error: error?.message ?? null };
  };

  return { blockedDates, loading, blockDate, unblockDate, saveRecurringAvailability };
}

// ─── Categories ────────────────────────────────────────

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setCategories(canUseDemoData() ? CATEGORIES : []);
      setLoading(false);
      return;
    }

    async function fetch() {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('display_order');

      if (error) {
        console.error('Error fetching categories:', error.message);
        setCategories([]);
      } else if (data) {
        setCategories(data.map(c => ({
          id: c.id,
          name: c.name,
          icon: c.icon,
          description: c.description,
        })));
      }
      setLoading(false);
    }

    fetch();
  }, []);

  return { categories, loading };
}

// ─── Orders ────────────────────────────────────────────

export function useOrders() {
  const { profile } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const fetchRequestIdRef = useRef(0);

  const fetchOrders = useCallback(async () => {
    const requestId = fetchRequestIdRef.current + 1;
    fetchRequestIdRef.current = requestId;

    if (!isSupabaseConfigured()) {
      setOrders(canUseDemoData() ? getMockOrders() : []);
      setLoading(false);
      return;
    }

    if (!profile) {
      setOrders([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const column = profile.role === 'pro' ? 'professional_id' : 'client_id';
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        service:services(name, category_id),
        professional:profiles!orders_professional_id_fkey(full_name, avatar_url),
        client:profiles!orders_client_id_fkey(full_name, avatar_url),
        timeline:order_timeline(*)
      `)
      .eq(column, profile.id)
      .order('created_at', { ascending: false });

    if (fetchRequestIdRef.current !== requestId) return;

    if (error) {
      console.error('Error fetching orders:', error.message);
      setOrders([]);
    } else if (data) {
      setOrders((data as unknown as OrderDbRow[]).map(mapOrderFromDb));
    }
    setLoading(false);
  }, [profile]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  useEffect(() => {
    if (isSupabaseConfigured() || !canUseDemoData()) return;
    return subscribeMockOrders(() => setOrders(getMockOrders()));
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured() || !profile) return;

    const channel = supabase
      .channel('orders-realtime')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'orders',
        filter: `${profile.role === 'pro' ? 'professional_id' : 'client_id'}=eq.${profile.id}`,
      }, () => { fetchOrders(); })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [profile, fetchOrders]);

  const createOrder = async (orderData: CreateOrderInput): Promise<{ data: Tables<'orders'> | null; order: Order | null; error: string | null }> => {
    if (!isSupabaseConfigured()) {
      if (!canUseDemoData()) {
        return { data: null, order: null, error: 'Supabase não configurado. Não é possível criar pedido sem backend.' };
      }

      const order = createMockOrder(orderData, profile);
      return {
        data: null,
        order,
        error: order ? null : 'Não foi possível criar o pedido em modo demo',
      };
    }

    if (!profile) {
      return { data: null, order: null, error: 'Usuário não autenticado' };
    }

    const fee = Math.round(orderData.price * 0.1 * 100) / 100;
    const { data, error } = await supabase
      .from('orders')
      .insert({
        client_id: profile.id,
        professional_id: orderData.professionalId,
        service_id: orderData.serviceId,
        address_id: orderData.addressId,
        problem_description: orderData.problemDescription,
        scheduled_date: orderData.scheduledDate,
        scheduled_time: orderData.scheduledTime,
        payment_method: orderData.paymentMethod,
        price: orderData.price,
        fee,
        total: orderData.total,
        photos: orderData.photos ?? [],
      })
      .select()
      .single();

    return { data: data ?? null, order: null, error: error?.message ?? null };
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus): Promise<{ error: string | null }> => {
    if (!isSupabaseConfigured()) {
      if (!canUseDemoData()) return { error: 'Supabase não configurado. Não é possível atualizar pedido sem backend.' };

      return {
        error: updateMockOrderStatus(orderId, status) ? null : 'Pedido não encontrado',
      };
    }

    const { error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId);

    return { error: error?.message ?? null };
  };

  const rescheduleOrder = async (orderId: string, scheduledDate: string, scheduledTime: string): Promise<{ error: string | null }> => {
    if (!isSupabaseConfigured()) {
      if (!canUseDemoData()) return { error: 'Supabase não configurado. Não é possível reagendar pedido sem backend.' };

      return {
        error: rescheduleMockOrder(orderId, scheduledDate, scheduledTime) ? null : 'Pedido não encontrado',
      };
    }

    const { error } = await supabase
      .from('orders')
      .update({
        scheduled_date: scheduledDate,
        scheduled_time: scheduledTime,
        status: 'scheduled',
      })
      .eq('id', orderId);

    return { error: error?.message ?? null };
  };

  return { orders, loading, createOrder, updateOrderStatus, rescheduleOrder, refetch: fetchOrders };
}

// ─── Reviews ───────────────────────────────────────────

export function useReviews(proId?: string) {
  const { profile } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setReviews(canUseDemoData() ? proId ? MOCK_REVIEWS.filter(r => r.proId === proId) : MOCK_REVIEWS : []);
      setLoading(false);
      return;
    }

    async function fetch() {
      setLoading(true);
      let query = supabase
        .from('reviews')
        .select(`
          *,
          client:profiles!reviews_client_id_fkey(full_name, avatar_url)
        `)
        .order('created_at', { ascending: false });

      if (proId) {
        query = query.eq('professional_id', proId);
      }

      const { data, error } = await query;
      if (error) {
        console.error('Error fetching reviews:', error.message);
        setReviews([]);
      } else if (data) {
        const reviewRows = (data ?? []) as unknown as ReviewWithClient[];

        setReviews(reviewRows.map(r => ({
          id: r.id,
          orderId: r.order_id,
          clientName: r.client?.full_name ?? 'Cliente',
          clientAvatar: r.client?.avatar_url ?? '',
          rating: r.rating,
          comment: r.comment,
          date: r.created_at.split('T')[0],
          proId: r.professional_id,
          proResponse: r.pro_response ?? undefined,
        })));
      }
      setLoading(false);
    }

    fetch();
  }, [proId]);

  const createReview = async (data: {
    orderId: string;
    professionalId: string;
    rating: number;
    comment: string;
  }): Promise<{ error: string | null }> => {
    if (!isSupabaseConfigured()) {
      return { error: canUseDemoData() ? null : 'Supabase não configurado. Não é possível criar avaliação sem backend.' };
    }
    if (!profile) return { error: 'Usuário não autenticado' };

    const { error } = await supabase.from('reviews').insert({
      order_id: data.orderId,
      client_id: profile.id,
      professional_id: data.professionalId,
      rating: data.rating,
      comment: data.comment,
    });

    return { error: error?.message ?? null };
  };

  return { reviews, loading, createReview };
}

// ─── Wallet ────────────────────────────────────────────

export function useWallet() {
  const { profile } = useAuth();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      const transactions = canUseDemoData() ? MOCK_WALLET_TRANSACTIONS : [];
      setTransactions(transactions);
      setBalance(transactions.reduce((acc, t) => acc + (t.type === 'in' ? t.amount : -t.amount), 0));
      setLoading(false);
      return;
    }

    if (!profile) {
      setTransactions([]);
      setBalance(0);
      setLoading(false);
      return;
    }

    async function fetch() {
      setLoading(true);
      const { data, error } = await supabase
        .from('wallet_transactions')
        .select('*')
        .eq('user_id', profile!.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching wallet:', error.message);
      } else if (data) {
        const mapped: WalletTransaction[] = data.map(t => ({
          id: t.id,
          title: t.description,
          type: t.type as 'in' | 'out',
          amount: t.amount,
          description: t.description,
          date: t.created_at,
          category: t.category ?? 'service',
        }));
        setTransactions(mapped);
        const total = data.reduce((acc, t) => {
          return t.type === 'in' ? acc + t.amount : acc - t.amount;
        }, 0);
        setBalance(total);
      }
      setLoading(false);
    }

    fetch();
  }, [profile]);

  return { balance, transactions, loading };
}

// ─── Notifications ─────────────────────────────────────

export function useNotifications() {
  const { profile } = useAuth();
  const [notifications, setNotifications] = useState<MockNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setNotifications(canUseDemoData() ? MOCK_NOTIFICATIONS : []);
      setLoading(false);
      return;
    }

    if (!profile) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    async function fetch() {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', profile!.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        console.error('Error fetching notifications:', error.message);
        setNotifications([]);
      } else if (data) {
        setNotifications(data.map(n => ({
          id: n.id,
          type: (n.type ?? 'system') as MockNotification['type'],
          title: n.title,
          message: n.message ?? '',
          read: n.read,
          date: n.created_at,
        })));
      }
      setLoading(false);
    }

    fetch();
  }, [profile]);

  const markAsRead = async (notificationId: string) => {
    if (!isSupabaseConfigured()) {
      if (canUseDemoData()) {
        setNotifications(prev =>
          prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
        );
      }
      return;
    }

    await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', notificationId);

    setNotifications(prev =>
      prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
    );
  };

  const markAllAsRead = async () => {
    if (!isSupabaseConfigured()) {
      if (canUseDemoData()) setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      return;
    }

    if (!profile) return;

    await supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', profile.id)
      .eq('read', false);

    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return { notifications, loading, markAsRead, markAllAsRead, unreadCount };
}

// ─── Chat ──────────────────────────────────────────────

export function useChat(orderId: string) {
  const { profile } = useAuth();
  const [messages, setMessages] = useState<Tables<'chat_messages'>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured() || !profile || !orderId) {
      setLoading(false);
      return;
    }

    async function fetch() {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('order_id', orderId)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching messages:', error.message);
      } else if (data) {
        setMessages(data);
      }
      setLoading(false);
    }

    fetch();

    const channel = supabase
      .channel(`chat-${orderId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
        filter: `order_id=eq.${orderId}`,
      }, (payload) => {
        setMessages(prev => [...prev, payload.new as Tables<'chat_messages'>]);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [orderId, profile]);

  const sendMessage = async (content: string, messageType: 'text' | 'image' | 'location' = 'text') => {
    if (!isSupabaseConfigured()) {
      return { error: 'Supabase não configurado. Não é possível enviar mensagens sem backend.' };
    }

    if (!profile) return { error: 'Usuário não autenticado' };
    if (!orderId) return { error: 'Pedido inválido para conversa' };

    const { error } = await supabase.from('chat_messages').insert({
      order_id: orderId,
      sender_id: profile.id,
      content,
      message_type: messageType,
    });

    return { error: error?.message ?? null };
  };

  return { messages, loading, sendMessage };
}

// ─── Mappers ───────────────────────────────────────────

function mapProfessionalFromDb(data: ProfessionalDbRow): Professional {
  const profile = data.profile;
  const category = data.category;
  const services: ServiceItem[] = (data.services ?? []).map((s) => ({
    id: s.id,
    name: s.name,
    price: s.price,
    priceType: s.price_type === 'hourly' ? 'starting' : s.price_type,
    description: s.description ?? '',
    included: s.included ?? [],
    excluded: s.excluded ?? [],
    estimatedDuration: s.estimated_duration ?? '',
    category: category?.name ?? '',
  }));

  const availability: Record<string, { start: string; end: string }[]> = {};
  const dayNames = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
  for (const slot of (data.availability ?? [])) {
    const day = dayNames[slot.day_of_week] ?? 'seg';
    if (!availability[day]) availability[day] = [];
    availability[day].push({ start: slot.start_time, end: slot.end_time });
  }

  return {
    id: data.id,
    name: profile?.full_name ?? 'Profissional',
    category: category?.name ?? '',
    rating: data.rating ?? 0,
    reviews: data.review_count ?? 0,
    completedJobs: data.completed_jobs ?? 0,
    completionRate: data.completion_rate ?? 0,
    responseTime: data.response_time ?? '',
    price: services[0]?.price ?? 0,
    bio: data.bio ?? '',
    avatar: profile?.avatar_url ?? '',
    portfolio: (data.portfolio_items ?? []).map((p) => ({
      url: p.image_url,
      title: p.title,
    })),
    services,
    badges: data.badges ?? [],
    location: data.location ?? '',
    areaKm: data.area_km ?? 0,
    memberSince: data.member_since ?? data.created_at ?? '',
    verified: data.verified ?? false,
    languages: data.languages ?? [],
    availability,
  };
}

function mapOrderFromDb(data: OrderDbRow): Order {
  return {
    id: data.id,
    clientName: data.client?.full_name ?? 'Cliente',
    proId: data.professional_id,
    proName: data.professional?.full_name ?? 'Profissional',
    proAvatar: data.professional?.avatar_url ?? '',
    serviceId: data.service_id,
    serviceName: data.service?.name ?? 'Serviço',
    problemDescription: data.problem_description ?? '',
    date: data.scheduled_date,
    time: data.scheduled_time,
    status: data.status,
    paymentStatus: data.payment_status,
    paymentMethod: data.payment_method,
    price: data.price,
    fee: data.fee,
    total: data.total,
    address: {
      id: data.address_id ?? '',
      label: '',
      street: '',
      number: '',
      neighborhood: '',
      city: '',
      state: '',
      zipCode: '',
    },
    timeline: (data.timeline ?? []).map((t) => ({
      status: t.status,
      label: t.label,
      date: t.created_at,
      description: t.description ?? '',
    })),
    canCancel: data.can_cancel ?? false,
    canDispute: data.can_dispute ?? false,
    canReview: data.can_review ?? false,
    photos: data.photos ?? [],
  };
}

// ─── Addresses ──────────────────────────────────────────

function mapAddressFromDb(address: Tables<'addresses'>): Address {
  return {
    id: address.id,
    label: address.label ?? '',
    street: address.street,
    number: address.number,
    complement: address.complement ?? '',
    neighborhood: address.neighborhood,
    city: address.city,
    state: address.state,
    zipCode: address.zip_code,
  };
}

export function useAddresses() {
  const { profile } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setAddresses(canUseDemoData() ? USER_ADDRESSES : []);
      setLoading(false);
      return;
    }

    if (!profile) {
      setAddresses([]);
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const { data, error } = await supabase
          .from('addresses')
          .select('*')
          .eq('user_id', profile.id)
          .order('created_at', { ascending: false });

        if (error) throw error;

        setAddresses((data ?? []).map(mapAddressFromDb));
      } catch (error) {
        console.error('Error fetching addresses:', error);
        setAddresses([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [profile]);

  return { addresses, loading };
}

export function useAddressMutations() {
  const { profile } = useAuth();

  const saveAddress = async (addressData: SaveAddressInput): Promise<{ address: Address | null; error: string | null }> => {
    if (!isSupabaseConfigured()) {
      return { address: null, error: canUseDemoData() ? null : 'Supabase não configurado. Não é possível salvar endereço sem backend.' };
    }

    if (!profile) return { address: null, error: 'Usuário não autenticado' };

    const payload = {
      user_id: profile.id,
      label: addressData.label,
      zip_code: addressData.zipCode,
      street: addressData.street,
      number: addressData.number,
      complement: addressData.complement || null,
      neighborhood: addressData.neighborhood,
      city: addressData.city,
      state: addressData.state,
    };

    const query = addressData.id
      ? supabase.from('addresses').update(payload).eq('id', addressData.id).eq('user_id', profile.id).select('*').single()
      : supabase.from('addresses').insert(payload).select('*').single();

    const { data, error } = await query;
    return { address: data ? mapAddressFromDb(data) : null, error: error?.message ?? null };
  };

  const deleteAddress = async (addressId: string): Promise<{ error: string | null }> => {
    if (!isSupabaseConfigured()) {
      return { error: canUseDemoData() ? null : 'Supabase não configurado. Não é possível remover endereço sem backend.' };
    }

    if (!profile) return { error: 'Usuário não autenticado' };

    const { error } = await supabase
      .from('addresses')
      .delete()
      .eq('id', addressId)
      .eq('user_id', profile.id);

    return { error: error?.message ?? null };
  };

  return { saveAddress, deleteAddress };
}

// ─── Coupons ────────────────────────────────────────────

export function useCoupons() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setCoupons(canUseDemoData() ? MOCK_COUPONS : []);
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const { data, error } = await supabase
          .from('coupons')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;

        setCoupons(
          (data ?? []).map((c) => ({
            id: c.id,
            code: c.code,
            discount: c.discount,
            discountType: getCouponDiscountType(c.discount_type),
            validUntil: c.valid_until,
            status: c.status,
            description: c.description ?? '',
            minValue: c.min_value ?? undefined,
          })),
        );
      } catch (error) {
        console.error('Error fetching coupons:', error);
        setCoupons([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return { coupons, loading };
}

// ─── Courses ────────────────────────────────────────────

export function useCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setCourses(canUseDemoData() ? MOCK_COURSES : []);
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const { data, error } = await supabase
          .from('courses')
          .select('*, course_modules(*)')
          .order('created_at', { ascending: false });

        if (error) throw error;

        const courseRows = (data ?? []) as unknown as CourseWithModules[];

        setCourses(
          courseRows.map((c) => ({
            id: c.id,
            title: c.title,
            description: c.description ?? '',
            duration: c.duration ?? '',
            level: getCourseLevel(c.level),
            modules: (c.course_modules ?? []).map((m) => ({
              id: m.id,
              title: m.title,
              duration: m.duration ?? '',
              completed: m.completed ?? false,
            })),
            enrolled: c.enrolled ?? false,
            progress: c.progress ?? 0,
            certification: c.certification ?? '',
            category: c.category ?? '',
            image: c.image_url ?? c.image ?? '',
          })),
        );
      } catch (error) {
        console.error('Error fetching courses:', error);
        setCourses([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return { courses, loading };
}
