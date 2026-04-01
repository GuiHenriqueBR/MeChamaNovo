import React, { useState } from 'react';
import { ArrowLeft, Search, Filter, Star, MapPin } from 'lucide-react';
import { PROFESSIONALS, CATEGORIES } from '../data/mock';
import { ViewState } from '../App';
import { motion } from 'motion/react';

export function SearchView({ onNavigate, initialQuery = '', initialCategory = '' }: { onNavigate: (view: ViewState) => void, initialQuery?: string, initialCategory?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);

  const filteredPros = PROFESSIONALS.filter(pro => {
    const matchesQuery = pro.name.toLowerCase().includes(query.toLowerCase()) || pro.category.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = selectedCategory ? pro.category === selectedCategory : true;
    return matchesQuery && matchesCategory;
  });

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white pt-12 pb-4 px-4 shadow-sm sticky top-0 z-20">
        <div className="flex items-center mb-4">
          <button onClick={() => onNavigate({ name: 'home' })} className="p-2 -ml-2 mr-2 text-gray-600 hover:bg-gray-100 rounded-full">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-9 pr-3 py-2 border border-gray-200 rounded-xl leading-5 bg-gray-50 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white sm:text-sm"
              placeholder="Buscar serviços ou profissionais..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <button className="ml-3 p-2 text-gray-600 bg-gray-100 rounded-xl">
            <Filter className="w-5 h-5" />
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide">
          <button
            onClick={() => setSelectedCategory('')}
            className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${selectedCategory === '' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600'}`}
          >
            Todos
          </button>
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.name)}
              className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${selectedCategory === cat.name ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600'}`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="p-4 space-y-4">
        <p className="text-sm text-gray-500 font-medium">{filteredPros.length} profissionais encontrados</p>
        
        {filteredPros.map((pro, index) => (
          <motion.div 
            key={pro.id} 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onNavigate({ name: 'profile', proId: pro.id })}
            className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 transition-transform cursor-pointer"
          >
            <div className="flex items-start space-x-4 mb-3">
              <img src={pro.avatar} alt={pro.name} className="w-16 h-16 rounded-full object-cover border border-gray-200" />
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-gray-900 text-lg">{pro.name}</h3>
                  <div className="flex items-center text-yellow-500 text-sm font-bold">
                    <Star className="w-4 h-4 fill-current mr-1" />
                    {pro.rating}
                  </div>
                </div>
                <p className="text-sm text-gray-500">{pro.category}</p>
                <div className="flex items-center text-xs text-gray-400 mt-1">
                  <MapPin className="w-3 h-3 mr-1" />
                  Atende em até 10km
                </div>
              </div>
            </div>
            
            <p className="text-sm text-gray-600 line-clamp-2 mb-3">{pro.bio}</p>
            
            <div className="flex flex-wrap gap-2 mb-3">
              {pro.badges.map((badge, idx) => (
                <span key={idx} className="text-[10px] px-2 py-1 bg-green-50 text-green-700 rounded-md font-medium border border-green-100">
                  {badge}
                </span>
              ))}
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-between items-center">
              <span className="text-xs text-gray-500">{pro.reviews} avaliações</span>
              <span className="text-sm font-bold text-gray-900">A partir de R$ {pro.price}</span>
            </div>
          </motion.div>
        ))}
        
        {filteredPros.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">Nenhum profissional encontrado</h3>
            <p className="text-gray-500 mt-1">Tente buscar com outros termos ou categorias.</p>
          </div>
        )}
      </div>
    </div>
  );
}
