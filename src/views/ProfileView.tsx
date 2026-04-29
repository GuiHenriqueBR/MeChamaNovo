import React, { useState } from 'react';
import {
  ArrowLeft, Share2, Star, MapPin, BadgeCheck, Clock,
  Briefcase, TrendingUp, CheckCircle2, XCircle, ChevronDown, ChevronUp,
  Heart,
} from 'lucide-react';
import type { ViewState } from '../App';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { useToast } from '../components/Toast';
import { useFavorites, useProfessional, useReviews } from '../hooks/useData';

const DAY_LABELS: Record<string, string> = {
  seg: 'Segunda',
  ter: 'Terça',
  qua: 'Quarta',
  qui: 'Quinta',
  sex: 'Sexta',
  sab: 'Sábado',
  dom: 'Domingo',
};

export function ProfileView({
  proId,
  onNavigate,
}: {
  proId: string;
  onNavigate: (view: ViewState) => void;
}) {
  const { showToast } = useToast();
  const { professional: pro, loading: proLoading } = useProfessional(proId);
  const { reviews, loading: reviewsLoading } = useReviews(proId);
  const { addFavorite, favorites, removeFavorite } = useFavorites();
  const [expandedService, setExpandedService] = useState<string | null>(null);
  const [isFavoriteSubmitting, setIsFavoriteSubmitting] = useState(false);

  if (proLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!pro) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-500">Profissional não encontrado</p>
      </div>
    );
  }

  const handleShare = () => {
    showToast('Link copiado para a área de transferência!', 'success');
  };

  const toggleService = (serviceId: string) => {
    setExpandedService((prev) => (prev === serviceId ? null : serviceId));
  };

  const isFavorited = favorites.some(favorite => favorite.id === pro.id);

  const handleFavoriteToggle = async () => {
    setIsFavoriteSubmitting(true);
    const { error } = isFavorited ? await removeFavorite(pro.id) : await addFavorite(pro.id);
    setIsFavoriteSubmitting(false);

    if (error) {
      showToast(error, 'error');
      return;
    }

    showToast(isFavorited ? 'Removido dos favoritos' : 'Adicionado aos favoritos!', isFavorited ? 'info' : 'success');
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('pt-BR', { year: 'numeric', month: 'long' });
  };

  return (
    <div className="flex flex-col min-h-full bg-gray-50 pb-28">
      {/* Cover + Header Buttons */}
      <div className="relative h-52 bg-gray-200">
        <img
          src={pro.portfolio[0]?.url}
          alt="Capa"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute top-12 left-4 right-4 flex justify-between">
          <button
            onClick={() => onNavigate({ name: 'home' })}
            className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <button
            onClick={handleShare}
            className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30"
          >
            <Share2 className="w-6 h-6" />
          </button>
          <button
            onClick={() => void handleFavoriteToggle()}
            disabled={isFavoriteSubmitting}
            className={cn(
              'p-2 backdrop-blur-md rounded-full hover:bg-white/30',
              isFavorited ? 'bg-red-500/80 text-white' : 'bg-white/20 text-white',
            )}
          >
            <Heart className={cn('w-6 h-6', isFavorited && 'fill-current')} />
          </button>
        </div>
      </div>

      {/* Profile Card */}
      <div className="px-4 relative -mt-14">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-5 shadow-lg border border-gray-100"
        >
          <div className="flex justify-between items-start">
            <img
              src={pro.avatar}
              alt={pro.name}
              className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-sm -mt-14"
            />
            <div className="flex items-center bg-yellow-50 px-2.5 py-1 rounded-lg">
              <Star className="w-4 h-4 text-yellow-500 fill-current mr-1" />
              <span className="font-bold text-yellow-700">{pro.rating}</span>
              <span className="text-xs text-yellow-600 ml-1">({pro.reviews})</span>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900">{pro.name}</h1>
            {pro.verified && <BadgeCheck className="w-5 h-5 text-green-600 flex-shrink-0" />}
          </div>
          <p className="text-blue-600 font-medium">{pro.category}</p>

          <div className="flex items-center text-sm text-gray-500 mt-2">
            <MapPin className="w-4 h-4 mr-1 flex-shrink-0" />
            {pro.location} · Atende até {pro.areaKm}km
          </div>

          <p className="text-xs text-gray-400 mt-1">
            Membro desde {formatDate(pro.memberSince)}
          </p>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-gray-100">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-gray-900 font-bold">
                <Briefcase className="w-4 h-4 text-blue-600" />
                {pro.completedJobs}
              </div>
              <p className="text-[10px] text-gray-500 mt-0.5">Serviços</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-gray-900 font-bold">
                <TrendingUp className="w-4 h-4 text-blue-600" />
                {pro.completionRate}%
              </div>
              <p className="text-[10px] text-gray-500 mt-0.5">Conclusão</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-gray-900 font-bold">
                <Clock className="w-4 h-4 text-blue-600" />
                {pro.responseTime}
              </div>
              <p className="text-[10px] text-gray-500 mt-0.5">Resposta</p>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="px-4 space-y-8 mt-6">
        {/* Bio */}
        <section>
          <h2 className="text-lg font-bold text-gray-900 mb-2">Sobre</h2>
          <p className="text-gray-600 text-sm leading-relaxed">{pro.bio}</p>
        </section>

        {/* Badges */}
        <section>
          <h2 className="text-lg font-bold text-gray-900 mb-3">Selos</h2>
          <div className="flex flex-wrap gap-2">
            {pro.badges.map((badge) => (
              <div
                key={badge}
                className="flex items-center text-xs px-3 py-1.5 bg-green-50 text-green-700 rounded-full font-medium border border-green-100"
              >
                <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                {badge}
              </div>
            ))}
          </div>
        </section>

        {/* Languages */}
        <section>
          <h2 className="text-lg font-bold text-gray-900 mb-3">Idiomas</h2>
          <div className="flex flex-wrap gap-2">
            {pro.languages.map((lang) => (
              <span
                key={lang}
                className="text-sm px-3 py-1 bg-gray-100 text-gray-700 rounded-full"
              >
                {lang}
              </span>
            ))}
          </div>
        </section>

        {/* Portfolio Carousel */}
        <section>
          <h2 className="text-lg font-bold text-gray-900 mb-3">Portfólio</h2>
          <div className="flex space-x-3 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
            {pro.portfolio.map((item, idx) => (
              <div key={idx} className="flex-shrink-0 w-44">
                <img
                  src={item.url}
                  alt={item.title}
                  className="w-full h-32 rounded-xl object-cover shadow-sm border border-gray-200"
                />
                <p className="text-xs text-gray-600 font-medium mt-1.5 text-center">{item.title}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Services */}
        <section>
          <h2 className="text-lg font-bold text-gray-900 mb-3">Serviços e Preços</h2>
          <div className="space-y-3">
            {pro.services.map((service, index) => {
              const isExpanded = expandedService === service.id;
              return (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.08 }}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
                >
                  <button
                    onClick={() => toggleService(service.id)}
                    className="w-full p-4 text-left"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1 pr-3">
                        <h3 className="font-bold text-gray-900">{service.name}</h3>
                        <p className="text-sm text-gray-500 mt-1">{service.description}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <span className="font-bold text-blue-600">R$ {service.price}</span>
                        <p className="text-[10px] text-gray-400">
                          {service.priceType === 'starting' ? 'a partir de' : 'preço fixo'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-gray-400 flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {service.estimatedDuration}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                  </button>

                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      className="px-4 pb-4 border-t border-gray-100"
                    >
                      <div className="pt-3 space-y-3">
                        <div>
                          <p className="text-xs font-semibold text-gray-700 mb-1.5">Incluso:</p>
                          {service.included.map((item) => (
                            <div key={item} className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                              <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                              {item}
                            </div>
                          ))}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-gray-700 mb-1.5">Não incluso:</p>
                          {service.excluded.map((item) => (
                            <div key={item} className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                              <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                              {item}
                            </div>
                          ))}
                        </div>
                      </div>
                      <motion.button
                        whileTap={{ scale: 0.98 }}
                        onClick={() =>
                          onNavigate({ name: 'checkout', proId: pro.id, serviceId: service.id })
                        }
                        className="w-full mt-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
                      >
                        Selecionar Serviço
                      </motion.button>
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Reviews */}
        {reviews.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-3">
              Avaliações ({reviews.length})
            </h2>
            <div className="space-y-4">
              {reviews.map((review) => (
                <motion.div
                  key={review.id}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={review.clientAvatar}
                      alt={review.clientName}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <h4 className="font-semibold text-gray-900 text-sm">{review.clientName}</h4>
                        <span className="text-xs text-gray-400 flex-shrink-0">
                          {new Date(review.date).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5 mt-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={cn(
                              'w-3.5 h-3.5',
                              i < review.rating
                                ? 'text-yellow-500 fill-current'
                                : 'text-gray-200',
                            )}
                          />
                        ))}
                      </div>
                      <p className="text-sm text-gray-600 mt-2">{review.comment}</p>

                      {review.proResponse && (
                        <div className="mt-3 bg-gray-50 p-3 rounded-xl border-l-2 border-blue-500">
                          <p className="text-xs font-semibold text-gray-700 mb-1">
                            Resposta de {pro.name}
                          </p>
                          <p className="text-sm text-gray-600">{review.proResponse}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* Availability */}
        <section>
          <h2 className="text-lg font-bold text-gray-900 mb-3">Disponibilidade</h2>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {Object.entries(pro.availability).map(([day, slots]) => (
              <div
                key={day}
                className="flex items-center justify-between px-4 py-3 border-b border-gray-50 last:border-b-0"
              >
                <span className="text-sm font-medium text-gray-700 w-20">
                  {DAY_LABELS[day] ?? day}
                </span>
                <div className="flex flex-wrap gap-2">
                  {slots.map((slot, idx) => (
                    <span
                      key={idx}
                      className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md border border-blue-100"
                    >
                      {slot.start} – {slot.end}
                    </span>
                  ))}
                </div>
              </div>
            ))}
            {!pro.availability['dom'] && (
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50 last:border-b-0">
                <span className="text-sm font-medium text-gray-700 w-20">Domingo</span>
                <span className="text-xs text-gray-400">Indisponível</span>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Fixed Bottom Bar */}
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', damping: 20, stiffness: 100 }}
        className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-gray-200 p-4 pb-safe z-30"
      >
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            const firstService = pro.services[0];
            if (firstService) {
              onNavigate({ name: 'checkout', proId: pro.id, serviceId: firstService.id });
            }
          }}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-lg transition-colors"
        >
          Agendar com {pro.name.split(' ')[0]}
        </motion.button>
      </motion.div>
    </div>
  );
}
