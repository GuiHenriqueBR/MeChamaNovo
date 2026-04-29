import { useState } from 'react';
import {
  Search, Star, ShieldCheck, ChevronRight, ChevronDown, Brain,
  BadgeCheck, Headphones, ArrowRight, Briefcase, Zap,
  Heart, Gift, HelpCircle, Bell, Wind, Paintbrush, Droplets,
  Sparkles, Wrench, Leaf, Hammer,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { Logo } from '../components/Logo';
import { useCategories, useProfessionals, useReviews } from '../hooks/useData';
import { cn } from '../lib/utils';
import type { ComponentType, FormEvent } from 'react';
import type { ViewState } from '../App';

const CATEGORY_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  Droplets,
  Hammer,
  Leaf,
  Paintbrush,
  Sparkles,
  Wind,
  Wrench,
  Zap,
};

const STEPS = [
  { number: 1, title: 'Descreva', description: 'Conte o que você precisa e envie fotos do problema.' },
  { number: 2, title: 'Conecte-se', description: 'Encontre profissionais verificados, compare avaliações e preços.' },
  { number: 3, title: 'Pague com segurança', description: 'O pagamento fica em custódia até você aprovar o serviço.' },
];

const TRUST_CARDS = [
  { icon: ShieldCheck, title: 'Custódia Segura', description: 'Seu dinheiro protegido até aprovar o serviço.', color: 'text-blue-600 bg-blue-50' },
  { icon: Brain, title: 'Preço Justo IA', description: 'Inteligência artificial garante preços competitivos.', color: 'text-purple-600 bg-purple-50' },
  { icon: BadgeCheck, title: 'Profissionais Verificados', description: 'Todos passam por validação de identidade e qualificação.', color: 'text-green-600 bg-green-50' },
  { icon: Headphones, title: 'Suporte 24h', description: 'Equipe disponível a qualquer hora para te ajudar.', color: 'text-orange-600 bg-orange-50' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

export function HomeView({ onNavigate }: { onNavigate: (view: ViewState) => void }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const { categories, loading: categoriesLoading } = useCategories();
  const { professionals, loading: prosLoading } = useProfessionals();
  const { reviews, loading: reviewsLoading } = useReviews();
  const averageRating = professionals.length > 0
    ? professionals.reduce((sum, professional) => sum + professional.rating, 0) / professionals.length
    : 0;
  const averageRatingLabel = professionals.length > 0 ? averageRating.toFixed(1) : '—';
  const featuredReviews = reviews.slice(0, 4);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onNavigate({ name: 'search', query: searchQuery });
    }
  };

  return (
    <div className="flex flex-col min-h-full bg-gray-50 pb-20">
      {/* Hero */}
      <header className="bg-gradient-to-b from-blue-600 to-blue-700 px-4 pt-14 pb-10 rounded-b-3xl shadow-lg">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <Logo showText={false} size="sm" />
            <p className="text-blue-100 text-sm">Bem-vindo ao MeChama</p>
          </div>
          <h1 className="text-white text-2xl font-bold mt-1">Olá! O que você precisa?</h1>
        </motion.div>

        <form onSubmit={handleSearch} className="relative mb-5">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-4 py-3.5 rounded-xl bg-white placeholder-gray-400 text-gray-900 focus:outline-none focus:ring-2 focus:ring-white shadow-sm text-sm"
            placeholder="Ex: instalar ar-condicionado, pintar quarto..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>

        <div className="flex gap-3">
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => onNavigate({ name: 'search' })}
            className="flex-1 bg-white text-blue-700 font-semibold py-3 rounded-xl text-sm shadow-sm flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" />
            Buscar Profissional
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => onNavigate({ name: 'login' })}
            className="flex-1 bg-blue-500/30 text-white font-semibold py-3 rounded-xl text-sm border border-white/30 flex items-center justify-center gap-2"
          >
            <Briefcase className="w-4 h-4" />
            Sou Profissional
          </motion.button>
        </div>
      </header>

      <div className="px-4 py-6 space-y-10">
        {/* Categories 2×4 */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-gray-900">Categorias</h2>
            <button
              onClick={() => onNavigate({ name: 'search' })}
              className="text-sm text-blue-600 font-medium flex items-center gap-1"
            >
              Ver todas <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-4 gap-3">
            {categoriesLoading ? Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center p-3 bg-white rounded-2xl animate-pulse">
                <div className="w-11 h-11 bg-gray-200 rounded-full mb-2" />
                <div className="h-3 w-12 bg-gray-200 rounded" />
              </div>
            )) : categories.map((cat) => {
              const IconComponent = CATEGORY_ICONS[cat.icon];
              return (
                <motion.button
                  key={cat.id}
                  variants={itemVariants}
                  whileTap={{ scale: 0.93 }}
                  onClick={() => onNavigate({ name: 'search', category: cat.name })}
                  className="flex flex-col items-center justify-center p-3 bg-white rounded-2xl shadow-sm border border-gray-100 hover:border-blue-200 transition-colors"
                >
                  <div className="w-11 h-11 bg-blue-50 rounded-full flex items-center justify-center mb-2 text-blue-600">
                    {IconComponent && <IconComponent className="w-5 h-5" />}
                  </div>
                  <span className="text-[11px] font-medium text-gray-700 text-center leading-tight">{cat.name}</span>
                  <span className="text-[9px] text-gray-400 text-center mt-0.5 leading-tight">{cat.description}</span>
                </motion.button>
              );
            })}
          </motion.div>
        </section>

        {/* SOS Emergency Banner */}
        <motion.section
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl p-5 shadow-md relative overflow-hidden"
        >
          <div className="absolute -right-6 -top-6 w-28 h-28 bg-white/10 rounded-full blur-2xl" />
          <div className="relative z-10 flex items-center gap-4">
            <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center flex-shrink-0">
              <Zap className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-white font-bold text-lg">SOS Emergência</h3>
              <p className="text-white/80 text-sm mt-0.5">Precisa de um profissional agora? Encontre os melhores em minutos.</p>
            </div>
          </div>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => onNavigate({ name: 'sos' })}
            className="mt-4 w-full bg-white text-red-600 font-bold py-3 rounded-xl shadow-sm flex items-center justify-center gap-2"
          >
            <Zap className="w-4 h-4" />
            Acionar SOS Agora
          </motion.button>
        </motion.section>

        {/* Quick Links */}
        <section>
          <div className="flex gap-3 overflow-x-auto scrollbar-hide -mx-4 px-4">
            {[
              { icon: Heart, label: 'Favoritos', view: { name: 'favorites' } as ViewState, color: 'text-red-500 bg-red-50' },
              { icon: Bell, label: 'Avisos', view: { name: 'notifications' } as ViewState, color: 'text-blue-500 bg-blue-50' },
              { icon: Gift, label: 'Indicar', view: { name: 'referral' } as ViewState, color: 'text-purple-500 bg-purple-50' },
              { icon: HelpCircle, label: 'Ajuda', view: { name: 'help' } as ViewState, color: 'text-orange-500 bg-orange-50' },
            ].map((item) => (
              <motion.button
                key={item.label}
                whileTap={{ scale: 0.95 }}
                onClick={() => onNavigate(item.view)}
                className="flex flex-col items-center gap-1.5 flex-shrink-0"
              >
                <div className={cn('w-12 h-12 rounded-2xl flex items-center justify-center', item.color)}>
                  <item.icon className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-medium text-gray-600">{item.label}</span>
              </motion.button>
            ))}
          </div>
        </section>

        {/* Como Funciona */}
        <section>
          <h2 className="text-lg font-bold text-gray-900 mb-4">Como Funciona</h2>
          <motion.div variants={containerVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.3 }} className="space-y-4">
            {STEPS.map((step) => (
              <motion.div key={step.number} variants={itemVariants} className="flex items-start gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-lg flex-shrink-0">
                  {step.number}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">{step.title}</h3>
                  <p className="text-sm text-gray-500 mt-0.5">{step.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* Trust / Benefits */}
        <section>
          <h2 className="text-lg font-bold text-gray-900 mb-4">Por que escolher o MeChama?</h2>
          <motion.div variants={containerVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} className="grid grid-cols-2 gap-3">
            {TRUST_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <motion.div key={card.title} variants={itemVariants} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mb-3', card.color)}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-gray-900 text-sm">{card.title}</h3>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">{card.description}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </section>

        {/* Social Proof */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-white shadow-md"
        >
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <p className="text-3xl font-bold">{professionals.length}</p>
              <p className="text-sm text-blue-100 mt-1">Profissionais disponíveis</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1">
                <p className="text-3xl font-bold">{averageRatingLabel}</p>
                <Star className="w-6 h-6 fill-current text-yellow-300" />
              </div>
              <p className="text-sm text-blue-100 mt-1">Média de avaliação</p>
            </div>
          </div>
        </motion.section>

        {/* Featured Reviews */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-gray-900">O que dizem nossos clientes</h2>
          </div>
          <div className="flex space-x-3 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
            {reviewsLoading ? Array.from({ length: 2 }).map((_, index) => (
              <div key={index} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex-shrink-0 w-72 animate-pulse">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-full bg-gray-200" />
                  <div className="space-y-2">
                    <div className="h-3 w-24 bg-gray-200 rounded" />
                    <div className="h-3 w-16 bg-gray-200 rounded" />
                  </div>
                </div>
                <div className="h-12 bg-gray-100 rounded" />
              </div>
            )) : featuredReviews.length > 0 ? featuredReviews.map((review, index) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex-shrink-0 w-72"
              >
                <div className="flex items-center gap-3 mb-2">
                  {review.clientAvatar ? (
                    <img src={review.clientAvatar} alt={review.clientName} className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center text-sm font-bold">
                      {review.clientName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm truncate">{review.clientName}</p>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={cn('w-3 h-3', i < review.rating ? 'text-yellow-500 fill-current' : 'text-gray-200')} />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-sm text-gray-600 line-clamp-3">{review.comment}</p>
              </motion.div>
            )) : (
              <div className="w-full bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-center">
                <p className="text-sm font-semibold text-gray-900">Nenhum depoimento publicado ainda</p>
                <p className="text-xs text-gray-500 mt-1">As avaliações reais aparecerão aqui após serviços concluídos.</p>
              </div>
            )}
          </div>
        </section>

        {/* Featured Pros – Horizontal Scroll */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-gray-900">Profissionais em Destaque</h2>
            <button onClick={() => onNavigate({ name: 'search' })} className="text-sm text-blue-600 font-medium flex items-center gap-1">
              Ver todos <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="flex space-x-4 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
            {prosLoading ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 flex-shrink-0 w-56 animate-pulse">
                <div className="h-24 bg-gray-200 rounded-t-2xl" />
                <div className="p-3"><div className="w-12 h-12 bg-gray-200 rounded-full" /><div className="h-4 bg-gray-200 rounded mt-2 w-28" /><div className="h-3 bg-gray-200 rounded mt-1 w-20" /></div>
              </div>
            )) : professionals.map((pro, index) => (
              <motion.div
                key={pro.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.08 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate({ name: 'profile', proId: pro.id })}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 flex-shrink-0 w-56 cursor-pointer overflow-hidden"
              >
                <div className="h-24 bg-gray-200 relative">
                  <img src={pro.portfolio[0]?.url} alt={pro.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                </div>
                <div className="p-3 -mt-6 relative">
                  <img src={pro.avatar} alt={pro.name} className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm" />
                  <h3 className="font-bold text-gray-900 text-sm mt-2">{pro.name}</h3>
                  <p className="text-xs text-gray-500">{pro.category}</p>
                  <div className="flex items-center mt-1.5">
                    <Star className="w-3.5 h-3.5 text-yellow-500 fill-current" />
                    <span className="text-xs font-semibold text-gray-700 ml-1">{pro.rating}</span>
                    <span className="text-xs text-gray-400 ml-1">({pro.reviews})</span>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {pro.badges.slice(0, 2).map((badge) => (
                      <span key={badge} className="text-[9px] px-1.5 py-0.5 bg-green-50 text-green-700 rounded-full font-medium border border-green-100">
                        {badge}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section>
          <h2 className="text-lg font-bold text-gray-900 mb-4">Perguntas Frequentes</h2>
          <div className="space-y-3">
            {[
              { q: 'O que é o MeChama?', a: 'MeChama é a plataforma que conecta você a profissionais verificados de diversos serviços, com pagamento seguro via custódia.' },
              { q: 'Como funciona o pagamento por custódia?', a: 'O valor pago fica retido na plataforma até você confirmar que o serviço foi concluído satisfatoriamente. Isso protege ambas as partes.' },
              { q: 'Os profissionais são verificados?', a: 'Sim! Todos passam por verificação de identidade, qualificações e antecedentes. Além disso, nosso sistema de avaliações ajuda a manter a qualidade.' },
              { q: 'Posso cancelar um serviço?', a: 'Sim, você pode cancelar gratuitamente até 24 horas antes do horário agendado. Cancelamentos tardios podem ter uma taxa.' },
              { q: 'Como funciona o SOS Emergência?', a: 'Nosso modo SOS encontra profissionais disponíveis imediatamente na sua região, priorizando os melhor avaliados e mais próximos.' },
              { q: 'Como faço para indicar um amigo?', a: 'Acesse o programa de indicações no menu. Compartilhe seu código e ganhe créditos quando seu amigo completar o primeiro serviço.' },
            ].map((faq, idx) => (
              <div key={idx} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <button
                  onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between p-4 text-left"
                >
                  <span className="text-sm font-semibold text-gray-900 pr-4">{faq.q}</span>
                  <ChevronDown
                    className={cn(
                      'w-5 h-5 text-gray-400 flex-shrink-0 transition-transform duration-200',
                      expandedFaq === idx && 'rotate-180'
                    )}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {expandedFaq === idx && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <p className="px-4 pb-4 text-sm text-gray-600 leading-relaxed">{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </section>

        {/* Footer CTA */}
        <motion.section initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center py-6">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Pronto para começar?</h2>
          <p className="text-sm text-gray-500 mb-5">Encontre o profissional ideal em minutos.</p>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => onNavigate({ name: 'search' })}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-8 rounded-xl shadow-lg transition-colors inline-flex items-center gap-2"
          >
            Buscar Agora
            <ArrowRight className="w-5 h-5" />
          </motion.button>
        </motion.section>
      </div>
    </div>
  );
}
