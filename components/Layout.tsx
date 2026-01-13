
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen max-w-md mx-auto bg-white shadow-2xl relative font-sans">
      {/* Google Maps doesn't typically have a thick header, it uses the floating search bar */}
      
      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20">
        {children}
      </main>

      {/* Material Bottom Navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-100 py-1.5 px-4 flex justify-between items-center z-50">
        <NavItem icon="fa-map" label="Explore" active />
        <NavItem icon="fa-route" label="Go" />
        <NavItem icon="fa-bookmark" label="Saved" />
        <NavItem icon="fa-circle-plus" label="Contribute" />
        <NavItem icon="fa-bell" label="Updates" />
      </nav>
    </div>
  );
};

const NavItem: React.FC<{ icon: string, label: string, active?: boolean }> = ({ icon, label, active }) => (
  <button className="flex flex-col items-center gap-1 group flex-1">
    <div className={`px-5 py-1 rounded-full transition-colors flex items-center justify-center ${active ? 'bg-[#E8F0FE]' : 'group-hover:bg-gray-50'}`}>
      <i className={`fas ${icon} text-lg ${active ? 'text-[#1A73E8]' : 'text-[#5F6368]'}`}></i>
    </div>
    <span className={`text-[10px] font-medium tracking-tight ${active ? 'text-[#1A73E8]' : 'text-[#5F6368]'}`}>{label}</span>
  </button>
);

export default Layout;
