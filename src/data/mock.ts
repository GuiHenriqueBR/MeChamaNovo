// ─── Types ──────────────────────────────────────────────

export interface Address {
  id: string;
  label: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  price: number;
  priceType: 'fixed' | 'starting';
  description: string;
  included: string[];
  excluded: string[];
  estimatedDuration: string;
  category: string;
}

export interface PortfolioItem {
  url: string;
  title: string;
}

export interface Professional {
  id: string;
  name: string;
  category: string;
  rating: number;
  reviews: number;
  completedJobs: number;
  completionRate: number;
  responseTime: string;
  price: number;
  bio: string;
  avatar: string;
  portfolio: PortfolioItem[];
  services: ServiceItem[];
  badges: string[];
  location: string;
  areaKm: number;
  memberSince: string;
  verified: boolean;
  languages: string[];
  availability: WeeklyAvailability;
}

export interface WeeklyAvailability {
  [day: string]: { start: string; end: string }[];
}

export interface OrderTimelineEntry {
  status: string;
  label: string;
  date: string;
  description: string;
}

export type OrderStatus =
  | 'awaiting_payment'
  | 'confirmed'
  | 'scheduled'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'disputed';

export type PaymentStatus = 'pending' | 'escrow' | 'released' | 'refunded';

export interface Order {
  id: string;
  clientName: string;
  proId: string;
  proName: string;
  proAvatar: string;
  serviceId: string;
  serviceName: string;
  problemDescription: string;
  date: string;
  time: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: 'pix' | 'card' | 'wallet';
  price: number;
  fee: number;
  total: number;
  address: Address;
  timeline: OrderTimelineEntry[];
  canCancel: boolean;
  canDispute: boolean;
  canReview: boolean;
  photos: string[];
}

export interface Review {
  id: string;
  orderId: string;
  clientName: string;
  clientAvatar: string;
  rating: number;
  comment: string;
  date: string;
  proId: string;
  proResponse?: string;
}

export interface CourseModule {
  id: string;
  title: string;
  duration: string;
  completed: boolean;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  duration: string;
  level: 'Básico' | 'Intermediário' | 'Avançado';
  modules: CourseModule[];
  enrolled: boolean;
  progress: number;
  certification: string;
  category: string;
  image: string;
}

export interface WalletTransaction {
  id: string;
  title: string;
  description: string;
  date: string;
  amount: number;
  type: 'in' | 'out';
  category: 'service' | 'transfer' | 'withdrawal' | 'refund' | 'bonus';
}

export interface Coupon {
  id: string;
  code: string;
  discount: number;
  discountType: 'percent' | 'fixed';
  validUntil: string;
  status: 'active' | 'expired' | 'used';
  description: string;
  minValue?: number;
}

export interface Notification {
  id: string;
  type: 'order' | 'payment' | 'review' | 'promotion' | 'system';
  title: string;
  message: string;
  read: boolean;
  date: string;
}

export interface Dispute {
  id: string;
  orderId: string;
  reason: string;
  description: string;
  status: 'open' | 'under_review' | 'resolved_client' | 'resolved_pro';
  createdAt: string;
  resolution?: string;
}

// ─── Data ───────────────────────────────────────────────

export const CATEGORIES: Category[] = [
  { id: '1', name: 'Ar-condicionado', icon: 'Wind', description: 'Instalação, limpeza e manutenção' },
  { id: '2', name: 'Pintura', icon: 'Paintbrush', description: 'Residencial e comercial' },
  { id: '3', name: 'Elétrica', icon: 'Zap', description: 'Instalação e reparos' },
  { id: '4', name: 'Hidráulica', icon: 'Droplets', description: 'Encanamento e vazamentos' },
  { id: '5', name: 'Limpeza', icon: 'Sparkles', description: 'Residencial e pós-obra' },
  { id: '6', name: 'Montagem', icon: 'Wrench', description: 'Móveis e estruturas' },
  { id: '7', name: 'Jardinagem', icon: 'Leaf', description: 'Poda, plantio e paisagismo' },
  { id: '8', name: 'Reformas', icon: 'Hammer', description: 'Pequenas e grandes reformas' },
];

export const USER_ADDRESSES: Address[] = [
  {
    id: 'addr1', label: 'Casa', street: 'Rua das Flores', number: '123',
    complement: 'Apto 4B', neighborhood: 'Jardim América', city: 'São Paulo', state: 'SP', zipCode: '01234-567',
  },
  {
    id: 'addr2', label: 'Trabalho', street: 'Av. Paulista', number: '1000',
    complement: 'Sala 1205', neighborhood: 'Bela Vista', city: 'São Paulo', state: 'SP', zipCode: '01310-100',
  },
];

const defaultAvailability: WeeklyAvailability = {
  seg: [{ start: '08:00', end: '18:00' }],
  ter: [{ start: '08:00', end: '18:00' }],
  qua: [{ start: '08:00', end: '18:00' }],
  qui: [{ start: '08:00', end: '18:00' }],
  sex: [{ start: '08:00', end: '17:00' }],
  sab: [{ start: '09:00', end: '13:00' }],
};

export const PROFESSIONALS: Professional[] = [
  {
    id: 'p1', name: 'Carlos Silva', category: 'Ar-condicionado',
    rating: 4.9, reviews: 124, completedJobs: 312, completionRate: 98, responseTime: '< 15 min', price: 250,
    bio: 'Especialista em instalação e manutenção de ar-condicionado split e janela. Trabalho rápido e limpo, com 8 anos de experiência no mercado.',
    avatar: 'https://picsum.photos/seed/carlos/150/150',
    portfolio: [
      { url: 'https://picsum.photos/seed/ac1/400/300', title: 'Split 12.000 BTUs' },
      { url: 'https://picsum.photos/seed/ac2/400/300', title: 'Multi-split escritório' },
      { url: 'https://picsum.photos/seed/ac3/400/300', title: 'Central apartamento' },
    ],
    services: [
      {
        id: 's1', name: 'Instalação Split 9.000 a 12.000 BTUs', price: 350, priceType: 'fixed',
        description: 'Instalação completa de ar-condicionado split incluindo tubulação e parte elétrica.',
        included: ['Tubulação até 3m', 'Suporte interno', 'Teste de funcionamento'],
        excluded: ['Suporte externo', 'Tubulação extra (R$40/m)', 'Ponto elétrico exclusivo'],
        estimatedDuration: '2-3 horas', category: 'Ar-condicionado',
      },
      {
        id: 's2', name: 'Limpeza e Higienização', price: 150, priceType: 'fixed',
        description: 'Limpeza completa da evaporadora e condensadora com produto bactericida.',
        included: ['Limpeza filtros', 'Higienização com bactericida', 'Verificação de gás'],
        excluded: ['Recarga de gás', 'Troca de peças'],
        estimatedDuration: '1 hora', category: 'Ar-condicionado',
      },
    ],
    badges: ['MeChama Academy', 'Preço Justo IA', 'Top 10'],
    location: 'São Paulo, SP', areaKm: 20, memberSince: '2022-03-15', verified: true,
    languages: ['Português'], availability: defaultAvailability,
  },
  {
    id: 'p2', name: 'Ana Souza', category: 'Pintura',
    rating: 4.8, reviews: 89, completedJobs: 198, completionRate: 97, responseTime: '< 30 min', price: 180,
    bio: 'Pintora profissional com 10 anos de experiência. Especialista em texturas, efeitos decorativos e acabamentos finos.',
    avatar: 'https://picsum.photos/seed/ana/150/150',
    portfolio: [
      { url: 'https://picsum.photos/seed/paint1/400/300', title: 'Sala com textura' },
      { url: 'https://picsum.photos/seed/paint2/400/300', title: 'Quarto infantil' },
    ],
    services: [
      {
        id: 's3', name: 'Pintura de Quarto (até 15m²)', price: 400, priceType: 'fixed',
        description: 'Pintura completa de paredes e teto de um quarto.',
        included: ['Preparação de superfície', 'Duas demãos', 'Proteção de móveis'],
        excluded: ['Tinta (por conta do cliente)', 'Remoção de papel de parede'],
        estimatedDuration: '1-2 dias', category: 'Pintura',
      },
      {
        id: 's4', name: 'Aplicação de Textura', price: 250, priceType: 'starting',
        description: 'Aplicação de textura decorativa em parede.',
        included: ['Material de textura', 'Aplicação profissional'],
        excluded: ['Preparação de parede irregular'],
        estimatedDuration: '4-6 horas', category: 'Pintura',
      },
    ],
    badges: ['Preço Justo IA'],
    location: 'São Paulo, SP', areaKm: 15, memberSince: '2021-08-10', verified: true,
    languages: ['Português', 'Espanhol'], availability: defaultAvailability,
  },
  {
    id: 'p3', name: 'Roberto Gomes', category: 'Elétrica',
    rating: 5.0, reviews: 210, completedJobs: 520, completionRate: 99, responseTime: '< 10 min', price: 200,
    bio: 'Eletricista residencial e predial certificado pelo SENAI. Resolvo curtos, instalo chuveiros, luminárias e quadros de força com total segurança.',
    avatar: 'https://picsum.photos/seed/roberto/150/150',
    portfolio: [
      { url: 'https://picsum.photos/seed/elec1/400/300', title: 'Quadro de força residencial' },
      { url: 'https://picsum.photos/seed/elec2/400/300', title: 'Iluminação planejada' },
    ],
    services: [
      {
        id: 's5', name: 'Instalação de Chuveiro', price: 120, priceType: 'fixed',
        description: 'Troca ou instalação de chuveiro elétrico.',
        included: ['Instalação completa', 'Teste de funcionamento', 'Verificação da fiação'],
        excluded: ['Fiação nova (se necessário)', 'Chuveiro (por conta do cliente)'],
        estimatedDuration: '1-2 horas', category: 'Elétrica',
      },
      {
        id: 's6', name: 'Revisão de Quadro Elétrico', price: 300, priceType: 'fixed',
        description: 'Revisão completa do quadro de distribuição.',
        included: ['Aperto de contatos', 'Medição de corrente', 'Laudo técnico'],
        excluded: ['Troca de disjuntores', 'Fiação nova'],
        estimatedDuration: '2-3 horas', category: 'Elétrica',
      },
    ],
    badges: ['MeChama Academy', 'Top Avaliado', 'Verificado'],
    location: 'São Paulo, SP', areaKm: 25, memberSince: '2020-01-20', verified: true,
    languages: ['Português'], availability: defaultAvailability,
  },
  {
    id: 'p4', name: 'Mariana Costa', category: 'Limpeza',
    rating: 4.7, reviews: 156, completedJobs: 410, completionRate: 96, responseTime: '< 20 min', price: 150,
    bio: 'Profissional de limpeza residencial e pós-obra. Equipe treinada, produtos de qualidade e pontualidade garantida.',
    avatar: 'https://picsum.photos/seed/mariana/150/150',
    portfolio: [
      { url: 'https://picsum.photos/seed/clean1/400/300', title: 'Apartamento pós-obra' },
      { url: 'https://picsum.photos/seed/clean2/400/300', title: 'Cozinha completa' },
    ],
    services: [
      {
        id: 's7', name: 'Limpeza Residencial Completa', price: 200, priceType: 'starting',
        description: 'Limpeza completa de apartamento ou casa.',
        included: ['Todos os cômodos', 'Banheiros', 'Cozinha', 'Aspiração'],
        excluded: ['Limpeza de vidros externos', 'Produtos especiais'],
        estimatedDuration: '4-6 horas', category: 'Limpeza',
      },
      {
        id: 's8', name: 'Limpeza Pós-Obra', price: 350, priceType: 'starting',
        description: 'Limpeza pesada após reforma ou construção.',
        included: ['Remoção de pó de obra', 'Limpeza de pisos', 'Vidros internos'],
        excluded: ['Remoção de entulho', 'Pintura de retoques'],
        estimatedDuration: '6-8 horas', category: 'Limpeza',
      },
    ],
    badges: ['Preço Justo IA', 'Verificado'],
    location: 'São Paulo, SP', areaKm: 18, memberSince: '2021-11-05', verified: true,
    languages: ['Português'], availability: defaultAvailability,
  },
  {
    id: 'p5', name: 'Fernando Lima', category: 'Hidráulica',
    rating: 4.6, reviews: 78, completedJobs: 245, completionRate: 95, responseTime: '< 25 min', price: 180,
    bio: 'Encanador com 12 anos de experiência. Especialista em detecção de vazamentos, reparos e instalações hidráulicas completas.',
    avatar: 'https://picsum.photos/seed/fernando/150/150',
    portfolio: [
      { url: 'https://picsum.photos/seed/hydro1/400/300', title: 'Reparo de vazamento' },
    ],
    services: [
      {
        id: 's9', name: 'Reparo de Vazamento', price: 180, priceType: 'starting',
        description: 'Identificação e reparo de vazamentos em tubulação.',
        included: ['Detecção do ponto', 'Reparo', 'Teste de pressão'],
        excluded: ['Quebra e recomposição de parede', 'Material extra'],
        estimatedDuration: '2-4 horas', category: 'Hidráulica',
      },
      {
        id: 's10', name: 'Instalação de Torneira/Misturador', price: 100, priceType: 'fixed',
        description: 'Instalação ou troca de torneiras e misturadores.',
        included: ['Instalação', 'Vedação', 'Teste'],
        excluded: ['Torneira (por conta do cliente)'],
        estimatedDuration: '1 hora', category: 'Hidráulica',
      },
    ],
    badges: ['MeChama Academy'],
    location: 'São Paulo, SP', areaKm: 22, memberSince: '2022-06-12', verified: true,
    languages: ['Português'], availability: defaultAvailability,
  },
  {
    id: 'p6', name: 'Lucas Pereira', category: 'Montagem',
    rating: 4.9, reviews: 203, completedJobs: 480, completionRate: 99, responseTime: '< 15 min', price: 120,
    bio: 'Montador profissional de móveis. Monto qualquer marca: IKEA, Tok&Stok, MadeiraMadeira e mais. Rapidez e capricho.',
    avatar: 'https://picsum.photos/seed/lucas/150/150',
    portfolio: [
      { url: 'https://picsum.photos/seed/mount1/400/300', title: 'Cozinha planejada' },
      { url: 'https://picsum.photos/seed/mount2/400/300', title: 'Home office completo' },
      { url: 'https://picsum.photos/seed/mount3/400/300', title: 'Quarto de casal' },
    ],
    services: [
      {
        id: 's11', name: 'Montagem de Móvel (por peça)', price: 80, priceType: 'starting',
        description: 'Montagem de um móvel de qualquer marca.',
        included: ['Montagem completa', 'Nivelamento', 'Fixação na parede (se aplicável)'],
        excluded: ['Furação em concreto', 'Ajustes em móvel danificado'],
        estimatedDuration: '1-3 horas', category: 'Montagem',
      },
      {
        id: 's12', name: 'Montagem Cozinha Completa', price: 500, priceType: 'starting',
        description: 'Montagem de cozinha planejada completa.',
        included: ['Montagem de todos os módulos', 'Ajustes de portas', 'Fixação'],
        excluded: ['Corte de bancada', 'Instalação hidráulica'],
        estimatedDuration: '1-2 dias', category: 'Montagem',
      },
    ],
    badges: ['Top Avaliado', 'Verificado', 'Preço Justo IA'],
    location: 'São Paulo, SP', areaKm: 30, memberSince: '2021-02-28', verified: true,
    languages: ['Português', 'Inglês'], availability: defaultAvailability,
  },
];

export const MOCK_ORDERS: Order[] = [
  {
    id: 'ord1', clientName: 'Você', proId: 'p1', proName: 'Carlos Silva',
    proAvatar: 'https://picsum.photos/seed/carlos/150/150', serviceId: 's1',
    serviceName: 'Instalação Split 12.000 BTUs',
    problemDescription: 'Preciso instalar o split no quarto do casal, parede de drywall.',
    date: '2025-07-15', time: '09:00', status: 'confirmed', paymentStatus: 'escrow', paymentMethod: 'pix',
    price: 350, fee: 35, total: 385, address: USER_ADDRESSES[0],
    timeline: [
      { status: 'created', label: 'Solicitação criada', date: '2025-07-12T10:30:00', description: 'Você solicitou o serviço' },
      { status: 'payment', label: 'Pagamento confirmado', date: '2025-07-12T10:35:00', description: 'Pix recebido — valor em custódia' },
      { status: 'confirmed', label: 'Profissional confirmou', date: '2025-07-12T11:00:00', description: 'Carlos confirmou o agendamento' },
    ],
    canCancel: true, canDispute: false, canReview: false, photos: [],
  },
  {
    id: 'ord2', clientName: 'Você', proId: 'p3', proName: 'Roberto Gomes',
    proAvatar: 'https://picsum.photos/seed/roberto/150/150', serviceId: 's5',
    serviceName: 'Instalação de Chuveiro',
    problemDescription: 'Trocar chuveiro antigo no banheiro social.',
    date: '2025-07-10', time: '14:00', status: 'completed', paymentStatus: 'released', paymentMethod: 'card',
    price: 120, fee: 12, total: 132, address: USER_ADDRESSES[0],
    timeline: [
      { status: 'created', label: 'Solicitação criada', date: '2025-07-08T09:00:00', description: 'Você solicitou o serviço' },
      { status: 'payment', label: 'Pagamento confirmado', date: '2025-07-08T09:05:00', description: 'Cartão aprovado — valor em custódia' },
      { status: 'confirmed', label: 'Profissional confirmou', date: '2025-07-08T10:00:00', description: 'Roberto confirmou o agendamento' },
      { status: 'in_progress', label: 'Serviço iniciado', date: '2025-07-10T14:00:00', description: 'Profissional chegou ao local' },
      { status: 'completed', label: 'Serviço concluído', date: '2025-07-10T15:30:00', description: 'Instalação finalizada com sucesso' },
      { status: 'released', label: 'Pagamento liberado', date: '2025-07-10T15:35:00', description: 'Valor liberado para o profissional' },
    ],
    canCancel: false, canDispute: true, canReview: true, photos: [],
  },
  {
    id: 'ord3', clientName: 'Você', proId: 'p2', proName: 'Ana Souza',
    proAvatar: 'https://picsum.photos/seed/ana/150/150', serviceId: 's3',
    serviceName: 'Pintura de Quarto (até 15m²)',
    problemDescription: 'Pintar o quarto de hóspedes, paredes brancas, cor nova: azul acinzentado.',
    date: '2025-07-20', time: '08:00', status: 'awaiting_payment', paymentStatus: 'pending', paymentMethod: 'pix',
    price: 400, fee: 40, total: 440, address: USER_ADDRESSES[0],
    timeline: [
      { status: 'created', label: 'Solicitação criada', date: '2025-07-14T16:00:00', description: 'Você solicitou o serviço' },
    ],
    canCancel: true, canDispute: false, canReview: false, photos: [],
  },
  {
    id: 'ord4', clientName: 'Você', proId: 'p4', proName: 'Mariana Costa',
    proAvatar: 'https://picsum.photos/seed/mariana/150/150', serviceId: 's7',
    serviceName: 'Limpeza Residencial Completa',
    problemDescription: 'Limpeza geral do apartamento antes de uma visita.',
    date: '2025-07-05', time: '10:00', status: 'completed', paymentStatus: 'released', paymentMethod: 'wallet',
    price: 200, fee: 20, total: 220, address: USER_ADDRESSES[0],
    timeline: [
      { status: 'created', label: 'Solicitação criada', date: '2025-07-03T08:00:00', description: 'Você solicitou o serviço' },
      { status: 'payment', label: 'Pagamento confirmado', date: '2025-07-03T08:02:00', description: 'Saldo MeChama Pay debitado' },
      { status: 'confirmed', label: 'Profissional confirmou', date: '2025-07-03T09:00:00', description: 'Mariana confirmou o agendamento' },
      { status: 'in_progress', label: 'Serviço iniciado', date: '2025-07-05T10:00:00', description: 'Profissional chegou ao local' },
      { status: 'completed', label: 'Serviço concluído', date: '2025-07-05T15:00:00', description: 'Limpeza finalizada' },
      { status: 'released', label: 'Pagamento liberado', date: '2025-07-05T15:05:00', description: 'Valor liberado para a profissional' },
    ],
    canCancel: false, canDispute: false, canReview: false, photos: [],
  },
  {
    id: 'ord5', clientName: 'Você', proId: 'p6', proName: 'Lucas Pereira',
    proAvatar: 'https://picsum.photos/seed/lucas/150/150', serviceId: 's11',
    serviceName: 'Montagem de Móvel',
    problemDescription: 'Montar estante Billy IKEA no escritório.',
    date: '2025-07-18', time: '11:00', status: 'in_progress', paymentStatus: 'escrow', paymentMethod: 'card',
    price: 80, fee: 8, total: 88, address: USER_ADDRESSES[1],
    timeline: [
      { status: 'created', label: 'Solicitação criada', date: '2025-07-16T14:00:00', description: 'Você solicitou o serviço' },
      { status: 'payment', label: 'Pagamento confirmado', date: '2025-07-16T14:03:00', description: 'Cartão aprovado — valor em custódia' },
      { status: 'confirmed', label: 'Profissional confirmou', date: '2025-07-16T15:00:00', description: 'Lucas confirmou o agendamento' },
      { status: 'in_progress', label: 'Serviço iniciado', date: '2025-07-18T11:00:00', description: 'Profissional chegou ao local' },
    ],
    canCancel: false, canDispute: true, canReview: false, photos: [],
  },
];

export const MOCK_REVIEWS: Review[] = [
  { id: 'rev1', orderId: 'ord2', clientName: 'João M.', clientAvatar: 'https://picsum.photos/seed/joao/50/50', rating: 5, comment: 'Excelente profissional! Chegou no horário e fez o serviço rapidamente.', date: '2025-07-10', proId: 'p3', proResponse: 'Obrigado, João! Foi um prazer atendê-lo.' },
  { id: 'rev2', orderId: 'ord4', clientName: 'Maria S.', clientAvatar: 'https://picsum.photos/seed/maria/50/50', rating: 4, comment: 'Bom trabalho, apartamento ficou limpo. Só atrasou um pouco.', date: '2025-07-05', proId: 'p4' },
  { id: 'rev3', orderId: '', clientName: 'Pedro R.', clientAvatar: 'https://picsum.photos/seed/pedro/50/50', rating: 5, comment: 'Carlos é demais! Instalou meu ar-condicionado com muita técnica.', date: '2025-06-28', proId: 'p1' },
  { id: 'rev4', orderId: '', clientName: 'Ana L.', clientAvatar: 'https://picsum.photos/seed/anal/50/50', rating: 5, comment: 'Lucas montou toda a cozinha em um dia. Super organizado!', date: '2025-06-20', proId: 'p6' },
  { id: 'rev5', orderId: '', clientName: 'Carla B.', clientAvatar: 'https://picsum.photos/seed/carla/50/50', rating: 4, comment: 'Ana fez um trabalho bonito na textura da sala. Recomendo!', date: '2025-06-15', proId: 'p2' },
];

export const MOCK_COURSES: Course[] = [
  {
    id: 'c1', title: 'Atendimento ao Cliente 5 Estrelas',
    description: 'Aprenda técnicas de comunicação, pontualidade e como encantar seus clientes.',
    duration: '2h 30min', level: 'Básico',
    modules: [
      { id: 'm1', title: 'Primeira Impressão', duration: '20min', completed: true },
      { id: 'm2', title: 'Comunicação Profissional', duration: '30min', completed: true },
      { id: 'm3', title: 'Gestão de Expectativas', duration: '25min', completed: false },
      { id: 'm4', title: 'Lidando com Reclamações', duration: '35min', completed: false },
      { id: 'm5', title: 'Fidelização de Clientes', duration: '40min', completed: false },
    ],
    enrolled: true, progress: 40, certification: 'Certificado de Atendimento Premium',
    category: 'Geral', image: 'https://picsum.photos/seed/course1/400/200',
  },
  {
    id: 'c2', title: 'Precificação Inteligente para Autônomos',
    description: 'Descubra como precificar seus serviços de forma competitiva sem perder lucratividade.',
    duration: '1h 45min', level: 'Intermediário',
    modules: [
      { id: 'm6', title: 'Custos Fixos e Variáveis', duration: '25min', completed: false },
      { id: 'm7', title: 'Análise de Mercado', duration: '30min', completed: false },
      { id: 'm8', title: 'Margem e Markup', duration: '25min', completed: false },
      { id: 'm9', title: 'Estratégia de Preços', duration: '25min', completed: false },
    ],
    enrolled: false, progress: 0, certification: 'Certificado de Precificação',
    category: 'Negócios', image: 'https://picsum.photos/seed/course2/400/200',
  },
  {
    id: 'c3', title: 'Segurança em Instalações Elétricas – NR-10',
    description: 'Curso essencial sobre segurança em serviços de eletricidade conforme NR-10.',
    duration: '4h', level: 'Avançado',
    modules: [
      { id: 'm10', title: 'Riscos Elétricos', duration: '40min', completed: false },
      { id: 'm11', title: 'Medidas de Proteção', duration: '45min', completed: false },
      { id: 'm12', title: 'EPIs obrigatórios', duration: '30min', completed: false },
      { id: 'm13', title: 'Procedimentos de Emergência', duration: '35min', completed: false },
      { id: 'm14', title: 'Normas e Regulamentos', duration: '50min', completed: false },
      { id: 'm15', title: 'Avaliação Final', duration: '40min', completed: false },
    ],
    enrolled: false, progress: 0, certification: 'Certificado NR-10',
    category: 'Elétrica', image: 'https://picsum.photos/seed/course3/400/200',
  },
  {
    id: 'c4', title: 'Marketing Digital para Profissionais',
    description: 'Como usar redes sociais e o perfil MeChama para atrair mais clientes.',
    duration: '2h', level: 'Básico',
    modules: [
      { id: 'm16', title: 'Seu Perfil Profissional', duration: '25min', completed: false },
      { id: 'm17', title: 'Fotos que Vendem', duration: '30min', completed: false },
      { id: 'm18', title: 'Redes Sociais', duration: '35min', completed: false },
      { id: 'm19', title: 'Depoimentos e Portfólio', duration: '30min', completed: false },
    ],
    enrolled: false, progress: 0, certification: 'Certificado de Marketing Digital',
    category: 'Marketing', image: 'https://picsum.photos/seed/course4/400/200',
  },
];

export const MOCK_WALLET_TRANSACTIONS: WalletTransaction[] = [
  { id: 'wt1', title: 'Pagamento recebido', description: 'Instalação de Chuveiro – João M.', date: '2025-07-10', amount: 108, type: 'in', category: 'service' },
  { id: 'wt2', title: 'Saque Pix', description: 'Transferência para conta pessoal', date: '2025-07-09', amount: 500, type: 'out', category: 'withdrawal' },
  { id: 'wt3', title: 'Pagamento recebido', description: 'Limpeza Residencial – Maria S.', date: '2025-07-05', amount: 180, type: 'in', category: 'service' },
  { id: 'wt4', title: 'Bônus indicação', description: 'Indicação aceita – Ana L.', date: '2025-07-01', amount: 25, type: 'in', category: 'bonus' },
  { id: 'wt5', title: 'Pagamento serviço', description: 'Instalação Split – Carlos Silva', date: '2025-06-28', amount: 385, type: 'out', category: 'service' },
  { id: 'wt6', title: 'Reembolso', description: 'Cancelamento – Serviço #12345', date: '2025-06-25', amount: 200, type: 'in', category: 'refund' },
  { id: 'wt7', title: 'Pagamento recebido', description: 'Montagem Estante – Pedro R.', date: '2025-06-22', amount: 72, type: 'in', category: 'service' },
  { id: 'wt8', title: 'Saque Pix', description: 'Transferência para conta pessoal', date: '2025-06-20', amount: 300, type: 'out', category: 'withdrawal' },
];

export const MOCK_COUPONS: Coupon[] = [
  { id: 'cp1', code: 'BEMVINDO20', discount: 20, discountType: 'percent', validUntil: '2025-08-31', status: 'active', description: 'Desconto de boas-vindas', minValue: 100 },
  { id: 'cp2', code: 'VERAO50', discount: 50, discountType: 'fixed', validUntil: '2025-07-31', status: 'active', description: 'Desconto de verão' },
  { id: 'cp3', code: 'FIDELIDADE15', discount: 15, discountType: 'percent', validUntil: '2025-12-31', status: 'active', description: 'Desconto fidelidade', minValue: 150 },
];

export const MOCK_NOTIFICATIONS: Notification[] = [
  { id: 'n1', type: 'order', title: 'Pedido confirmado', message: 'Carlos Silva confirmou seu agendamento para 15/07.', read: false, date: '2025-07-12T11:00:00' },
  { id: 'n2', type: 'payment', title: 'Pagamento em custódia', message: 'R$ 385,00 em custódia para Instalação Split.', read: false, date: '2025-07-12T10:35:00' },
  { id: 'n3', type: 'review', title: 'Nova avaliação recebida', message: 'João M. avaliou seu serviço com 5 estrelas!', read: true, date: '2025-07-10T16:00:00' },
  { id: 'n4', type: 'promotion', title: 'Cupom especial!', message: 'Use VERAO50 e ganhe R$50 de desconto.', read: true, date: '2025-07-08T09:00:00' },
  { id: 'n5', type: 'system', title: 'Novo curso disponível', message: 'Marketing Digital para Profissionais já está na Academy.', read: true, date: '2025-07-05T10:00:00' },
];

export const MOCK_DISPUTES: Dispute[] = [
  {
    id: 'd1', orderId: 'ord2', reason: 'Serviço incompleto',
    description: 'O profissional não testou a pressão da água após a instalação.',
    status: 'resolved_client', createdAt: '2025-07-11T10:00:00',
    resolution: 'Reembolso parcial de R$ 30,00 concedido ao cliente.',
  },
];

// ─── Helper functions ───────────────────────────────────

export function getProfessionalById(id: string): Professional | undefined {
  return PROFESSIONALS.find(p => p.id === id);
}

export function getServiceById(proId: string, serviceId: string): ServiceItem | undefined {
  const pro = getProfessionalById(proId);
  return pro?.services.find(s => s.id === serviceId);
}

export function getOrderById(id: string): Order | undefined {
  return MOCK_ORDERS.find(o => o.id === id);
}

export function getReviewsForPro(proId: string): Review[] {
  return MOCK_REVIEWS.filter(r => r.proId === proId);
}

export function getProfessionalsByCategory(category: string): Professional[] {
  return PROFESSIONALS.filter(p => p.category === category);
}

export function searchProfessionals(query: string): Professional[] {
  const lower = query.toLowerCase();
  return PROFESSIONALS.filter(p =>
    p.name.toLowerCase().includes(lower) ||
    p.category.toLowerCase().includes(lower) ||
    p.bio.toLowerCase().includes(lower) ||
    p.services.some(s => s.name.toLowerCase().includes(lower))
  );
}
