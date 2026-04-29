import React, { useState, useMemo } from 'react';
import { ArrowLeft, Search, Star, MapPin, SlidersHorizontal, BadgeCheck, X, Heart, Monitor } from 'lucide-react';
import type { Professional } from '../data/mock';
import type { ViewState } from '../App';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useCategories, useProfessionals } from '../hooks/useData';


const SORT_OPTIONS = [
  { value: 'rating', label: 'Melhor avaliado' },
  { value: 'price', label: 'Menor preço' },
  { value: 'distance', label: 'Mais próximo' },
] as const;

type SortOption = (typeof SORT_OPTIONS)[number]['value'];

const ALL_BADGES = ['MeChama Academy', 'Preço Justo IA', 'Top Avaliado', 'Verificado'] as const;

interface Filters {
  priceMin: string;
  priceMax: string;
  minRating: number;
  sortBy: SortOption;
  badges: string[];
  serviceType: 'all' | 'presencial' | 'online';
  location: string;
  maxDistance: number;
}

const DEFAULT_FILTERS: Filters = {
  priceMin: '',
  priceMax: '',
  minRating: 0,
  sortBy: 'rating',
  badges: [],
  serviceType: 'all',
  location: '',
  maxDistance: 0,
};

const DISTANCE_OPTIONS = [
  { value: 5, label: 'Até 5km' },
  { value: 10, label: 'Até 10km' },
  { value: 25, label: 'Até 25km' },
  { value: 0, label: 'Qualquer distância' },
] as const;

export function SearchView({
  onNavigate,
  initialQuery = '',
  initialCategory = '',
}: {
  onNavigate: (view: ViewState) => void;
  initialQuery?: string;
  initialCategory?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [showFilters, setShowFilters] = useState(false);
  const [savedPros, setSavedPros] = useState<Set<string>>(new Set());

  const toggleFavorite = (proId: string) => {
    setSavedPros((prev) => {
      const next = new Set(prev);
      if (next.has(proId)) {
        next.delete(proId);
      } else {
        next.add(proId);
      }
      return next;
    });
  };
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const { categories } = useCategories();
  const { professionals: allProfessionals, loading: prosLoading } = useProfessionals();

  const results = useMemo(() => {
    let list: Professional[];

    if (selectedCategory) {
      list = allProfessionals.filter(p => p.category === selectedCategory);
      if (query.trim()) {
        const lower = query.toLowerCase();
        list = list.filter(
          (p) =>
            p.name.toLowerCase().includes(lower) ||
            p.bio.toLowerCase().includes(lower) ||
            p.services.some((s) => s.name.toLowerCase().includes(lower)),
        );
      }
    } else if (query.trim()) {
      const lower = query.toLowerCase();
      list = allProfessionals.filter(
        (p) =>
          p.name.toLowerCase().includes(lower) ||
          p.category.toLowerCase().includes(lower) ||
          p.bio.toLowerCase().includes(lower) ||
          p.services.some((s) => s.name.toLowerCase().includes(lower)),
      );
    } else {
      list = [...allProfessionals];
    }

    if (filters.minRating > 0) {
      list = list.filter((p) => p.rating >= filters.minRating);
    }

    const minPrice = filters.priceMin ? Number(filters.priceMin) : 0;
    const maxPrice = filters.priceMax ? Number(filters.priceMax) : Infinity;
    if (minPrice > 0 || maxPrice < Infinity) {
      list = list.filter((p) => p.price >= minPrice && p.price <= maxPrice);
    }

    if (filters.badges.length > 0) {
      list = list.filter((p) => filters.badges.some((b) => p.badges.includes(b)));
    }

    const sorted = [...list];
    switch (filters.sortBy) {
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'price':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'distance':
        sorted.sort((a, b) => a.areaKm - b.areaKm);
        break;
    }

    return sorted;
  }, [query, selectedCategory, filters, allProfessionals]);

  const toggleBadge = (badge: string) => {
    setFilters((prev) => ({
      ...prev,
      badges: prev.badges.includes(badge)
        ? prev.badges.filter((b) => b !== badge)
        : [...prev.badges, badge],
    }));
  };

  const hasActiveFilters =
    filters.minRating > 0 ||
    filters.priceMin !== '' ||
    filters.priceMax !== '' ||
    filters.badges.length > 0 ||
    filters.sortBy !== 'rating' ||
    filters.serviceType !== 'all' ||
    filters.location !== '' ||
    filters.maxDistance !== 0;

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white pt-12 pb-4 px-4 shadow-sm sticky top-0 z-20">
        <div className="flex items-center mb-3">
          <button
            onClick={() => onNavigate({ name: 'home' })}
            className="p-2 -ml-2 mr-2 text-gray-600 hover:bg-gray-100 rounded-full"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white text-sm"
              placeholder="Buscar serviços ou profissionais..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={cn(
              'ml-3 p-2.5 rounded-xl transition-colors relative',
              showFilters ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600',
            )}
          >
            <SlidersHorizontal className="w-5 h-5" />
            {hasActiveFilters && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full" />
            )}
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide">
          <button
            onClick={() => setSelectedCategory('')}
            className={cn(
              'whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-colors',
              selectedCategory === '' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600',
            )}
          >
            Todos
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.name)}
              className={cn(
                'whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-colors',
                selectedCategory === cat.name ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600',
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Advanced Filters Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden bg-white border-b border-gray-200 shadow-sm"
          >
            <div className="px-4 py-4 space-y-5">
              {/* Service Type */}
              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-2">Tipo de Atendimento</h4>
                <div className="flex gap-2 flex-wrap">
                  {[
                    { value: 'all' as const, label: 'Todos', icon: null },
                    { value: 'presencial' as const, label: 'Presencial', icon: MapPin },
                    { value: 'online' as const, label: 'Online', icon: Monitor },
                  ].map((opt) => {
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.value}
                        onClick={() => setFilters((f) => ({ ...f, serviceType: opt.value }))}
                        className={cn(
                          'flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-colors',
                          filters.serviceType === opt.value
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-600',
                        )}
                      >
                        {Icon && <Icon className="w-4 h-4" />}
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Location / Distance */}
              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-2">Localização</h4>
                <input
                  type="text"
                  placeholder="Bairro ou cidade..."
                  value={filters.location}
                  onChange={(e) => setFilters((f) => ({ ...f, location: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none mb-3"
                />
                <div className="flex gap-2 flex-wrap">
                  {DISTANCE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setFilters((f) => ({ ...f, maxDistance: opt.value }))}
                      className={cn(
                        'px-4 py-1.5 rounded-full text-sm font-medium transition-colors',
                        filters.maxDistance === opt.value
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-600',
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-2">Faixa de preço</h4>
                <div className="flex items-center gap-2">
                  <div className="flex-1 relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">R$</span>
                    <input
                      type="number"
                      placeholder="Mín"
                      value={filters.priceMin}
                      onChange={(e) => setFilters((f) => ({ ...f, priceMin: e.target.value }))}
                      className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                  <span className="text-gray-400 text-sm">até</span>
                  <div className="flex-1 relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">R$</span>
                    <input
                      type="number"
                      placeholder="Máx"
                      value={filters.priceMax}
                      onChange={(e) => setFilters((f) => ({ ...f, priceMax: e.target.value }))}
                      className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Min Rating */}
              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-2">Avaliação mínima</h4>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() =>
                        setFilters((f) => ({ ...f, minRating: f.minRating === star ? 0 : star }))
                      }
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg border transition-colors"
                    >
                      <Star
                        className={cn(
                          'w-4 h-4',
                          star <= filters.minRating
                            ? 'text-yellow-500 fill-current'
                            : 'text-gray-300',
                        )}
                      />
                      <span
                        className={cn(
                          'text-sm font-medium',
                          star <= filters.minRating ? 'text-yellow-700' : 'text-gray-400',
                        )}
                      >
                        {star}+
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort */}
              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-2">Ordenar por</h4>
                <div className="flex gap-2 flex-wrap">
                  {SORT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setFilters((f) => ({ ...f, sortBy: opt.value }))}
                      className={cn(
                        'px-4 py-1.5 rounded-full text-sm font-medium transition-colors',
                        filters.sortBy === opt.value
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-600',
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Badge Filter */}
              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-2">Selos</h4>
                <div className="flex gap-2 flex-wrap">
                  {ALL_BADGES.map((badge) => (
                    <button
                      key={badge}
                      onClick={() => toggleBadge(badge)}
                      className={cn(
                        'px-3 py-1.5 rounded-full text-xs font-medium border transition-colors',
                        filters.badges.includes(badge)
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-gray-600 border-gray-200',
                      )}
                    >
                      {badge}
                    </button>
                  ))}
                </div>
              </div>

              {/* Clear */}
              {hasActiveFilters && (
                <button
                  onClick={() => setFilters(DEFAULT_FILTERS)}
                  className="text-sm text-red-500 font-medium flex items-center gap-1"
                >
                  <X className="w-4 h-4" />
                  Limpar filtros
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results */}
      <div className="p-4 space-y-4 pb-24">
        <p className="text-sm text-gray-500 font-medium">
          {results.length} {results.length === 1 ? 'profissional encontrado' : 'profissionais encontrados'}
        </p>

        {results.map((pro, index) => (
          <motion.div
            key={pro.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onNavigate({ name: 'profile', proId: pro.id })}
            className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 cursor-pointer"
          >
            <div className="flex items-start space-x-4">
              <div className="relative flex-shrink-0">
                <img
                  src={pro.avatar}
                  alt={pro.name}
                  className="w-14 h-14 rounded-full object-cover border border-gray-200"
                />
                {pro.verified && (
                  <BadgeCheck className="w-4 h-4 text-green-600 absolute -bottom-0.5 -right-0.5 bg-white rounded-full" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-gray-900 truncate">{pro.name}</h3>
                  <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleFavorite(pro.id); }}
                      className="p-1"
                    >
                      <Heart className={cn('w-4 h-4', savedPros.has(pro.id) ? 'text-red-500 fill-current' : 'text-gray-300')} />
                    </button>
                    <div className="flex items-center text-yellow-500 text-sm font-bold">
                      <Star className="w-4 h-4 fill-current mr-0.5" />
                      {pro.rating}
                    </div>
                  </div>
                </div>
                <p className="text-sm text-gray-500">{pro.category}</p>
                <div className="flex items-center text-xs text-gray-400 mt-1">
                  <MapPin className="w-3 h-3 mr-1" />
                  {pro.location}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 mt-3">
              {pro.badges.slice(0, 2).map((badge) => (
                <span
                  key={badge}
                  className="text-[10px] px-2 py-0.5 bg-green-50 text-green-700 rounded-full font-medium border border-green-100"
                >
                  {badge}
                </span>
              ))}
            </div>

            <div className="pt-3 mt-3 border-t border-gray-100 flex justify-between items-center">
              <span className="text-xs text-gray-500">{pro.reviews} avaliações</span>
              <span className="text-sm font-bold text-gray-900">a partir de R${pro.price}</span>
            </div>
          </motion.div>
        ))}

        {results.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">Nenhum profissional encontrado</h3>
            <p className="text-gray-500 mt-1">Tente buscar com outros termos ou ajustar os filtros.</p>
          </div>
        )}
      </div>
    </div>
  );
}
