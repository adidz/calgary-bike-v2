
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange }) => {
  return (
    <div className="flex flex-col min-h-screen max-w-md mx-auto bg-black relative font-sans overflow-x-hidden">
      <main className="flex-1 pb-24">
        {children}
      </main>

      {/* Branded Tab Bar */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-black border-t border-white/10 px-4 flex justify-between items-center z-[100] pb-safe pt-3">
        <NavItem icon="fa-th-large" label="Dashboard" active={activeTab === 'DASHBOARD'} onClick={() => onTabChange('DASHBOARD')} />
        <NavItem icon="fa-map" label="Routes" active={activeTab === 'ROUTES'} onClick={() => onTabChange('ROUTES')} />
        <NavItem icon="fa-chart-simple" label="Stats" active={activeTab === 'STATS'} onClick={() => onTabChange('STATS')} />
        <NavItem icon="fa-sliders" label="Settings" active={activeTab === 'SETTINGS'} onClick={() => onTabChange('SETTINGS')} />
      </nav>
    </div>
  );
};

const NavItem: React.FC<{ icon: string, label: string, active?: boolean, onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className="flex-1 flex flex-col items-center gap-1.5 py-1 outline-none transition-all active:opacity-70"
  >
    <i className={`fas ${icon} text-lg ${active ? 'text-[#FF6B35]' : 'text-white/30'}`}></i>
    <span className={`text-[8px] font-black uppercase tracking-widest ${active ? 'text-[#FF6B35]' : 'text-white/30'}`}>{label}</span>
  </button>
);

export default Layout;
