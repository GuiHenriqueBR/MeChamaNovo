import { useState } from 'react';
import type { ElementType, ReactNode } from 'react';
import {
  ArrowLeft, ChevronRight, Lock, ShieldCheck, Trash2, Bell, Mail, MessageSquare,
  Tag, CalendarClock, MessageCircle, Eye, MapPin, Users, Globe, Palette,
  DollarSign, FileText, Info, X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useToast } from '../components/Toast';
import { useAuth } from '../contexts/AuthContext';
import { useAccountDeletionRequest, useUserSettings } from '../hooks/useData';
import { isDemoModeEnabled, isSupabaseConfigured, supabase } from '../lib/supabase';
import { cn } from '../lib/utils';
import type { ViewState } from '../App';
import type { UserSettingsValues } from '../hooks/useData';

interface SettingsViewProps {
  onNavigate: (view: ViewState) => void;
}

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: (v: boolean) => void }) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={() => onChange(!enabled)}
      className={cn(
        'relative w-11 h-6 rounded-full transition-colors shrink-0',
        enabled ? 'bg-green-600' : 'bg-gray-300'
      )}
    >
      <motion.div
        animate={{ x: enabled ? 20 : 2 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm"
      />
    </motion.button>
  );
}

function SettingRow({ icon: Icon, label, children, danger }: {
  icon: ElementType;
  label: string;
  children: ReactNode;
  danger?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-3 px-4">
      <div className="flex items-center gap-3">
        <Icon className={cn('w-4.5 h-4.5', danger ? 'text-red-500' : 'text-gray-500')} />
        <span className={cn('text-sm', danger ? 'text-red-600 font-medium' : 'text-gray-700')}>{label}</span>
      </div>
      {children}
    </div>
  );
}

function SectionCard({ children }: { children: ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-100 shadow-sm">
      {children}
    </div>
  );
}

export function SettingsView({ onNavigate }: SettingsViewProps) {
  const { showToast } = useToast();
  const { profile } = useAuth();
  const { settings, updateUserSettings } = useUserSettings();
  const { requestAccountDeletion } = useAccountDeletionRequest();
  const isDemoMode = isDemoModeEnabled();

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  const [twoFactor, setTwoFactor] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmittingPassword, setIsSubmittingPassword] = useState(false);
  const [isRequestingDeletion, setIsRequestingDeletion] = useState(false);

  async function handlePasswordChange() {
    if (!currentPassword || !newPassword || !confirmPassword) {
      showToast('Preencha todos os campos', 'error');
      return;
    }
    if (newPassword.length < 8) {
      showToast('A nova senha deve ter pelo menos 8 caracteres', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('As senhas não coincidem', 'error');
      return;
    }

    if (!isSupabaseConfigured()) {
      if (isDemoMode) {
        showToast('Senha alterada em modo demo.', 'info');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setShowPasswordForm(false);
        return;
      }

      showToast('Supabase não configurado. Não é possível alterar senha sem Auth real.', 'error');
      return;
    }

    if (!profile?.email) {
      showToast('Esta conta não possui e-mail para reautenticação por senha.', 'error');
      return;
    }

    setIsSubmittingPassword(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: profile.email,
        password: currentPassword,
      });

      if (signInError) {
        showToast('Senha atual inválida', 'error');
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
      if (updateError) {
        showToast(updateError.message, 'error');
        return;
      }

      showToast('Senha alterada com sucesso', 'success');
    } catch (error) {
      console.error('Failed to update password', { error });
      showToast('Não foi possível alterar a senha agora.', 'error');
      return;
    } finally {
      setIsSubmittingPassword(false);
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowPasswordForm(false);
  }

  function handleTwoFactorChange(enabled: boolean) {
    if (!isDemoMode) {
      showToast('2FA precisa de fluxo MFA real com QR code e verificação antes de ativar.', 'error');
      return;
    }

    setTwoFactor(enabled);
    showToast(enabled ? '2FA ativada em modo demo.' : '2FA desativada em modo demo.', 'info');
  }

  async function handleSettingsChange<Section extends keyof UserSettingsValues>(
    section: Section,
    values: Partial<UserSettingsValues[Section]>,
  ) {
    const { error } = await updateUserSettings(section, values);
    if (error) {
      showToast(error, 'error');
      return;
    }

    showToast(isDemoMode ? 'Preferência salva em modo demo.' : 'Preferência salva.', 'success');
  }

  async function handleDeleteAccount() {
    setIsRequestingDeletion(true);
    const { error } = await requestAccountDeletion();
    setIsRequestingDeletion(false);

    if (error) {
      showToast(error, 'error');
      return;
    }

    showToast(isDemoMode ? 'Solicitação de exclusão registrada em modo demo.' : 'Solicitação de exclusão registrada.', 'info');
    setShowDeleteModal(false);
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
          <h1 className="text-xl font-bold text-gray-900">Configurações</h1>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
        {/* Conta */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-1">Conta</h2>
          <SectionCard>
            <div>
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowPasswordForm(!showPasswordForm)}
                className="flex items-center justify-between w-full py-3 px-4"
              >
                <div className="flex items-center gap-3">
                  <Lock className="w-4.5 h-4.5 text-gray-500" />
                  <span className="text-sm text-gray-700">Alterar Senha</span>
                </div>
                <ChevronRight className={cn('w-4 h-4 text-gray-400 transition-transform', showPasswordForm && 'rotate-90')} />
              </motion.button>

              <AnimatePresence>
                {showPasswordForm && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 space-y-3">
                      <input
                        type="password"
                        placeholder="Senha atual"
                        value={currentPassword}
                        onChange={e => setCurrentPassword(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="password"
                        placeholder="Nova senha (mín. 8 caracteres)"
                        value={newPassword}
                        onChange={e => setNewPassword(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="password"
                        placeholder="Confirmar nova senha"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={handlePasswordChange}
                        disabled={isSubmittingPassword}
                        className="w-full bg-blue-600 text-white py-2.5 rounded-xl text-sm font-medium disabled:opacity-60"
                      >
                        {isSubmittingPassword ? 'Salvando...' : 'Salvar Nova Senha'}
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <SettingRow icon={ShieldCheck} label="Verificação em Duas Etapas">
              <Toggle enabled={twoFactor} onChange={handleTwoFactorChange} />
            </SettingRow>

            <SettingRow icon={Trash2} label="Excluir Conta" danger>
              <motion.button whileTap={{ scale: 0.95 }} onClick={() => setShowDeleteModal(true)}>
                <ChevronRight className="w-4 h-4 text-red-400" />
              </motion.button>
            </SettingRow>
          </SectionCard>
        </motion.div>

        {/* Notificações */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-1">Notificações</h2>
          <SectionCard>
            <SettingRow icon={Bell} label="Notificações Push"><Toggle enabled={settings.notifications.push} onChange={value => void handleSettingsChange('notifications', { push: value })} /></SettingRow>
            <SettingRow icon={Mail} label="E-mail"><Toggle enabled={settings.notifications.email} onChange={value => void handleSettingsChange('notifications', { email: value })} /></SettingRow>
            <SettingRow icon={MessageSquare} label="SMS"><Toggle enabled={settings.notifications.sms} onChange={value => void handleSettingsChange('notifications', { sms: value })} /></SettingRow>
            <SettingRow icon={Tag} label="Promoções e Ofertas"><Toggle enabled={settings.notifications.promotions} onChange={value => void handleSettingsChange('notifications', { promotions: value })} /></SettingRow>
            <SettingRow icon={CalendarClock} label="Atualizações de Pedidos"><Toggle enabled={settings.notifications.orders} onChange={value => void handleSettingsChange('notifications', { orders: value })} /></SettingRow>
            <SettingRow icon={MessageCircle} label="Novas Mensagens"><Toggle enabled={settings.notifications.messages} onChange={value => void handleSettingsChange('notifications', { messages: value })} /></SettingRow>
          </SectionCard>
        </motion.div>

        {/* Privacidade */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-1">Privacidade</h2>
          <SectionCard>
            <SettingRow icon={Eye} label="Perfil Público"><Toggle enabled={settings.privacy.publicProfile} onChange={value => void handleSettingsChange('privacy', { publicProfile: value })} /></SettingRow>
            <SettingRow icon={MapPin} label="Mostrar Localização"><Toggle enabled={settings.privacy.showLocation} onChange={value => void handleSettingsChange('privacy', { showLocation: value })} /></SettingRow>
            <SettingRow icon={Users} label="Permitir Mensagens Diretas"><Toggle enabled={settings.privacy.allowDirectMessages} onChange={value => void handleSettingsChange('privacy', { allowDirectMessages: value })} /></SettingRow>
          </SectionCard>
        </motion.div>

        {/* Preferências */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-1">Preferências</h2>
          <SectionCard>
            <SettingRow icon={Globe} label="Idioma">
              <span className="text-xs text-gray-500">Português (BR)</span>
            </SettingRow>
            <SettingRow icon={Palette} label="Tema Escuro"><Toggle enabled={settings.preferences.darkTheme} onChange={value => void handleSettingsChange('preferences', { darkTheme: value })} /></SettingRow>
            <SettingRow icon={DollarSign} label="Moeda">
              <span className="text-xs text-gray-500">BRL (R$)</span>
            </SettingRow>
          </SectionCard>
        </motion.div>

        {/* Sobre */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-1">Sobre</h2>
          <SectionCard>
            <motion.button whileTap={{ scale: 0.98 }} onClick={() => setShowTermsModal(true)} className="w-full">
              <SettingRow icon={FileText} label="Termos de Uso"><ChevronRight className="w-4 h-4 text-gray-400" /></SettingRow>
            </motion.button>
            <motion.button whileTap={{ scale: 0.98 }} onClick={() => setShowPrivacyModal(true)} className="w-full">
              <SettingRow icon={ShieldCheck} label="Política de Privacidade"><ChevronRight className="w-4 h-4 text-gray-400" /></SettingRow>
            </motion.button>
            <SettingRow icon={Info} label="Versão do App">
              <span className="text-xs text-gray-500">2.0.0</span>
            </SettingRow>
          </SectionCard>
        </motion.div>

        <div className="h-4" />
      </div>

      {/* Delete Account Modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
            onClick={() => setShowDeleteModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl"
            >
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-50 mx-auto mb-4">
                <Trash2 className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 text-center">Excluir Conta</h3>
              <p className="text-sm text-gray-500 text-center mt-2">
                A exclusão precisa ser processada com segurança pela equipe para preservar obrigações legais, pedidos e disputas em aberto.
              </p>
              <div className="flex gap-3 mt-6">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700"
                >
                  Cancelar
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={handleDeleteAccount}
                  disabled={isRequestingDeletion}
                  className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-sm font-medium disabled:opacity-60"
                >
                  {isRequestingDeletion ? 'Enviando...' : 'Solicitar'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Terms Modal */}
      <AnimatePresence>
        {showTermsModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-50 flex items-end"
            onClick={() => setShowTermsModal(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-t-3xl w-full max-h-[80vh] overflow-y-auto p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">Termos de Uso</h3>
                <button onClick={() => setShowTermsModal(false)} className="p-1"><X className="w-5 h-5 text-gray-400" /></button>
              </div>
              <div className="text-sm text-gray-600 space-y-3">
                <p>Ao utilizar a plataforma MeChama, você concorda com os seguintes termos:</p>
                <p><strong>1. Cadastro:</strong> O usuário deve fornecer informações verdadeiras e manter seus dados atualizados.</p>
                <p><strong>2. Serviços:</strong> A MeChama atua como intermediária entre clientes e profissionais, não sendo responsável direta pela execução dos serviços.</p>
                <p><strong>3. Pagamentos:</strong> Todos os pagamentos são processados via sistema de custódia (escrow), garantindo segurança para ambas as partes.</p>
                <p><strong>4. Cancelamentos:</strong> Cancelamentos podem ser realizados até 24h antes do agendamento, sem custos.</p>
                <p><strong>5. Disputas:</strong> Em caso de disputas, a MeChama disponibiliza um sistema de mediação para resolução.</p>
                <p><strong>6. Privacidade:</strong> Seus dados são protegidos conforme nossa Política de Privacidade e a LGPD.</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Privacy Modal */}
      <AnimatePresence>
        {showPrivacyModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-50 flex items-end"
            onClick={() => setShowPrivacyModal(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-t-3xl w-full max-h-[80vh] overflow-y-auto p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">Política de Privacidade</h3>
                <button onClick={() => setShowPrivacyModal(false)} className="p-1"><X className="w-5 h-5 text-gray-400" /></button>
              </div>
              <div className="text-sm text-gray-600 space-y-3">
                <p>A MeChama respeita sua privacidade e protege seus dados pessoais:</p>
                <p><strong>Dados Coletados:</strong> Nome, email, telefone, endereço, dados de pagamento e histórico de serviços.</p>
                <p><strong>Uso dos Dados:</strong> Utilizamos seus dados para viabilizar os serviços, processar pagamentos e melhorar sua experiência.</p>
                <p><strong>Compartilhamento:</strong> Seus dados são compartilhados apenas com o profissional contratado e processadores de pagamento.</p>
                <p><strong>Segurança:</strong> Utilizamos criptografia e medidas de segurança para proteger seus dados.</p>
                <p><strong>Seus Direitos (LGPD):</strong> Você pode solicitar acesso, correção ou exclusão de seus dados a qualquer momento.</p>
                <p><strong>Contato DPO:</strong> privacidade@mechama.com.br</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
