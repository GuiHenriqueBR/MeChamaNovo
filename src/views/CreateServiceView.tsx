import React, { useState } from 'react';
import { ArrowLeft, Plus, X, Eye, DollarSign, Clock } from 'lucide-react';
import { ViewState } from '../App';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { useCategories, useCreateService } from '../hooks/useData';
import { useToast } from '../components/Toast';

type PriceType = 'fixed' | 'hourly' | 'estimate';

export function CreateServiceView({ onNavigate }: { onNavigate: (view: ViewState) => void }) {
  const { showToast } = useToast();
  const { categories } = useCategories();
  const { createService } = useCreateService();

  const [serviceName, setServiceName] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [priceType, setPriceType] = useState<PriceType>('fixed');
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState('');
  const [included, setIncluded] = useState<string[]>(['']);
  const [excluded, setExcluded] = useState<string[]>(['']);
  const [showPreview, setShowPreview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function addItem(list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>) {
    setList([...list, '']);
  }

  function removeItem(list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, idx: number) {
    setList(list.filter((_, i) => i !== idx));
  }

  function updateItem(list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, idx: number, value: string) {
    const updated = [...list];
    updated[idx] = value;
    setList(updated);
  }

  function formatPrice(value: string): string {
    const num = parseFloat(value);
    if (isNaN(num)) return 'A combinar';
    return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const numericPrice = Number(price);

    if (priceType !== 'estimate' && (!Number.isFinite(numericPrice) || numericPrice <= 0)) {
      showToast('Informe um preço válido para o serviço.', 'error');
      return;
    }

    setIsSubmitting(true);

    const { error } = await createService({
      categoryId: category,
      name: serviceName.trim(),
      description: description.trim(),
      price: priceType === 'estimate' ? 0 : numericPrice,
      priceType: priceType === 'estimate' ? 'starting' : priceType,
      estimatedDuration: duration.trim() || 'A combinar',
      included: filteredIncluded,
      excluded: filteredExcluded,
    });

    setIsSubmitting(false);

    if (error) {
      showToast(error, 'error');
      return;
    }

    showToast('Serviço criado com sucesso!', 'success');
    onNavigate({ name: 'pro_profile' });
  }

  const priceTypeLabels: Record<PriceType, string> = {
    fixed: 'Fixo',
    hourly: 'Por Hora',
    estimate: 'Orçamento',
  };

  const filteredIncluded = included.filter(i => i.trim());
  const filteredExcluded = excluded.filter(e => e.trim());
  const selectedCategoryName = categories.find(cat => cat.id === category)?.name ?? '';

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white pt-12 pb-4 px-4 shadow-sm sticky top-0 z-20 flex items-center">
        <button onClick={() => onNavigate({ name: 'pro_profile' })} className="p-2 -ml-2 mr-2 text-gray-600 hover:bg-gray-100 rounded-full">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg font-bold text-gray-900">Novo Serviço</h1>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 pb-32 space-y-5">
        {/* Service Name */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <label className="block text-sm font-bold text-gray-900 mb-1">Nome do Serviço</label>
          <input
            value={serviceName}
            onChange={e => setServiceName(e.target.value)}
            placeholder="Ex: Instalação de Ar-Condicionado"
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
            required
          />
        </motion.div>

        {/* Category */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <label className="block text-sm font-bold text-gray-900 mb-1">Categoria</label>
          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none bg-white"
            required
          >
            <option value="">Selecione uma categoria</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </motion.div>

        {/* Description */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <label className="block text-sm font-bold text-gray-900 mb-1">Descrição</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Descreva o que o serviço inclui..."
            rows={3}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-none"
            required
          />
        </motion.div>

        {/* Price Type */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <label className="block text-sm font-bold text-gray-900 mb-3">Tipo de Preço</label>
          <div className="flex gap-2">
            {(['fixed', 'hourly', 'estimate'] as PriceType[]).map(type => (
              <button
                key={type}
                type="button"
                onClick={() => setPriceType(type)}
                className={cn(
                  'flex-1 py-2.5 rounded-xl text-sm font-medium border transition-colors',
                  priceType === type
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-gray-50 text-gray-600 border-gray-200'
                )}
              >
                {priceTypeLabels[type]}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Price */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <label className="block text-sm font-bold text-gray-900 mb-1">
            Preço {priceType === 'hourly' ? '(por hora)' : ''}
          </label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="number"
              value={price}
              onChange={e => setPrice(e.target.value)}
              placeholder={priceType === 'estimate' ? 'A combinar' : '0,00'}
              disabled={priceType === 'estimate'}
              className={cn(
                'w-full border border-gray-200 rounded-xl pl-9 pr-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none',
                priceType === 'estimate' && 'bg-gray-100 text-gray-400 cursor-not-allowed'
              )}
            />
          </div>
        </motion.div>

        {/* Duration */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <label className="block text-sm font-bold text-gray-900 mb-1">Duração Estimada</label>
          <div className="relative">
            <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={duration}
              onChange={e => setDuration(e.target.value)}
              placeholder="Ex: 2-3 horas"
              className="w-full border border-gray-200 rounded-xl pl-9 pr-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
            />
          </div>
        </motion.div>

        {/* Included */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <label className="block text-sm font-bold text-gray-900 mb-3">O que está incluso</label>
          <div className="space-y-2">
            {included.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full shrink-0" />
                <input
                  value={item}
                  onChange={e => updateItem(included, setIncluded, idx, e.target.value)}
                  placeholder="Ex: Tubulação até 3m"
                  className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:border-blue-500 outline-none"
                />
                {included.length > 1 && (
                  <button type="button" onClick={() => removeItem(included, setIncluded, idx)} className="text-red-400 hover:text-red-600">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => addItem(included, setIncluded)}
            className="mt-2 flex items-center gap-1 text-sm font-medium text-blue-600"
          >
            <Plus className="w-4 h-4" />
            Adicionar item
          </button>
        </motion.div>

        {/* Excluded */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <label className="block text-sm font-bold text-gray-900 mb-3">O que NÃO está incluso</label>
          <div className="space-y-2">
            {excluded.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <div className="w-2 h-2 bg-red-400 rounded-full shrink-0" />
                <input
                  value={item}
                  onChange={e => updateItem(excluded, setExcluded, idx, e.target.value)}
                  placeholder="Ex: Suporte externo"
                  className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:border-blue-500 outline-none"
                />
                {excluded.length > 1 && (
                  <button type="button" onClick={() => removeItem(excluded, setExcluded, idx)} className="text-red-400 hover:text-red-600">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => addItem(excluded, setExcluded)}
            className="mt-2 flex items-center gap-1 text-sm font-medium text-red-500"
          >
            <Plus className="w-4 h-4" />
            Adicionar item
          </button>
        </motion.div>

        {/* Preview Toggle */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className="w-full flex items-center justify-center gap-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-2xl py-3 border border-blue-100"
          >
            <Eye className="w-4 h-4" />
            {showPreview ? 'Ocultar Prévia' : 'Ver Prévia do Serviço'}
          </button>
        </motion.div>

        {/* Preview Card */}
        {showPreview && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-2xl p-4 shadow-lg border border-blue-200">
            <p className="text-[10px] text-blue-600 font-bold uppercase tracking-wide mb-2">Prévia do Cliente</p>
            <h3 className="font-bold text-gray-900">{serviceName || 'Nome do Serviço'}</h3>
            <p className="text-sm text-gray-500 mt-1">{description || 'Descrição do serviço...'}</p>
            <div className="flex items-center justify-between mt-3">
              <span className="text-lg font-bold text-blue-600">
                {priceType === 'estimate' ? 'Sob orçamento' : formatPrice(price)}
              </span>
              {duration && (
                <span className="flex items-center gap-1 text-xs text-gray-400">
                  <Clock className="w-3 h-3" />
                  {duration}
                </span>
              )}
            </div>
            {filteredIncluded.length > 0 && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <p className="text-xs font-bold text-gray-700 mb-1">Incluso:</p>
                <ul className="space-y-0.5">
                  {filteredIncluded.map((item, idx) => (
                    <li key={idx} className="text-xs text-gray-500 flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {filteredExcluded.length > 0 && (
              <div className="mt-2">
                <p className="text-xs font-bold text-gray-700 mb-1">Não incluso:</p>
                <ul className="space-y-0.5">
                  {filteredExcluded.map((item, idx) => (
                    <li key={idx} className="text-xs text-gray-400 flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 bg-red-400 rounded-full" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {selectedCategoryName && (
              <span className="inline-block mt-3 text-[10px] font-medium bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{selectedCategoryName}</span>
            )}
          </motion.div>
        )}

        {/* Submit */}
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-600 text-white font-bold py-4 rounded-2xl text-sm shadow-lg shadow-blue-600/20 disabled:bg-gray-300 disabled:shadow-none"
        >
          {isSubmitting ? 'Criando...' : 'Criar Serviço'}
        </motion.button>
      </form>
    </div>
  );
}
