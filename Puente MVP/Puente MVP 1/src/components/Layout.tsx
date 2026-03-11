import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Toaster } from 'react-hot-toast';
import { Menu } from 'lucide-react';

export function Layout() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-stone-50">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      {/* Mobile header */}
      <div className="md:hidden fixed top-0 inset-x-0 h-14 bg-white border-b border-stone-200 flex items-center px-4 z-30">
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 -ml-1 rounded-md text-stone-500 hover:text-stone-700 hover:bg-stone-100 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center space-x-2 ml-3">
          <div className="w-6 h-6 rounded-md bg-orange-800 flex items-center justify-center">
            <span className="font-brand italic text-white text-xs">P</span>
          </div>
          <span className="font-brand italic text-stone-900 tracking-wide text-lg">
            Puente
          </span>
        </div>
      </div>

      <main className={`${collapsed ? 'md:ml-16' : 'md:ml-56'} min-h-screen transition-all duration-200 pt-14 md:pt-0`}>
        <div key={location.pathname} className="max-w-6xl mx-auto px-4 md:px-6 py-6 animate-fade-in">
          <Outlet />
        </div>
      </main>
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#fff',
            color: '#1c1917',
            border: '1px solid #e7e5e4',
            borderRadius: '6px',
            fontSize: '13px',
            fontWeight: 500,
            padding: '10px 14px',
          },
          success: {
            iconTheme: { primary: '#9a3412', secondary: '#fff' },
          },
        }}
      />
    </div>
  );
}
