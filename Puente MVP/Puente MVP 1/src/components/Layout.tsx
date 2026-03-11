import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Toaster } from 'react-hot-toast';
import { useTheme } from '../lib/ThemeContext';
import { Menu } from 'lucide-react';

export function Layout() {
  const location = useLocation();
  const { theme } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      {/* Mobile header */}
      <div className="md:hidden fixed top-0 inset-x-0 h-14 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center px-4 z-30">
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 -ml-1 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center space-x-2 ml-3">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-coral-500 to-coral-400 flex items-center justify-center">
            <span className="text-white font-bold text-[10px]">P</span>
          </div>
          <span className="text-sm font-bold text-gray-900 dark:text-white tracking-tight">
            Puente<span className="text-coral-400">.</span>
          </span>
        </div>
      </div>

      <main className={`${collapsed ? 'md:ml-16' : 'md:ml-60'} min-h-screen transition-all duration-200 pt-14 md:pt-0`}>
        <div key={location.pathname} className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-8 animate-fade-in">
          <Outlet />
        </div>
      </main>
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: theme === 'dark' ? '#1f2937' : '#fff',
            color: theme === 'dark' ? '#f3f4f6' : '#111827',
            border: `1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'}`,
            borderRadius: '10px',
            fontSize: '13px',
            fontWeight: 500,
            boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            padding: '12px 16px',
          },
          success: {
            iconTheme: { primary: '#FF6B58', secondary: theme === 'dark' ? '#1f2937' : '#fff' },
          },
        }}
      />
    </div>
  );
}
