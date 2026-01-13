
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen max-w-md mx-auto bg-white shadow-xl relative">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-red-600 text-white p-4 shadow-md flex items-center justify-between">
        <div className="flex items-center gap-2">
          <i className="fas fa-bicycle text-2xl"></i>
          <h1 className="text-xl font-bold tracking-tight">YYC Bike Guide</h1>
        </div>
        <button className="p-2 hover:bg-red-700 rounded-full transition-colors">
          <i className="fas fa-info-circle"></i>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-24">
        {children}
      </main>

      {/* Persistent Bottom Nav */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-200 py-3 px-6 flex justify-between items-center z-50">
        <NavItem icon="fa-map" label="Map" active />
        <NavItem icon="fa-route" label="AI Guide" />
        <NavItem icon="fa-shield-halved" label="Safety" />
        <NavItem icon="fa-cog" label="Settings" />
      </nav>
    </div>
  );
};

const NavItem: React.FC<{ icon: string, label: string, active?: boolean }> = ({ icon, label, active }) => (
  <button className={`flex flex-col items-center gap-1 ${active ? 'text-red-600' : 'text-gray-400'} hover:text-red-500 transition-colors`}>
    <i className={`fas ${icon} text-lg`}></i>
    <span className="text-xs font-medium">{label}</span>
  </button>
);

export default Layout;
