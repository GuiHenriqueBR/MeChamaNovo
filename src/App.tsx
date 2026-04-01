import React, { useState } from 'react';
import { Home, Search, CalendarClock, Wallet, UserCircle, Briefcase } from 'lucide-react';
import { cn } from './lib/utils';
import { HomeView } from './views/HomeView';
import { SearchView } from './views/SearchView';
import { ProfileView } from './views/ProfileView';
import { CheckoutView } from './views/CheckoutView';
import { OrdersView } from './views/OrdersView';
import { WalletView } from './views/WalletView';
import { ProDashboardView } from './views/ProDashboardView';
import { AcademyView } from './views/AcademyView';
import { ProAgendaView } from './views/ProAgendaView';
import { ProProfileEditView } from './views/ProProfileEditView';
import { ChatView } from './views/ChatView';
import { ReviewView } from './views/ReviewView';
import { CreateServiceView } from './views/CreateServiceView';
import { ClientProfileView } from './views/ClientProfileView';
import { ProPromotionsView } from './views/ProPromotionsView';
import { OnboardingView } from './views/OnboardingView';
import { LoginView } from './views/LoginView';
import { ToastProvider, useToast } from './components/Toast';
import { AnimatePresence, motion } from 'motion/react';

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
  | { name: 'pro_promotions' };

export default function App() {
  const [currentView, setCurrentView] = useState<ViewState>({ name: 'onboarding' });
  const [userRole, setUserRole] = useState<'client' | 'pro'>('client');

  const navigate = (view: ViewState) => setCurrentView(view);

  const renderView = () => {
    switch (currentView.name) {
      case 'onboarding':
        return <OnboardingView onNavigate={navigate} />;
      case 'login':
        return <LoginView onNavigate={navigate} setRole={setUserRole} />;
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
        return <WalletView onNavigate={navigate} />;
      case 'pro_dashboard':
        return <ProDashboardView onNavigate={navigate} />;
      case 'academy':
        return <AcademyView onNavigate={navigate} />;
      case 'pro_agenda':
        return <ProAgendaView onNavigate={navigate} />;
      case 'pro_profile':
        return <ProProfileEditView onNavigate={navigate} />;
      case 'chat':
        return <ChatView onNavigate={navigate} orderId={currentView.name === 'chat' ? currentView.orderId : undefined} role={userRole} />;
      case 'review':
        return <ReviewView onNavigate={navigate} orderId={currentView.name === 'review' ? currentView.orderId : ''} />;
      case 'create_service':
        return <CreateServiceView onNavigate={navigate} />;
      case 'client_profile':
        return <ClientProfileView onNavigate={navigate} />;
      case 'pro_promotions':
        return <ProPromotionsView onNavigate={navigate} />;
      default:
        return <HomeView onNavigate={navigate} />;
    }
  };

  return (
    <ToastProvider>
      <div className="flex flex-col h-screen max-w-md mx-auto bg-gray-50 relative overflow-hidden shadow-2xl border-x border-gray-200">
        {/* Header / Role Switcher (For Demo Purposes) */}
        {currentView.name !== 'onboarding' && currentView.name !== 'login' && (
          <div className="absolute top-0 right-0 z-50 p-2">
            <button 
              onClick={() => {
                const newRole = userRole === 'client' ? 'pro' : 'client';
                setUserRole(newRole);
                navigate(newRole === 'pro' ? { name: 'pro_dashboard' } : { name: 'home' });
              }}
              className="text-xs bg-black text-white px-2 py-1 rounded-full opacity-50 hover:opacity-100 transition-opacity"
            >
              Ver como {userRole === 'client' ? 'Profissional' : 'Cliente'}
            </button>
          </div>
        )}

        {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-20 scroll-smooth relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="h-full"
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>

        {/* Bottom Navigation */}
        {currentView.name !== 'onboarding' && currentView.name !== 'login' && (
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
    </ToastProvider>
  );
}

function NavItem({ icon, label, isActive, onClick }: { icon: React.ReactNode; label: string; isActive: boolean; onClick: () => void }) {
  return (
    <motion.button 
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center w-full h-full space-y-1 text-gray-400 transition-colors",
        isActive && "text-green-600"
      )}
    >
      <motion.div 
        animate={{ y: isActive ? -2 : 0 }}
        className={cn("w-6 h-6", isActive && "fill-green-100")}
      >
        {React.cloneElement(icon as React.ReactElement, { strokeWidth: isActive ? 2.5 : 2 })}
      </motion.div>
      <span className="text-[10px] font-medium">{label}</span>
    </motion.button>
  );
}
