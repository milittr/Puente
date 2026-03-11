import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Toaster } from 'react-hot-toast';
import { useTheme } from '../lib/ThemeContext';

export function Layout() {
  const location = useLocation();
  const { theme } = useTheme();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      <main className={`${collapsed ? 'ml-16' : 'ml-60'} min-h-screen transition-all duration-200`}>
        <div key={location.pathname} className="max-w-7xl mx-auto px-8 py-8 animate-fade-in">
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
