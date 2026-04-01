import React, { useState } from 'react';
import { Search, MapPin, Star, ShieldCheck, ChevronRight } from 'lucide-react';
import { CATEGORIES, PROFESSIONALS } from '../data/mock';
import { ViewState } from '../App';
import * as Icons from 'lucide-react';
import { motion } from 'motion/react';

export function HomeView({ onNavigate }: { onNavigate: (view: ViewState) => void }) {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onNavigate({ name: 'search', query: searchQuery });
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-green-600 px-4 pt-12 pb-6 rounded-b-3xl shadow-md">
        <div className="flex items-center justify-between mb-6">
          <div className="text-white">
            <p className="text-sm opacity-80">Localização atual</p>
            <div className="flex items-center font-semibold">
              <MapPin className="w-4 h-4 mr-1" />
              <span>São Paulo, SP</span>
            </div>
          </div>
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
            <span className="text-white font-bold">MC</span>
          </div>
        </div>

        <form onSubmit={handleSearch} className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-3 border border-transparent rounded-xl leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white focus:border-white sm:text-sm shadow-sm"
            placeholder="O que você precisa hoje?"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>
      </header>

      <div className="px-4 py-6 space-y-8">
        {/* Categories */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-gray-900">Categorias</h2>
            <button className="text-sm text-green-600 font-medium">Ver todas</button>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {CATEGORIES.map((cat, index) => {
              const IconComponent = (Icons as any)[cat.icon];
              return (
                <motion.button
                  key={cat.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onNavigate({ name: 'search', category: cat.name })}
                  className="flex flex-col items-center justify-center p-3 bg-white rounded-2xl shadow-sm border border-gray-100 hover:border-green-200 transition-colors"
                >
                  <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center mb-2 text-green-600">
                    {IconComponent && <IconComponent className="w-6 h-6" />}
                  </div>
                  <span className="text-xs font-medium text-gray-700 text-center">{cat.name}</span>
                </motion.button>
              );
            })}
          </div>
        </section>

        {/* Banner */}
        <section>
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-5 text-white shadow-md relative overflow-hidden">
            <div className="relative z-10 w-2/3">
              <h3 className="font-bold text-lg mb-1">Pagamento Seguro</h3>
              <p className="text-xs opacity-90 mb-3">Seu dinheiro fica retido até o serviço ser concluído e aprovado.</p>
              <button className="text-xs font-semibold bg-white text-blue-700 px-3 py-1.5 rounded-lg">Saiba mais</button>
            </div>
            <ShieldCheck className="absolute -right-4 -bottom-4 w-32 h-32 text-white opacity-20" />
          </div>
        </section>

        {/* Featured Pros */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-gray-900">Profissionais em Destaque</h2>
          </div>
          <div className="space-y-4">
            {PROFESSIONALS.slice(0, 3).map((pro, index) => (
              <motion.div 
                key={pro.id} 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onNavigate({ name: 'profile', proId: pro.id })}
                className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-start space-x-4 transition-transform cursor-pointer"
              >
                <img src={pro.avatar} alt={pro.name} className="w-16 h-16 rounded-full object-cover border border-gray-200" />
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-gray-900">{pro.name}</h3>
                    <div className="flex items-center text-yellow-500 text-sm font-medium">
                      <Star className="w-4 h-4 fill-current mr-1" />
                      {pro.rating}
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 mb-2">{pro.category}</p>
                  <div className="flex flex-wrap gap-1">
                    {pro.badges.map((badge, idx) => (
                      <span key={idx} className="text-[10px] px-2 py-0.5 bg-green-50 text-green-700 rounded-full font-medium border border-green-100">
                        {badge}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
