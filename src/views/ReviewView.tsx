import { useState } from 'react';
import { ArrowLeft, Star, MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';

import { useToast } from '../components/Toast';
import { useOrder, useReviews } from '../hooks/useData';
import { isDemoModeEnabled } from '../lib/supabase';
import type { FormEvent } from 'react';
import type { ViewState } from '../App';

export function ReviewView({ onNavigate, orderId }: { onNavigate: (view: ViewState) => void, orderId: string }) {
  const { order, loading } = useOrder(orderId);
  const { createReview } = useReviews(order?.proId);
  const { showToast } = useToast();
  const isDemoMode = isDemoModeEnabled();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!order) {
      showToast('Pedido não encontrado', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await createReview({
        orderId: order.id,
        professionalId: order.proId,
        rating,
        comment: comment.trim(),
      });

      if (error) {
        showToast(error, 'error');
        return;
      }

      showToast(isDemoMode ? 'Avaliação enviada em modo demo.' : 'Avaliação enviada com sucesso!', 'success');
      onNavigate({ name: 'orders' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex flex-col h-full bg-gray-50">
        <div className="bg-white pt-12 pb-4 px-4 shadow-sm sticky top-0 z-20 flex items-center">
          <button onClick={() => onNavigate({ name: 'orders' })} className="p-2 -ml-2 mr-2 text-gray-600 hover:bg-gray-100 rounded-full">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-bold text-gray-900">Avaliar Serviço</h1>
        </div>
        <div className="flex-1 flex items-center justify-center p-6 text-center">
          <div>
            <p className="font-semibold text-gray-900">Pedido não encontrado</p>
            <p className="text-sm text-gray-500 mt-1">Não foi possível carregar os dados para avaliação.</p>
          </div>
        </div>
      </div>
    );
  }

  const proInitial = order.proName.charAt(0).toUpperCase();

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
          {order.proAvatar ? (
            <img src={order.proAvatar} alt={order.proName} className="w-20 h-20 rounded-full object-cover mx-auto mb-4 border-4 border-gray-50" />
          ) : (
            <div className="w-20 h-20 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center mx-auto mb-4 border-4 border-gray-50 text-2xl font-bold">
              {proInitial}
            </div>
          )}
          <h2 className="font-bold text-xl text-gray-900">{order.proName}</h2>
          <p className="text-sm text-gray-500 mb-6">{order.serviceName}</p>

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
                className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                placeholder="Conte como foi sua experiência com o profissional..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>

            <motion.button 
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={rating === 0 || isSubmitting}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl shadow-md transition-colors"
            >
              {isSubmitting ? 'Enviando...' : 'Enviar Avaliação'}
            </motion.button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
