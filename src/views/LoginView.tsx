import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ViewState } from '../App';
import { Phone, Lock, Eye, EyeOff, ArrowRight, Fingerprint, Briefcase, RotateCw } from 'lucide-react';
import { useToast } from '../components/Toast';
import { Logo } from '../components/Logo';
import { useAuth } from '../contexts/AuthContext';
import { isDemoModeEnabled, isSupabaseConfigured } from '../lib/supabase';
import { cn } from '../lib/utils';

interface LoginViewProps {
  onLogin: (role: 'client' | 'pro') => void;
  onNavigate: (view: ViewState) => void;
}

function maskPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function maskCPF(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}

function extractDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function LoginView({ onLogin, onNavigate }: LoginViewProps) {
  const isDemoMode = isDemoModeEnabled();
  const [loginMethod, setLoginMethod] = useState<'phone' | 'cpf'>('phone');
  const [phone, setPhone] = useState('');
  const [cpf, setCpf] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { showToast } = useToast();
  const { signInWithPhone, verifyOtp } = useAuth();

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (loginMethod === 'phone') {
      if (extractDigits(phone).length !== 11) {
        newErrors.identifier = 'Telefone deve ter 11 dígitos';
      }
    } else {
      if (extractDigits(cpf).length !== 11) {
        newErrors.identifier = 'CPF deve ter 11 dígitos';
      }
    }

    if (loginMethod === 'cpf' && !isDemoMode) {
      newErrors.identifier = 'Login por CPF ainda não está configurado para produção.';
    }

    if (isDemoMode && password.length < 6) {
      newErrors.password = 'Senha deve ter pelo menos 6 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (isSupabaseConfigured() && loginMethod === 'phone') {
      setIsLoading(true);
      const fullPhone = `+55${extractDigits(phone)}`;
      const { error } = await signInWithPhone(fullPhone);
      setIsLoading(false);

      if (error) {
        showToast(error, 'error');
        return;
      }

      setOtpStep(true);
      showToast('Código enviado por SMS!', 'success');
      return;
    }

    if (!isDemoMode) {
      showToast('Use login por telefone com SMS. Outros métodos ainda exigem configuração de provedor.', 'error');
      return;
    }

    const role = isPro ? 'pro' : 'client';
    onLogin(role);
    showToast('Login realizado em modo demo.', 'success');
    onNavigate({ name: role === 'pro' ? 'pro_dashboard' : 'home' });
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      setErrors({ otp: 'Código deve ter 6 dígitos' });
      return;
    }

    setIsLoading(true);
    const fullPhone = `+55${extractDigits(phone)}`;
    const { error } = await verifyOtp(fullPhone, otpCode);
    setIsLoading(false);

    if (error) {
      showToast(error, 'error');
      return;
    }

    const role = isDemoMode ? (isPro ? 'pro' : 'client') : 'client';
    onLogin(role);
    showToast('Login realizado com sucesso!', 'success');
    onNavigate({ name: role === 'pro' ? 'pro_dashboard' : 'home' });
  };

  const handleResendOtp = async () => {
    setIsLoading(true);
    const fullPhone = `+55${extractDigits(phone)}`;
    const { error } = await signInWithPhone(fullPhone);
    setIsLoading(false);

    if (error) {
      showToast(error, 'error');
    } else {
      showToast('Código reenviado!', 'success');
    }
  };

  const handleSocialLogin = (provider: string) => {
    if (!isDemoMode) {
      showToast(`Login com ${provider} ainda não está configurado no Supabase`, 'error');
      return;
    }

    const role = isPro ? 'pro' : 'client';
    onLogin(role);
    showToast(`Login com ${provider} realizado em modo demo.`, 'success');
    onNavigate({ name: role === 'pro' ? 'pro_dashboard' : 'home' });
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="flex-1 flex flex-col justify-center px-6 py-8 overflow-y-auto">
        {/* Brand */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <Logo size="lg" className="justify-center" />
          {!otpStep ? (
            <>
              <h2 className="text-xl font-bold text-gray-900 mt-3">Bem-vindo ao MeChama</h2>
              <p className="text-gray-500 mt-1 text-sm">Conectando você aos melhores profissionais</p>
            </>
          ) : (
            <>
              <h2 className="text-xl font-bold text-gray-900 mt-3">Verificar código</h2>
              <p className="text-gray-500 mt-1 text-sm">Enviamos um código SMS para {phone}</p>
            </>
          )}
        </motion.div>

        <AnimatePresence mode="wait">
        {otpStep ? (
          <motion.form
            key="otp"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            onSubmit={handleVerifyOtp}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Código de verificação</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="000000"
                value={otpCode}
                onChange={(e) => {
                  setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                  setErrors({});
                }}
                className={cn(
                  'w-full bg-gray-50 border rounded-xl py-4 px-4 text-center text-2xl font-bold tracking-[0.5em] focus:outline-none focus:ring-2 transition-all',
                  errors.otp ? 'border-red-400 focus:ring-red-200' : 'border-gray-200 focus:ring-blue-200 focus:border-blue-500'
                )}
                autoFocus
              />
              {errors.otp && <p className="text-red-500 text-xs mt-1 text-center">{errors.otp}</p>}
            </div>

            <button
              type="submit"
              disabled={isLoading || otpCode.length !== 6}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-bold py-4 rounded-xl shadow-md transition-all flex items-center justify-center disabled:opacity-50"
            >
              {isLoading ? <RotateCw className="w-5 h-5 animate-spin" /> : <>Verificar <ArrowRight className="w-5 h-5 ml-2" /></>}
            </button>

            <div className="flex items-center justify-between">
              <button type="button" onClick={() => { setOtpStep(false); setOtpCode(''); }} className="text-sm font-medium text-gray-500">
                ← Voltar
              </button>
              <button type="button" onClick={handleResendOtp} disabled={isLoading} className="text-sm font-medium text-blue-600 disabled:opacity-50">
                Reenviar código
              </button>
            </div>
          </motion.form>
        ) : (
          <motion.form
            key="login"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            onSubmit={handleSubmit}
            className="space-y-4"
          >
          {/* Method Toggle */}
          <div className="flex bg-gray-100 rounded-xl p-1">
            <button
              type="button"
              onClick={() => { setLoginMethod('phone'); setErrors({}); }}
              className={cn(
                'flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all',
                loginMethod === 'phone' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
              )}
            >
              Telefone
            </button>
            <button
              type="button"
              onClick={() => { setLoginMethod('cpf'); setErrors({}); }}
              className={cn(
                'flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all',
                loginMethod === 'cpf' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
              )}
            >
              Entrar com CPF
            </button>
          </div>

          {/* Identifier Input */}
          <div>
            {loginMethod === 'phone' ? (
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <span className="absolute left-12 top-1/2 -translate-y-1/2 text-sm text-gray-500 font-medium">+55</span>
                <input
                  type="tel"
                  placeholder="(11) 99999-9999"
                  value={phone}
                  onChange={(e) => {
                    setPhone(maskPhone(e.target.value));
                    setErrors((prev) => ({ ...prev, identifier: '' }));
                  }}
                  className={cn(
                    'w-full bg-gray-50 border rounded-xl py-3.5 pl-[5.25rem] pr-4 focus:outline-none focus:ring-2 transition-all text-sm',
                    errors.identifier ? 'border-red-400 focus:ring-red-200' : 'border-gray-200 focus:ring-blue-200 focus:border-blue-500'
                  )}
                />
              </div>
            ) : (
              <div className="relative">
                <Fingerprint className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="000.000.000-00"
                  value={cpf}
                  onChange={(e) => {
                    setCpf(maskCPF(e.target.value));
                    setErrors((prev) => ({ ...prev, identifier: '' }));
                  }}
                  className={cn(
                    'w-full bg-gray-50 border rounded-xl py-3.5 pl-12 pr-4 focus:outline-none focus:ring-2 transition-all text-sm',
                    errors.identifier ? 'border-red-400 focus:ring-red-200' : 'border-gray-200 focus:ring-blue-200 focus:border-blue-500'
                  )}
                />
              </div>
            )}
            {errors.identifier && <p className="text-red-500 text-xs mt-1 ml-1">{errors.identifier}</p>}
          </div>

          {/* Password */}
          <div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Sua senha"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrors((prev) => ({ ...prev, password: '' }));
                }}
                className={cn(
                  'w-full bg-gray-50 border rounded-xl py-3.5 pl-12 pr-12 focus:outline-none focus:ring-2 transition-all text-sm',
                  errors.password ? 'border-red-400 focus:ring-red-200' : 'border-gray-200 focus:ring-blue-200 focus:border-blue-500'
                )}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {errors.password && <p className="text-red-500 text-xs mt-1 ml-1">{errors.password}</p>}
          </div>

          {/* Forgot Password */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => showToast('Link enviado por SMS', 'info')}
              className="text-sm font-medium text-blue-600"
            >
              Esqueci minha senha
            </button>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-bold py-4 rounded-xl shadow-md transition-all flex items-center justify-center"
          >
            Entrar
            <ArrowRight className="w-5 h-5 ml-2" />
          </button>
          </motion.form>
        )}
        </AnimatePresence>

        {!otpStep && isDemoMode && (
        <>
        {/* Divider */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex items-center my-6"
        >
          <div className="flex-1 h-px bg-gray-200" />
          <span className="px-4 text-sm text-gray-400">ou continue com</span>
          <div className="flex-1 h-px bg-gray-200" />
        </motion.div>

        {/* Social Login */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="grid grid-cols-2 gap-3"
        >
          <button
            type="button"
            onClick={() => handleSocialLogin('Google')}
            className="flex items-center justify-center py-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            <span className="text-sm font-semibold text-gray-700">Google</span>
          </button>
          <button
            type="button"
            onClick={() => handleSocialLogin('Apple')}
            className="flex items-center justify-center py-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
            </svg>
            <span className="text-sm font-semibold text-gray-700">Apple</span>
          </button>
        </motion.div>

        {/* Sign Up Link */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-center mt-6 text-sm text-gray-500"
        >
          Não tem conta?{' '}
          <button onClick={() => onNavigate({ name: 'onboarding' })} className="font-bold text-blue-600">
            Cadastre-se
          </button>
        </motion.p>

        {/* Pro Toggle */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="mt-6 flex items-center justify-center gap-3 py-3 px-4 bg-gray-50 rounded-xl"
        >
          <Briefcase className="w-5 h-5 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">Sou Profissional</span>
          <button
            type="button"
            onClick={() => setIsPro(!isPro)}
            className={cn(
              'relative w-11 h-6 rounded-full transition-colors',
              isPro ? 'bg-blue-500' : 'bg-gray-300'
            )}
          >
            <span
              className={cn(
                'absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform',
                isPro && 'translate-x-5'
              )}
            />
          </button>
        </motion.div>
        </>
        )}
      </div>
    </div>
  );
}
