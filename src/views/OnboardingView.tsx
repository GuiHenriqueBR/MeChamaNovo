import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, TrendingUp, GraduationCap, ChevronRight, ArrowRight } from 'lucide-react';
import { ViewState } from '../App';

const slides = [
  {
    title: "Encontre os melhores profissionais",
    description: "Busque por serviços com preço justo, avaliações reais e garantia de qualidade.",
    icon: <ShieldCheck className="w-20 h-20 text-green-500 mb-6" />,
    color: "bg-green-50"
  },
  {
    title: "Pagamento 100% Seguro (Escrow)",
    description: "Seu dinheiro fica retido na plataforma e só é liberado após a conclusão e aprovação do serviço.",
    icon: <ShieldCheck className="w-20 h-20 text-blue-500 mb-6" />,
    color: "bg-blue-50"
  },
  {
    title: "Para Profissionais: Cresça com a gente",
    description: "A menor taxa do mercado (9,99%), IA para precificação justa e cursos na MeChama Academy.",
    icon: <TrendingUp className="w-20 h-20 text-yellow-500 mb-6" />,
    color: "bg-yellow-50"
  }
];

export function OnboardingView({ onNavigate }: { onNavigate: (view: ViewState) => void }) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(prev => prev + 1);
    } else {
      onNavigate({ name: 'login' });
    }
  };

  return (
    <div className={`flex flex-col h-full transition-colors duration-500 ${slides[currentSlide].color}`}>
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col items-center"
          >
            {slides[currentSlide].icon}
            <h1 className="text-2xl font-bold text-gray-900 mb-4">{slides[currentSlide].title}</h1>
            <p className="text-gray-600 leading-relaxed">{slides[currentSlide].description}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="p-8 flex flex-col items-center">
        <div className="flex space-x-2 mb-8">
          {slides.map((_, idx) => (
            <div 
              key={idx} 
              className={`h-2 rounded-full transition-all duration-300 ${idx === currentSlide ? 'w-8 bg-gray-900' : 'w-2 bg-gray-300'}`}
            />
          ))}
        </div>

        <button 
          onClick={nextSlide}
          className="w-full bg-gray-900 text-white font-bold py-4 rounded-2xl flex items-center justify-center shadow-lg hover:bg-gray-800 transition-colors"
        >
          {currentSlide === slides.length - 1 ? 'Começar Agora' : 'Próximo'}
          <ArrowRight className="w-5 h-5 ml-2" />
        </button>
        
        {currentSlide < slides.length - 1 && (
          <button 
            onClick={() => onNavigate({ name: 'login' })}
            className="mt-4 text-gray-500 font-medium text-sm"
          >
            Pular
          </button>
        )}
      </div>
    </div>
  );
}
