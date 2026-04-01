import React, { useState } from 'react';
import { ArrowLeft, Star, MessageSquare } from 'lucide-react';
import { ViewState } from '../App';
import { motion } from 'motion/react';

export function ReviewView({ onNavigate, orderId }: { onNavigate: (view: ViewState) => void, orderId: string }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Avaliação enviada com sucesso! Obrigado por usar o MeChama.');
    onNavigate({ name: 'orders' });
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="bg-white pt-12 pb-4 px-4 shadow-sm sticky top-0 z-20 flex items-center">
        <button onClick={() => onNavigate({ name: 'orders' })} className="p-2 -ml-2 mr-2 text-gray-600 hover:bg-gray-100 rounded-full">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg font-bold text-gray-900">Avaliar Serviço</h1>
      </div>

      <div className="p-4 space-y-6 flex-1">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center"
        >
          <img src="https://picsum.photos/seed/ana/150/150" alt="Ana Souza" className="w-20 h-20 rounded-full object-cover mx-auto mb-4 border-4 border-gray-50" />
          <h2 className="font-bold text-xl text-gray-900">Ana Souza</h2>
          <p className="text-sm text-gray-500 mb-6">Pintura de Quarto (até 15m²)</p>

          <p className="font-medium text-gray-700 mb-4">Como foi o serviço?</p>
          <div className="flex justify-center space-x-2 mb-6">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className="focus:outline-none transition-transform hover:scale-110"
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(star)}
              >
                <Star 
                  className={`w-10 h-10 ${
                    star <= (hoverRating || rating) 
                      ? 'text-yellow-400 fill-current' 
                      : 'text-gray-200'
                  } transition-colors`} 
                />
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-left">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                <MessageSquare className="w-4 h-4 mr-2 text-gray-400" />
                Deixe um comentário (opcional)
              </label>
              <textarea
                rows={4}
                className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none resize-none"
                placeholder="Conte como foi sua experiência com o profissional..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>

            <motion.button 
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={rating === 0}
              className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl shadow-md transition-colors"
            >
              Enviar Avaliação
            </motion.button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
