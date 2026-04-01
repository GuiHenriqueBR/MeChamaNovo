import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ViewState } from '../App';
import { Mail, Lock, ArrowRight, User } from 'lucide-react';
import { useToast } from '../components/Toast';

export function LoginView({ onNavigate, setRole }: { onNavigate: (view: ViewState) => void, setRole: (role: 'client' | 'pro') => void }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [selectedRole, setSelectedRole] = useState<'client' | 'pro'>('client');
  const { showToast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (!isLogin && !name)) {
      showToast('Preencha todos os campos', 'error');
      return;
    }
    
    // Simulate login/register
    setRole(selectedRole);
    showToast(isLogin ? 'Login realizado com sucesso!' : 'Conta criada com sucesso!', 'success');
    onNavigate({ name: selectedRole === 'client' ? 'home' : 'pro_dashboard' });
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="flex-1 flex flex-col justify-center px-6 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <div className="w-16 h-16 bg-green-600 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-2xl">M</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">{isLogin ? 'Bem-vindo de volta' : 'Crie sua conta'}</h1>
          <p className="text-gray-500 mt-2">
            {isLogin ? 'Acesse sua conta para continuar' : 'Junte-se ao maior ecossistema de serviços'}
          </p>
        </motion.div>

        <motion.form 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          {!isLogin && (
            <div className="space-y-3 mb-6">
              <label className="text-sm font-bold text-gray-700">Eu quero usar o MeChama para:</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedRole('client')}
                  className={`p-3 rounded-xl border-2 text-sm font-bold transition-colors ${selectedRole === 'client' ? 'border-green-600 bg-green-50 text-green-700' : 'border-gray-200 text-gray-500'}`}
                >
                  Contratar Serviços
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRole('pro')}
                  className={`p-3 rounded-xl border-2 text-sm font-bold transition-colors ${selectedRole === 'pro' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-500'}`}
                >
                  Oferecer Serviços
                </button>
              </div>
            </div>
          )}

          {!isLogin && (
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="text" 
                placeholder="Nome completo" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all"
              />
            </div>
          )}

          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input 
              type="email" 
              placeholder="Seu e-mail" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all"
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input 
              type="password" 
              placeholder="Sua senha" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all"
            />
          </div>

          {isLogin && (
            <div className="flex justify-end">
              <button type="button" className="text-sm font-medium text-green-600 hover:text-green-700">Esqueceu a senha?</button>
            </div>
          )}

          <button 
            type="submit"
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-xl shadow-md transition-colors flex items-center justify-center mt-6"
          >
            {isLogin ? 'Entrar' : 'Criar Conta'}
            <ArrowRight className="w-5 h-5 ml-2" />
          </button>
        </motion.form>

        <div className="mt-8 text-center">
          <p className="text-gray-500 text-sm">
            {isLogin ? 'Ainda não tem uma conta?' : 'Já tem uma conta?'}
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="ml-1 font-bold text-green-600 hover:text-green-700"
            >
              {isLogin ? 'Cadastre-se' : 'Faça login'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
