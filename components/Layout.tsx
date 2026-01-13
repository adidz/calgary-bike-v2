import React, { useCallback, useEffect } from 'react';
import { useThemeStore } from '../stores/themeStore';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

interface NavItemProps {
  icon: string;
  label: string;
  active?: boolean;
  theme: 'dark' | 'light';
  onClick: () => void;
}

// Haptic feedback helper (works on supported devices)
const triggerHaptic = () => {
  if ('vibrate' in navigator) {
    navigator.vibrate(10);
  }
};

const NavItem: React.FC<NavItemProps> = ({ icon, label, active, theme, onClick }) => {
  const handleClick = useCallback(() => {
    triggerHaptic();
    onClick();
  }, [onClick]);

  const activeColor = '#FF6B35';
  const inactiveColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(15, 23, 42, 0.4)';

  return (
    <button
      onClick={handleClick}
      className={`
        relative flex-1 flex flex-col items-center justify-center gap-1.5
        py-2 px-3 min-h-[44px] min-w-[64px]
        outline-none select-none
        transition-all duration-150 ease-out
        active:scale-95 active:opacity-80
        focus-visible:ring-2 focus-visible:ring-[#FF6B35]/50 focus-visible:ring-offset-2
        rounded-lg
        ${active ? (theme === 'dark' ? 'bg-[#FF6B35]/10' : 'bg-[#FF6B35]/15') : 'bg-transparent'}
      `}
      role="tab"
      aria-selected={active}
      aria-label={label}
    >
      <i
        className={`
          fas ${icon} text-xl
          transition-all duration-200 ease-out
          ${active ? 'scale-110' : 'scale-100'}
        `}
        style={{ color: active ? activeColor : inactiveColor }}
      />
      <span
        className={`
          text-[9px] font-extrabold uppercase tracking-[0.1em]
          transition-colors duration-200
        `}
        style={{ color: active ? activeColor : inactiveColor }}
      >
        {label}
      </span>

      {/* Active indicator dot */}
      {active && (
        <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#FF6B35] rounded-full" />
      )}
    </button>
  );
};

const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange }) => {
  const { theme } = useThemeStore();

  useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
  }, [theme]);

  const navItems = [
    { id: 'DASHBOARD', icon: 'fa-th-large', label: 'Dashboard' },
    { id: 'ROUTES', icon: 'fa-map', label: 'Routes' },
    { id: 'STATS', icon: 'fa-chart-simple', label: 'Stats' },
    { id: 'SETTINGS', icon: 'fa-sliders', label: 'Settings' },
  ];

  return (
    <div className={`flex flex-col min-h-screen min-h-[100dvh] max-w-md mx-auto relative font-sans overflow-x-hidden transition-colors duration-500 ${theme === 'dark' ? 'bg-[#0A0A0A]' : 'bg-[#F1F5F9]'}`}>

      {/* Background blobs for light mode to make glass pop */}
      {theme === 'light' && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[30%] bg-blue-100 rounded-full blur-[100px] opacity-60" />
          <div className="absolute top-[20%] -right-[10%] w-[40%] h-[40%] bg-orange-100 rounded-full blur-[120px] opacity-40" />
          <div className="absolute bottom-[10%] left-[20%] w-[60%] h-[20%] bg-purple-100 rounded-full blur-[100px] opacity-40" />
        </div>
      )}

      {/* Main content area */}
      <main className="flex-1 pb-28 overflow-y-auto overscroll-contain relative z-10">
        <div key={activeTab} className="animate-page-transition">
          {children}
        </div>
      </main>

      {/* Bottom Navigation Bar - Glassmorphic */}
      <nav
        className="
          fixed bottom-0 left-1/2 -translate-x-1/2 
          w-full max-w-md 
          glass-effect
          px-2 sm:px-4 
          flex justify-around items-center 
          z-[100] 
          pb-safe pt-2
        "
        role="tablist"
        aria-label="Main navigation"
        style={{
          paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 12px)',
        }}
      >
        {navItems.map((item) => (
          <NavItem
            key={item.id}
            icon={item.icon}
            label={item.label}
            active={activeTab === item.id}
            theme={theme}
            onClick={() => onTabChange(item.id)}
          />
        ))}
      </nav>

      {/* Safe area spacer */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-[99] pointer-events-none ${theme === 'dark' ? 'bg-black' : 'bg-transparent'}`}
        style={{ height: 'env(safe-area-inset-bottom, 0px)' }}
        aria-hidden="true"
      />
    </div>
  );
};

export default Layout;
