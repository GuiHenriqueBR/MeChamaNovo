import React from 'react';
import { ArrowLeft, Star, MapPin, CheckCircle2, ShieldCheck, ChevronRight } from 'lucide-react';
import { PROFESSIONALS } from '../data/mock';
import { ViewState } from '../App';
import { motion } from 'motion/react';

export function ProfileView({ proId, onNavigate }: { proId: string, onNavigate: (view: ViewState) => void }) {
  const pro = PROFESSIONALS.find(p => p.id === proId);

  if (!pro) return <div>Profissional não encontrado</div>;

  return (
    <div className="flex flex-col h-full bg-gray-50 pb-24">
      {/* Header Image & Back Button */}
      <div className="relative h-48 bg-gray-200">
        <img src={pro.portfolio[0]} alt="Capa" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <button 
          onClick={() => onNavigate({ name: 'home' })} 
          className="absolute top-12 left-4 p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
      </div>

      {/* Profile Info */}
      <div className="px-4 relative -mt-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-5 shadow-lg border border-gray-100"
        >
          <div className="flex justify-between items-start">
            <img src={pro.avatar} alt={pro.name} className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-sm -mt-12" />
            <div className="flex items-center bg-yellow-50 px-2 py-1 rounded-lg">
              <Star className="w-4 h-4 text-yellow-500 fill-current mr-1" />
              <span className="font-bold text-yellow-700">{pro.rating}</span>
              <span className="text-xs text-yellow-600 ml-1">({pro.reviews})</span>
            </div>
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mt-3">{pro.name}</h1>
          <p className="text-green-600 font-medium">{pro.category}</p>
          
          <div className="flex items-center text-sm text-gray-500 mt-2">
            <MapPin className="w-4 h-4 mr-1" />
            Atende em São Paulo, SP
          </div>

          <div className="flex flex-wrap gap-2 mt-4">
            {pro.badges.map((badge, idx) => (
              <div key={idx} className="flex items-center text-xs px-2 py-1 bg-green-50 text-green-700 rounded-md font-medium border border-green-100">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                {badge}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bio */}
      <div className="px-4 mt-6">
        <h2 className="text-lg font-bold text-gray-900 mb-2">Sobre</h2>
        <p className="text-gray-600 text-sm leading-relaxed">{pro.bio}</p>
      </div>

      {/* Portfolio */}
      <div className="px-4 mt-8">
        <h2 className="text-lg font-bold text-gray-900 mb-3">Portfólio</h2>
        <div className="flex space-x-3 overflow-x-auto pb-2 scrollbar-hide">
          {pro.portfolio.map((img, idx) => (
            <img key={idx} src={img} alt={`Trabalho ${idx + 1}`} className="w-40 h-32 rounded-xl object-cover flex-shrink-0 shadow-sm border border-gray-200" />
          ))}
        </div>
      </div>

      {/* Services */}
      <div className="px-4 mt-8">
        <h2 className="text-lg font-bold text-gray-900 mb-3">Serviços e Preços</h2>
        <div className="space-y-3">
          {pro.services.map((service, index) => (
            <motion.div 
              key={service.id} 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100"
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-gray-900 pr-4">{service.name}</h3>
                <span className="font-bold text-green-600 whitespace-nowrap">R$ {service.price}</span>
              </div>
              <p className="text-sm text-gray-500 mb-4">{service.description}</p>
              <motion.button 
                whileTap={{ scale: 0.98 }}
                onClick={() => onNavigate({ name: 'checkout', proId: pro.id, serviceId: service.id })}
                className="w-full py-2.5 bg-gray-50 hover:bg-green-50 text-green-700 font-semibold rounded-xl border border-gray-200 hover:border-green-200 transition-colors flex items-center justify-center"
              >
                Selecionar Serviço
                <ChevronRight className="w-4 h-4 ml-1" />
              </motion.button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Trust Banner */}
      <div className="px-4 mt-8 mb-4">
        <div className="bg-blue-50 rounded-xl p-4 flex items-start border border-blue-100">
          <ShieldCheck className="w-6 h-6 text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-blue-900 text-sm">Pagamento Escrow MeChama</h4>
            <p className="text-xs text-blue-700 mt-1">O valor só é liberado para o profissional após a conclusão e sua aprovação do serviço.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
