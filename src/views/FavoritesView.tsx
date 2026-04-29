import React, { useState } from 'react';
import { ArrowLeft, Heart, Star, MapPin, BadgeCheck, Search as SearchIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { useToast } from '../components/Toast';
import { useFavorites } from '../hooks/useData';
import { cn } from '../lib/utils';

import type { ViewState } from '../App';
import type { Professional } from '../data/mock';

interface FavoritesViewProps {
  onNavigate: (view: ViewState) => void;
}

export function FavoritesView({ onNavigate }: FavoritesViewProps) {
  const { showToast } = useToast();
  const { favorites, loading, removeFavorite } = useFavorites();
  const [activeFilter, setActiveFilter] = useState('all');
  const [removing, setRemoving] = useState<string | null>(null);

  const categoryFilters = ['all', ...new Set(favorites.map(f => f.category))];

  const filteredFavorites = activeFilter === 'all'
    ? favorites
    : favorites.filter(f => f.category === activeFilter);

  async function handleUnfavorite(pro: Professional) {
    setRemoving(pro.id);
    const { error } = await removeFavorite(pro.id);
    setRemoving(null);

    if (error) {
      showToast(error, 'error');
      return;
    }

    showToast(`${pro.name} removido dos favoritos`, 'info');
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 pt-12 pb-4 px-4">
        <div className="flex items-center gap-3">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => onNavigate({ name: 'home' })}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100"
          >
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </motion.button>
          <h1 className="text-xl font-bold text-gray-900">Favoritos</h1>
          <span className="ml-auto text-sm text-gray-500">{favorites.length} salvo{favorites.length !== 1 ? 's' : ''}</span>
        </div>

        {/* Category Filters */}
        {favorites.length > 0 && (
          <div className="flex gap-2 mt-4 overflow-x-auto pb-1 scrollbar-hide">
            {categoryFilters.map(cat => (
              <motion.button
                key={cat}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveFilter(cat)}
                className={cn(
                  'px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors',
                  activeFilter === cat
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                )}
              >
                {cat === 'all' ? 'Todos' : cat}
              </motion.button>
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
          </div>
        ) : filteredFavorites.length === 0 && favorites.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center mb-4">
              <Heart className="w-10 h-10 text-red-300" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Nenhum favorito ainda</h2>
            <p className="text-sm text-gray-500 mb-6 max-w-[250px]">
              Salve seus profissionais preferidos para encontrá-los rapidamente.
            </p>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => onNavigate({ name: 'search' })}
              className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-medium"
            >
              <SearchIcon className="w-4 h-4" />
              Buscar Profissionais
            </motion.button>
          </motion.div>
        ) : filteredFavorites.length === 0 ? (
          <div className="text-center py-12 text-gray-500 text-sm">
            Nenhum favorito nesta categoria.
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {filteredFavorites.map((pro, i) => (
                <motion.div
                  key={pro.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: removing === pro.id ? 0 : 1, y: 0, x: removing === pro.id ? -100 : 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ delay: i * 0.05, duration: 0.3 }}
                  className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
                >
                  <div className="flex gap-3">
                    {/* Avatar */}
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      onClick={() => onNavigate({ name: 'profile', proId: pro.id })}
                      className="shrink-0"
                    >
                      <img
                        src={pro.avatar}
                        alt={pro.name}
                        className="w-16 h-16 rounded-xl object-cover"
                      />
                    </motion.button>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <motion.button
                          whileTap={{ scale: 0.97 }}
                          onClick={() => onNavigate({ name: 'profile', proId: pro.id })}
                          className="text-left"
                        >
                          <div className="flex items-center gap-1.5">
                            <h3 className="font-semibold text-gray-900 truncate">{pro.name}</h3>
                            {pro.verified && <BadgeCheck className="w-4 h-4 text-green-600 shrink-0" />}
                          </div>
                          <p className="text-xs text-gray-500 mt-0.5">{pro.category}</p>
                        </motion.button>

                        {/* Unfavorite */}
                        <motion.button
                          whileTap={{ scale: 0.8 }}
                          onClick={() => handleUnfavorite(pro)}
                          className="p-1.5 rounded-full hover:bg-red-50 transition-colors"
                        >
                          <Heart className="w-5 h-5 text-red-500 fill-red-500" />
                        </motion.button>
                      </div>

                      <div className="flex items-center gap-3 mt-2">
                        <div className="flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                          <span className="text-xs font-medium text-gray-700">{pro.rating}</span>
                          <span className="text-xs text-gray-400">({pro.reviews})</span>
                        </div>
                        <div className="flex items-center gap-1 text-gray-400">
                          <MapPin className="w-3 h-3" />
                          <span className="text-xs">{pro.location}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-2">
                        <div className="flex gap-1.5">
                          {pro.badges.slice(0, 2).map(badge => (
                            <span key={badge} className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                              {badge}
                            </span>
                          ))}
                        </div>
                        <span className="text-sm font-bold text-blue-600">
                          R$ {pro.price.toFixed(0)}<span className="text-xs font-normal text-gray-400">/serv.</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
