import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft, Search, ChevronDown, MessageCircle, Mail, Phone, Copy, Send,
  HelpCircle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useToast } from '../components/Toast';
import { useAuth } from '../contexts/AuthContext';
import { useCreateSupportTicket } from '../hooks/useData';
import { isDemoModeEnabled } from '../lib/supabase';
import { cn } from '../lib/utils';
import type { ViewState } from '../App';

interface HelpViewProps {
  onNavigate: (view: ViewState) => void;
}

interface FAQItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FAQItem[] = [
  {
    question: 'Como funciona o pagamento em custódia?',
    answer: 'Quando você contrata um serviço, o pagamento fica retido em uma conta segura (custódia). O valor só é liberado ao profissional após a conclusão do serviço e sua confirmação. Se houver algum problema, você pode abrir uma disputa antes da liberação.',
  },
  {
    question: 'Como cancelar um pedido?',
    answer: 'Você pode cancelar um pedido até 24 horas antes do horário agendado sem custo. Para cancelar, acesse "Meus Pedidos", selecione o pedido e clique em "Cancelar". Cancelamentos com menos de 24h podem ter taxa de 20% do valor.',
  },
  {
    question: 'O que é o selo Verificado?',
    answer: 'O selo Verificado indica que o profissional passou por um processo de verificação que inclui: confirmação de identidade, checagem de antecedentes, validação de certificações e avaliação de qualidade. Profissionais verificados têm prioridade nos resultados de busca.',
  },
  {
    question: 'Como funciona a garantia do serviço?',
    answer: 'Todos os serviços contratados pela MeChama possuem garantia de 7 dias. Se o serviço apresentar problemas nesse período, você pode solicitar uma revisão sem custo adicional ou abrir uma disputa para reembolso.',
  },
  {
    question: 'Como me tornar um profissional?',
    answer: 'Para se cadastrar como profissional: 1) Crie uma conta selecionando "Sou Profissional". 2) Preencha seus dados e certificações. 3) Adicione seus serviços e portfólio. 4) Aguarde a verificação (até 48h). 5) Comece a receber pedidos!',
  },
  {
    question: 'Como usar cupons de desconto?',
    answer: 'Na tela de checkout, antes de confirmar o pagamento, clique em "Adicionar Cupom". Insira o código do cupom e o desconto será aplicado automaticamente. Cupons possuem validade e valor mínimo de compra.',
  },
  {
    question: 'O que fazer se tiver um problema com o serviço?',
    answer: 'Se houver qualquer problema: 1) Acesse o pedido em "Meus Pedidos". 2) Clique em "Abrir Disputa". 3) Descreva o problema e adicione fotos. 4) Nossa equipe analisará em até 48h. 5) Você receberá a resolução por notificação e email.',
  },
  {
    question: 'Como funciona o programa de indicação?',
    answer: 'Profissionais podem indicar outros profissionais usando seu código de indicação. Cada indicação ativa reduz sua taxa de comissão. São 5 níveis: Bronze (15%), Prata (12%), Ouro (10%), Diamante (8%) e Elite (7%). Acesse o painel do profissional para ver seu código.',
  },
];

const SUBJECTS = [
  'Problema com pedido',
  'Problema com pagamento',
  'Problema com profissional',
  'Sugestão de melhoria',
  'Denúncia',
  'Outro',
];

export function HelpView({ onNavigate }: HelpViewProps) {
  const { showToast } = useToast();
  const { profile } = useAuth();
  const { createSupportTicket } = useCreateSupportTicket();
  const isDemoMode = isDemoModeEnabled();
  const [searchQuery, setSearchQuery] = useState('');
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);

  useEffect(() => {
    setContactName(profile?.full_name ?? '');
    setContactEmail(profile?.email ?? '');
  }, [profile?.email, profile?.full_name]);

  const filteredFAQ = useMemo(() => {
    if (!searchQuery.trim()) return FAQ_ITEMS;
    const normalizedQuery = searchQuery.toLowerCase();
    return FAQ_ITEMS.filter(
      item => item.question.toLowerCase().includes(normalizedQuery) || item.answer.toLowerCase().includes(normalizedQuery)
    );
  }, [searchQuery]);

  function handleCopy(text: string, label: string) {
    navigator.clipboard.writeText(text).then(
      () => showToast(`${label} copiado!`, 'success'),
      () => showToast('Erro ao copiar', 'error')
    );
  }

  function handleSupportChat() {
    if (!isDemoMode) {
      showToast('Chat ao vivo de suporte ainda precisa de fila real. Abra um ticket pelo formulário.', 'error');
      return;
    }

    onNavigate({ name: 'chat' });
  }

  async function handleSendContact() {
    if (!contactName.trim()) {
      showToast('Informe seu nome', 'error');
      return;
    }
    if (!contactEmail.trim()) {
      showToast('Informe seu e-mail', 'error');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      showToast('Informe um e-mail válido', 'error');
      return;
    }
    if (!contactSubject) {
      showToast('Selecione um assunto', 'error');
      return;
    }
    if (contactMessage.trim().length < 10) {
      showToast('Escreva uma mensagem com pelo menos 10 caracteres', 'error');
      return;
    }

    const supportMessage = [
      `Nome: ${contactName.trim()}`,
      `E-mail: ${contactEmail.trim()}`,
      '',
      contactMessage.trim(),
    ].join('\n');

    setIsSubmittingContact(true);
    try {
      const { error } = await createSupportTicket({
        subject: contactSubject,
        message: supportMessage,
      });

      if (error) {
        showToast(error, 'error');
        return;
      }

      showToast(
        isDemoMode ? 'Ticket registrado em modo demo.' : 'Ticket enviado. Responderemos em até 24h.',
        'success',
      );
      setContactSubject('');
      setContactMessage('');
    } catch (error) {
      console.error('Failed to create support ticket', { error });
      showToast('Não foi possível enviar o ticket de suporte agora.', 'error');
    } finally {
      setIsSubmittingContact(false);
    }
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 pt-12 pb-4 px-4">
        <div className="flex items-center gap-3">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => onNavigate({ name: 'client_profile' })}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100"
          >
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </motion.button>
          <h1 className="text-xl font-bold text-gray-900">Ajuda</h1>
        </div>

        {/* Search */}
        <div className="relative mt-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Pesquisar dúvidas..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
        {/* FAQ */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-1">
            Perguntas Frequentes
          </h2>

          {filteredFAQ.length === 0 ? (
            <div className="text-center py-8">
              <HelpCircle className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-500">Nenhuma pergunta encontrada para "{searchQuery}"</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredFAQ.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden"
                >
                  <motion.button
                    whileTap={{ scale: 0.99 }}
                    onClick={() => setOpenFAQ(openFAQ === i ? null : i)}
                    className="w-full flex items-center justify-between p-4 text-left"
                  >
                    <span className="text-sm font-medium text-gray-800 pr-4">{item.question}</span>
                    <motion.div
                      animate={{ rotate: openFAQ === i ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />
                    </motion.div>
                  </motion.button>

                  <AnimatePresence>
                    {openFAQ === i && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <p className="px-4 pb-4 text-sm text-gray-600 leading-relaxed">{item.answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Contact Info */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-1">
            Não encontrou o que procura?
          </h2>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-100">
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={handleSupportChat}
              className="w-full flex items-center gap-3 p-4"
            >
              <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-left">
                <h3 className="text-sm font-medium text-gray-800">Chat com Suporte</h3>
                <p className="text-xs text-gray-500">{isDemoMode ? 'Conversa simulada em demo' : 'Abra um ticket pelo formulário'}</p>
              </div>
            </motion.button>

            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
                  <Mail className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-800">E-mail</h3>
                  <p className="text-xs text-gray-500">contato@mechama.com.br</p>
                </div>
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => handleCopy('contato@mechama.com.br', 'E-mail')}
                className="p-2 rounded-full hover:bg-gray-100"
              >
                <Copy className="w-4 h-4 text-gray-400" />
              </motion.button>
            </div>

            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center">
                  <Phone className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-800">Telefone</h3>
                  <p className="text-xs text-gray-500">0800-123-4567</p>
                </div>
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => handleCopy('0800-123-4567', 'Telefone')}
                className="p-2 rounded-full hover:bg-gray-100"
              >
                <Copy className="w-4 h-4 text-gray-400" />
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Contact Form */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-1">
            Enviar Mensagem
          </h2>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-3">
            <input
              type="text"
              placeholder="Nome"
              value={contactName}
              onChange={e => setContactName(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="email"
              placeholder="E-mail"
              value={contactEmail}
              onChange={e => setContactEmail(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              value={contactSubject}
              onChange={e => setContactSubject(e.target.value)}
              className={cn(
                'w-full px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500',
                !contactSubject && 'text-gray-400'
              )}
            >
              <option value="">Selecione o assunto</option>
              {SUBJECTS.map(subject => <option key={subject} value={subject}>{subject}</option>)}
            </select>
            <textarea
              placeholder="Descreva sua dúvida ou problema..."
              value={contactMessage}
              onChange={e => setContactMessage(e.target.value)}
              rows={4}
              className="w-full px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleSendContact}
              disabled={isSubmittingContact}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-xl text-sm font-medium disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              {isSubmittingContact ? 'Enviando...' : 'Enviar Mensagem'}
            </motion.button>
          </div>
        </motion.div>

        <div className="h-4" />
      </div>
    </div>
  );
}
