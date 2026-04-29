import React, { lazy, Suspense, useEffect, useState } from 'react';
import { AlertTriangle, Briefcase, CalendarClock, Home, Search, UserCircle, Wallet } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

import { ToastProvider, useToast } from './components/Toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { isDemoModeEnabled, isSupabaseConfigured } from './lib/supabase';
import { cn } from './lib/utils';

const AcademyView = lazy(() => import('./views/AcademyView').then(module => ({ default: module.AcademyView })));
const ChatView = lazy(() => import('./views/ChatView').then(module => ({ default: module.ChatView })));
const CheckoutView = lazy(() => import('./views/CheckoutView').then(module => ({ default: module.CheckoutView })));
const ClientProfileView = lazy(() => import('./views/ClientProfileView').then(module => ({ default: module.ClientProfileView })));
const CreateServiceView = lazy(() => import('./views/CreateServiceView').then(module => ({ default: module.CreateServiceView })));
const CustomRequestView = lazy(() => import('./views/CustomRequestView').then(module => ({ default: module.CustomRequestView })));
const DisputeView = lazy(() => import('./views/DisputeView').then(module => ({ default: module.DisputeView })));
const FavoritesView = lazy(() => import('./views/FavoritesView').then(module => ({ default: module.FavoritesView })));
const HelpView = lazy(() => import('./views/HelpView').then(module => ({ default: module.HelpView })));
const HomeView = lazy(() => import('./views/HomeView').then(module => ({ default: module.HomeView })));
const LoginView = lazy(() => import('./views/LoginView').then(module => ({ default: module.LoginView })));
const NotificationsView = lazy(() => import('./views/NotificationsView').then(module => ({ default: module.NotificationsView })));
const OnboardingView = lazy(() => import('./views/OnboardingView').then(module => ({ default: module.OnboardingView })));
const OrderDetailView = lazy(() => import('./views/OrderDetailView').then(module => ({ default: module.OrderDetailView })));
const OrdersView = lazy(() => import('./views/OrdersView').then(module => ({ default: module.OrdersView })));
const ProAgendaView = lazy(() => import('./views/ProAgendaView').then(module => ({ default: module.ProAgendaView })));
const ProDashboardView = lazy(() => import('./views/ProDashboardView').then(module => ({ default: module.ProDashboardView })));
const ProfileView = lazy(() => import('./views/ProfileView').then(module => ({ default: module.ProfileView })));
const ProProfileEditView = lazy(() => import('./views/ProProfileEditView').then(module => ({ default: module.ProProfileEditView })));
const ProPromotionsView = lazy(() => import('./views/ProPromotionsView').then(module => ({ default: module.ProPromotionsView })));
const ReferralView = lazy(() => import('./views/ReferralView').then(module => ({ default: module.ReferralView })));
const ReviewView = lazy(() => import('./views/ReviewView').then(module => ({ default: module.ReviewView })));
const SearchView = lazy(() => import('./views/SearchView').then(module => ({ default: module.SearchView })));
const SettingsView = lazy(() => import('./views/SettingsView').then(module => ({ default: module.SettingsView })));
const SOSView = lazy(() => import('./views/SOSView').then(module => ({ default: module.SOSView })));
const WalletView = lazy(() => import('./views/WalletView').then(module => ({ default: module.WalletView })));

export type ViewState = 
  | { name: 'onboarding' }
  | { name: 'login' }
  | { name: 'home' }
  | { name: 'search'; query?: string; category?: string }
  | { name: 'profile'; proId: string }
  | { name: 'checkout'; proId: string; serviceId: string }
  | { name: 'orders' }
  | { name: 'wallet' }
  | { name: 'pro_dashboard' }
  | { name: 'academy' }
  | { name: 'pro_agenda' }
  | { name: 'pro_profile' }
  | { name: 'chat'; orderId?: string }
  | { name: 'review'; orderId: string }
  | { name: 'create_service' }
  | { name: 'client_profile' }
  | { name: 'pro_promotions' }
  | { name: 'order_detail'; orderId: string }
  | { name: 'favorites' }
  | { name: 'notifications' }
  | { name: 'settings' }
  | { name: 'help' }
  | { name: 'custom_request' }
  | { name: 'dispute'; orderId: string }
  | { name: 'referral' }
  | { name: 'sos' };

const BOTTOM_NAV_HIDDEN_VIEWS: ViewState['name'][] = [
  'chat',
  'checkout',
  'create_service',
  'custom_request',
  'dispute',
  'order_detail',
  'review',
  'sos',
];

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </AuthProvider>
  );
}

function AppContent() {
  const [currentView, setCurrentView] = useState<ViewState>({ name: 'onboarding' });
  const [userRole, setUserRole] = useState<'client' | 'pro'>('client');
  const { loading, profile, setMockRole, signOut, updateProfile } = useAuth();
  const { showToast } = useToast();
  const isDemoMode = isDemoModeEnabled();
  const isConfiguredForRuntime = isSupabaseConfigured() || isDemoMode;
  const [isSwitchingRole, setIsSwitchingRole] = useState(false);

  useEffect(() => {
    if (profile?.role) setUserRole(profile.role);
  }, [profile?.role]);

  const navigate = (view: ViewState) => setCurrentView(view);

  const handleRoleSwitch = async () => {
    if (isSwitchingRole) return;
    const newRole = userRole === 'client' ? 'pro' : 'client';
    const previousRole = userRole;
    const roleLabel = newRole === 'pro' ? 'profissional' : 'cliente';

    setIsSwitchingRole(true);
    setUserRole(newRole);
    if (isDemoMode) setMockRole(newRole);

    const { error } = await updateProfile({ role: newRole });
    if (error) {
      setUserRole(previousRole);
      if (isDemoMode) setMockRole(previousRole);
      showToast(error, 'error');
      setIsSwitchingRole(false);
      return;
    }

    showToast(
      isDemoMode ? `Perfil alterado para ${roleLabel} em modo demo.` : `Perfil alterado para ${roleLabel}.`,
      'success',
    );
    navigate(newRole === 'pro' ? { name: 'pro_dashboard' } : { name: 'home' });
    setIsSwitchingRole(false);
  };

  const handleLogin = (role: 'client' | 'pro') => {
    setUserRole(role);
    if (isDemoMode) setMockRole(role);
  };

  const handleLogout = async () => {
    await signOut();
    setUserRole('client');
    if (isDemoMode) setMockRole('client');
    navigate({ name: 'login' });
  };

  if (loading) return <ViewLoading />;

  if (!isConfiguredForRuntime) {
    return <ProductionConfigMissing />;
  }

  const isAuthView = currentView.name === 'onboarding' || currentView.name === 'login';
  const shouldShowBottomNav = !isAuthView && !BOTTOM_NAV_HIDDEN_VIEWS.includes(currentView.name);

  const renderView = () => {
    switch (currentView.name) {
      case 'onboarding':
        return <OnboardingView onComplete={() => navigate({ name: 'home' })} onNavigate={navigate} />;
      case 'login':
        return <LoginView onLogin={handleLogin} onNavigate={navigate} />;
      case 'home':
        return <HomeView onNavigate={navigate} />;
      case 'search':
        return <SearchView onNavigate={navigate} initialQuery={currentView.query} initialCategory={currentView.category} />;
      case 'profile':
        return <ProfileView proId={currentView.proId} onNavigate={navigate} />;
      case 'checkout':
        return <CheckoutView proId={currentView.proId} serviceId={currentView.serviceId} onNavigate={navigate} />;
      case 'orders':
        return <OrdersView onNavigate={navigate} />;
      case 'wallet':
        return <WalletView onNavigate={navigate} role={userRole} />;
      case 'pro_dashboard':
        return <ProDashboardView onNavigate={navigate} onSwitchRole={handleRoleSwitch} isSwitchingRole={isSwitchingRole} />;
      case 'academy':
        return <AcademyView onNavigate={navigate} />;
      case 'pro_agenda':
        return <ProAgendaView onNavigate={navigate} />;
      case 'pro_profile':
        return <ProProfileEditView onNavigate={navigate} onSwitchRole={handleRoleSwitch} isSwitchingRole={isSwitchingRole} />;
      case 'chat':
        return <ChatView onNavigate={navigate} orderId={currentView.name === 'chat' ? currentView.orderId : undefined} role={userRole} />;
      case 'review':
        return <ReviewView onNavigate={navigate} orderId={currentView.name === 'review' ? currentView.orderId : ''} />;
      case 'create_service':
        return <CreateServiceView onNavigate={navigate} />;
      case 'client_profile':
        return <ClientProfileView onNavigate={navigate} onLogout={handleLogout} onSwitchRole={handleRoleSwitch} isSwitchingRole={isSwitchingRole} />;
      case 'pro_promotions':
        return <ProPromotionsView onNavigate={navigate} />;
      case 'order_detail':
        return <OrderDetailView orderId={currentView.orderId} onNavigate={navigate} role={userRole} />;
      case 'favorites':
        return <FavoritesView onNavigate={navigate} />;
      case 'notifications':
        return <NotificationsView onNavigate={navigate} />;
      case 'settings':
        return <SettingsView onNavigate={navigate} />;
      case 'help':
        return <HelpView onNavigate={navigate} />;
      case 'custom_request':
        return <CustomRequestView onNavigate={navigate} />;
      case 'dispute':
        return <DisputeView orderId={currentView.orderId} onNavigate={navigate} />;
      case 'referral':
        return <ReferralView onNavigate={navigate} />;
      case 'sos':
        return <SOSView onNavigate={navigate} />;
      default:
        return <HomeView onNavigate={navigate} />;
    }
  };

  return (
      <div className="flex flex-col h-screen max-w-md mx-auto bg-gray-50 relative overflow-hidden shadow-2xl border-x border-gray-200">
        {/* Main Content Area */}
      <main className={cn('flex-1 overflow-y-auto scroll-smooth relative', shouldShowBottomNav ? 'pb-20' : 'pb-0')}>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="h-full"
          >
            <Suspense fallback={<ViewLoading />}>{renderView()}</Suspense>
          </motion.div>
        </AnimatePresence>
      </main>

        {/* Bottom Navigation */}
        {shouldShowBottomNav && (
          <nav className="absolute bottom-0 w-full bg-white border-t border-gray-200 flex justify-around items-center h-16 px-2 pb-safe z-40">
            {userRole === 'client' ? (
              <>
                <NavItem icon={<Home />} label="Início" isActive={currentView.name === 'home'} onClick={() => navigate({ name: 'home' })} />
                <NavItem icon={<Search />} label="Buscar" isActive={currentView.name === 'search'} onClick={() => navigate({ name: 'search' })} />
                <NavItem icon={<CalendarClock />} label="Pedidos" isActive={currentView.name === 'orders'} onClick={() => navigate({ name: 'orders' })} />
                <NavItem icon={<Wallet />} label="Pay" isActive={currentView.name === 'wallet'} onClick={() => navigate({ name: 'wallet' })} />
                <NavItem icon={<UserCircle />} label="Perfil" isActive={currentView.name === 'client_profile'} onClick={() => navigate({ name: 'client_profile' })} />
              </>
            ) : (
              <>
                <NavItem icon={<Briefcase />} label="Painel" isActive={currentView.name === 'pro_dashboard'} onClick={() => navigate({ name: 'pro_dashboard' })} />
                <NavItem icon={<CalendarClock />} label="Agenda" isActive={currentView.name === 'pro_agenda'} onClick={() => navigate({ name: 'pro_agenda' })} />
                <NavItem icon={<Wallet />} label="MeChama Pay" isActive={currentView.name === 'wallet'} onClick={() => navigate({ name: 'wallet' })} />
                <NavItem icon={<UserCircle />} label="Perfil" isActive={currentView.name === 'pro_profile'} onClick={() => navigate({ name: 'pro_profile' })} />
              </>
            )}
          </nav>
        )}
      </div>
  );
}

function ProductionConfigMissing() {
  return (
    <div className="flex h-screen max-w-md mx-auto items-center justify-center bg-gray-950 px-6 text-white shadow-2xl">
      <div className="w-full rounded-2xl border border-white/10 bg-white/5 p-5">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-yellow-400/10 text-yellow-300">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold">Configuração de produção necessária</h1>
        <p className="mt-2 text-sm leading-relaxed text-gray-300">
          O MeChama não inicia com dados mockados por padrão. Configure o Supabase para usar dados reais.
        </p>
        <div className="mt-4 space-y-2 rounded-xl bg-black/20 p-3 text-xs text-gray-200">
          <p>VITE_SUPABASE_URL</p>
          <p>VITE_SUPABASE_ANON_KEY</p>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-gray-400">
          Para ambiente de demonstração local, habilite explicitamente VITE_ENABLE_DEMO_MODE=true.
        </p>
      </div>
    </div>
  );
}

function ViewLoading() {
  return (
    <div className="flex h-full items-center justify-center bg-gray-50">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
    </div>
  );
}

function NavItem({ icon, label, isActive, onClick }: { icon: React.ReactElement<{ strokeWidth?: number }>; label: string; isActive: boolean; onClick: () => void }) {
  return (
    <motion.button 
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center w-full h-full space-y-1 text-gray-400 transition-colors",
        isActive && "text-blue-600"
      )}
    >
      <motion.div 
        animate={{ y: isActive ? -2 : 0 }}
        className={cn("w-6 h-6", isActive && "fill-blue-100")}
      >
        {React.cloneElement(icon, { strokeWidth: isActive ? 2.5 : 2 })}
      </motion.div>
      <span className="text-[10px] font-medium">{label}</span>
    </motion.button>
  );
}
