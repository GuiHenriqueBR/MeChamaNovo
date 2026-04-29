import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Send, ShieldCheck, Camera, MapPin, FileText, Smile, Paperclip, Search as SearchIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { useToast } from '../components/Toast';
import { useAuth } from '../contexts/AuthContext';
import { useChat, useOrder } from '../hooks/useData';
import { isDemoModeEnabled } from '../lib/supabase';
import { cn } from '../lib/utils';
import type { FormEvent } from 'react';
import type { ViewState } from '../App';

interface ChatMessage {
  id: number | string;
  text: string;
  sender: 'client' | 'pro';
  time: string;
}

const DEMO_REPLIES = [
  'Certo, entendido!',
  'Perfeito, pode deixar comigo.',
  'Vou verificar e já te retorno.',
  'Combinado! Nos vemos no horário.',
  'Obrigado pela informação.',
  'Sem problemas, faremos assim.',
];

function formatTime(): string {
  return new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function formatMessageTime(date: string): string {
  return new Date(date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export function ChatView({ onNavigate, orderId, role }: { onNavigate: (view: ViewState) => void; orderId?: string; role: 'client' | 'pro' }) {
  const isDemoMode = isDemoModeEnabled();
  const { profile } = useAuth();
  const { order } = useOrder(orderId ?? '');
  const { loading: messagesLoading, messages: persistedMessages, sendMessage } = useChat(orderId ?? '');
  const otherName = order ? (role === 'client' ? order.proName : order.clientName) : 'Profissional';
  const otherAvatar = order?.proAvatar;
  const serviceName = order?.serviceName ?? 'Serviço';
  const otherRole: 'client' | 'pro' = role === 'client' ? 'pro' : 'client';

  const [msg, setMsg] = useState('');
  const [demoMessages, setDemoMessages] = useState<ChatMessage[]>([
    { id: 1, text: 'Olá! Confirmo o agendamento. Estou a caminho!', sender: otherRole, time: '09:00' },
    { id: 2, text: 'Perfeito, estarei em casa aguardando.', sender: role, time: '09:05' },
    { id: 3, text: 'Ótimo! Chego em aproximadamente 30 minutos.', sender: otherRole, time: '09:07' },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const replyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { showToast } = useToast();

  const [showEmojis, setShowEmojis] = useState(false);
  const [showAttachments, setShowAttachments] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const remoteMessages = useMemo<ChatMessage[]>(
    () => persistedMessages.map((message) => ({
      id: message.id,
      text: message.content,
      sender: message.sender_id === profile?.id ? role : otherRole,
      time: formatMessageTime(message.created_at),
    })),
    [otherRole, persistedMessages, profile?.id, role],
  );

  const messages = isDemoMode ? demoMessages : remoteMessages;

  const EMOJI_LIST = ['👍','😊','🙏','😂','❤️','🔥','👏','✅','💪','😍','🎉','👋','😎','✨','💯','🤝','😅','🥰','👀','💚'];

  const filteredMessages = searchQuery
    ? messages.filter(m => m.text.toLowerCase().includes(searchQuery.toLowerCase()))
    : messages;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isTyping, messagesLoading]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    };
  }, []);

  function handleSend(e: FormEvent) {
    e.preventDefault();
    const text = msg.trim();
    if (!text) return;

    if (isDemoMode) {
      const newMessage: ChatMessage = { id: Date.now(), text, sender: role, time: formatTime() };
      setDemoMessages(prev => [...prev, newMessage]);
      setMsg('');

      setIsTyping(true);
      replyTimerRef.current = setTimeout(() => {
        setIsTyping(false);
        const reply = DEMO_REPLIES[Math.floor(Math.random() * DEMO_REPLIES.length)];
        setDemoMessages(prev => [...prev, { id: Date.now() + 1, text: reply, sender: otherRole, time: formatTime() }]);
      }, 1500);
      return;
    }

    void sendMessage(text).then(({ error }) => {
      if (error) {
        showToast(error, 'error');
        return;
      }

      setMsg('');
    });
  }

  function handleQuickLocation() {
    if (!isDemoMode) {
      showToast('Compartilhamento de localização precisa de integração de geolocalização.', 'error');
      return;
    }

    const locationMsg: ChatMessage = { id: Date.now(), text: '📍 Minha localização: Rua das Flores, 123 — Jardim América, SP', sender: role, time: formatTime() };
    setDemoMessages(prev => [...prev, locationMsg]);
  }

  function handleQuickPhoto() {
    if (!isDemoMode) {
      showToast('Envio de fotos precisa de upload real no Storage.', 'error');
      return;
    }

    const photoMsg: ChatMessage = { id: Date.now(), text: '📷 Foto enviada', sender: role, time: formatTime() };
    setDemoMessages(prev => [...prev, photoMsg]);
  }

  function handleEmojiSelect(emoji: string) {
    setMsg(prev => prev + emoji);
    setShowEmojis(false);
    inputRef.current?.focus();
  }

  function handleAttachment() {
    setShowAttachments(prev => !prev);
    setShowEmojis(false);
  }

  function handleAttachmentSelect(type: 'photo' | 'document' | 'location') {
    if (!isDemoMode) {
      showToast('Anexos precisam ser enviados pelo Storage antes de aparecer no chat.', 'error');
      setShowAttachments(false);
      return;
    }

    const attachmentText = {
      photo: '📷 Foto anexada à conversa',
      document: '📎 Documento anexado: comprovante.pdf',
      location: '📍 Localização compartilhada: Rua das Flores, 123 — Jardim América, SP',
    }[type];

    setDemoMessages(prev => [...prev, { id: Date.now(), text: attachmentText, sender: role, time: formatTime() }]);
    setShowAttachments(false);
    showToast('Anexo enviado', 'success');
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white pt-12 pb-3 px-4 shadow-sm sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate(role === 'client' ? { name: 'orders' } : { name: 'pro_agenda' })}
            className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="relative">
            {otherAvatar && (
              <img src={otherAvatar} alt={otherName} className="w-10 h-10 rounded-full object-cover" />
            )}
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-base font-bold text-gray-900 truncate">{otherName}</h1>
            <p className="text-xs text-green-600 font-medium truncate">Online · {serviceName}</p>
          </div>
          <button
            onClick={() => { setShowSearch(prev => !prev); setSearchQuery(''); }}
            className="p-2 text-gray-500 hover:bg-gray-100 rounded-full"
          >
            <SearchIcon className="w-5 h-5" />
          </button>
        </div>
        <AnimatePresence>
          {showSearch && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Buscar mensagens..."
                autoFocus
                className="w-full mt-3 border border-gray-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Escrow Banner */}
      <div className="bg-blue-50 px-4 py-2.5 flex items-center gap-2 border-b border-blue-100">
        <ShieldCheck className="w-4 h-4 text-blue-600 flex-shrink-0" />
        <p className="text-[11px] text-blue-800">Pagamento protegido por custódia MeChama</p>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredMessages.map((m) => {
          const isMe = m.sender === role;
          return (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.2 }}
              className={cn('flex flex-col', isMe ? 'items-end' : 'items-start')}
            >
              <div className={cn(
                'max-w-[80%] px-4 py-2.5 rounded-2xl',
                isMe
                  ? 'bg-blue-600 text-white rounded-br-md'
                  : 'bg-white border border-gray-200 text-gray-800 rounded-bl-md',
              )}>
                <p className="text-sm leading-relaxed">{m.text}</p>
              </div>
              <span className="text-[10px] text-gray-400 mt-1 px-1">{m.time}</span>
            </motion.div>
          );
        })}
        <AnimatePresence>
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="flex flex-col items-start"
            >
              <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-1.5">
                {[0, 1, 2].map(i => (
                  <span
                    key={i}
                    className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
              <span className="text-[10px] text-gray-400 mt-1 px-1">digitando...</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Quick Actions + Input */}
      <div className="bg-white border-t border-gray-100">
        {/* Quick action buttons */}
        <div className="flex gap-2 px-4 pt-3 pb-1">
          {orderId && (
            <button
              onClick={() => onNavigate({ name: 'order_detail', orderId })}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600"
            >
              <FileText className="w-3.5 h-3.5" />
              Ver Pedido
            </button>
          )}
          <button
            onClick={handleQuickLocation}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600"
          >
            <MapPin className="w-3.5 h-3.5" />
            Localização
          </button>
          <button
            onClick={handleQuickPhoto}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-600"
          >
            <Camera className="w-3.5 h-3.5" />
            Foto
          </button>
        </div>

        {/* Message input */}
        <form onSubmit={handleSend} className="flex items-center gap-2 px-4 pb-4 pt-2 relative">
          <button
            type="button"
            onClick={handleAttachment}
            className="p-2 text-gray-500 hover:bg-gray-100 rounded-full"
          >
            <Paperclip className="w-5 h-5" />
          </button>
          <AnimatePresence>
            {showAttachments && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute bottom-full left-4 mb-2 bg-white border border-gray-200 rounded-xl shadow-lg p-2 w-56"
              >
                {[
                  { type: 'photo' as const, label: 'Enviar foto', icon: Camera },
                  { type: 'document' as const, label: 'Enviar documento', icon: FileText },
                  { type: 'location' as const, label: 'Compartilhar localização', icon: MapPin },
                ].map(option => (
                  <button
                    key={option.type}
                    type="button"
                    onClick={() => handleAttachmentSelect(option.type)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    <option.icon className="w-4 h-4 text-blue-600" />
                    {option.label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
          <input
            ref={inputRef}
            type="text"
            value={msg}
            onChange={e => setMsg(e.target.value)}
            placeholder="Digite uma mensagem..."
            className="flex-1 border border-gray-200 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
          <button
            type="button"
            onClick={() => setShowEmojis(prev => !prev)}
            className="p-2 text-gray-500 hover:bg-gray-100 rounded-full"
          >
            <Smile className="w-5 h-5" />
          </button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            type="submit"
            disabled={!msg.trim()}
            className="p-2.5 bg-blue-600 text-white rounded-full disabled:opacity-40 disabled:bg-gray-400"
          >
            <Send className="w-5 h-5" />
          </motion.button>
          <AnimatePresence>
            {showEmojis && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute bottom-full right-0 mb-2 bg-white border border-gray-200 rounded-xl shadow-lg p-3 grid grid-cols-5 gap-2 w-56"
              >
                {EMOJI_LIST.map(emoji => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => handleEmojiSelect(emoji)}
                    className="text-xl hover:bg-gray-100 rounded-lg p-1.5 transition-colors"
                  >
                    {emoji}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </div>
    </div>
  );
}
