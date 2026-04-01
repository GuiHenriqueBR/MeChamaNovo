export const CATEGORIES = [
  { id: '1', name: 'Ar-condicionado', icon: 'Wind' },
  { id: '2', name: 'Pintura', icon: 'Paintbrush' },
  { id: '3', name: 'Elétrica', icon: 'Zap' },
  { id: '4', name: 'Hidráulica', icon: 'Droplets' },
  { id: '5', name: 'Limpeza', icon: 'Sparkles' },
  { id: '6', name: 'Montagem', icon: 'Wrench' },
];

export const PROFESSIONALS = [
  {
    id: 'p1',
    name: 'Carlos Silva',
    category: 'Ar-condicionado',
    rating: 4.9,
    reviews: 124,
    price: 250,
    bio: 'Especialista em instalação e manutenção de ar-condicionado split e janela. Trabalho rápido e limpo.',
    avatar: 'https://picsum.photos/seed/carlos/150/150',
    portfolio: [
      'https://picsum.photos/seed/ac1/400/300',
      'https://picsum.photos/seed/ac2/400/300',
      'https://picsum.photos/seed/ac3/400/300',
    ],
    services: [
      { id: 's1', name: 'Instalação Split 9.000 a 12.000 BTUs', price: 350, description: 'Incluso tubulação até 3m. Não inclui suporte externo.' },
      { id: 's2', name: 'Limpeza e Higienização', price: 150, description: 'Limpeza completa da evaporadora e condensadora.' },
    ],
    badges: ['MeChama Academy', 'Preço Justo IA'],
  },
  {
    id: 'p2',
    name: 'Ana Souza',
    category: 'Pintura',
    rating: 4.8,
    reviews: 89,
    price: 180,
    bio: 'Pintora profissional com 10 anos de experiência. Especialista em texturas e acabamentos finos.',
    avatar: 'https://picsum.photos/seed/ana/150/150',
    portfolio: [
      'https://picsum.photos/seed/paint1/400/300',
      'https://picsum.photos/seed/paint2/400/300',
    ],
    services: [
      { id: 's3', name: 'Pintura de Quarto (até 15m²)', price: 400, description: 'Mão de obra. Tinta por conta do cliente.' },
      { id: 's4', name: 'Aplicação de Textura', price: 250, description: 'Preço por parede (até 10m²).' },
    ],
    badges: ['Preço Justo IA'],
  },
  {
    id: 'p3',
    name: 'Roberto Gomes',
    category: 'Elétrica',
    rating: 5.0,
    reviews: 210,
    price: 200,
    bio: 'Eletricista residencial e predial. Resolvo curtos, instalo chuveiros, luminárias e quadros de força.',
    avatar: 'https://picsum.photos/seed/roberto/150/150',
    portfolio: [
      'https://picsum.photos/seed/elec1/400/300',
    ],
    services: [
      { id: 's5', name: 'Instalação de Chuveiro', price: 120, description: 'Troca ou instalação nova. Fiação não inclusa se precisar passar nova.' },
      { id: 's6', name: 'Revisão de Quadro Elétrico', price: 300, description: 'Aperto de contatos, medição de corrente e laudo.' },
    ],
    badges: ['MeChama Academy', 'Top Avaliado'],
  }
];
