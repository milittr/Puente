import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  ClipboardCheck,
  FileText,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  X,
} from 'lucide-react';
import { useAuth } from '../lib/AuthContext';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/projects', icon: FolderKanban, label: 'Projects' },
  { to: '/tasks', icon: CheckSquare, label: 'My Tasks' },
  { to: '/approvals', icon: ClipboardCheck, label: 'Approvals' },
  { to: '/documents', icon: FileText, label: 'Documents' },
  { to: '/notifications', icon: Bell, label: 'Notifications' },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    if (!window.confirm('Are you sure you want to sign out?')) return;
    await signOut();
    navigate('/');
  };

  const handleNavClick = () => {
    if (mobileOpen) onMobileClose();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 md:hidden"
          onClick={onMobileClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-screen bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col transition-all duration-200 w-64 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 ${collapsed ? 'md:w-16' : 'md:w-60'} z-50`}
      >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-gray-100 dark:border-gray-700">
        <button
          onClick={onToggle}
          className="flex items-center space-x-2.5 overflow-hidden"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-coral-500 to-coral-400 flex items-center justify-center flex-shrink-0 shadow-sm">
            <span className="text-white font-bold text-sm">P</span>
          </div>
          {!collapsed && (
            <span className="text-lg font-bold text-gray-900 dark:text-white tracking-tight hidden md:inline">
              Puente<span className="text-coral-400">.</span>
            </span>
          )}
          <span className="text-lg font-bold text-gray-900 dark:text-white tracking-tight md:hidden">
            Puente<span className="text-coral-400">.</span>
          </span>
        </button>
        <button
          onClick={onMobileClose}
          className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors md:hidden"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2 space-y-1">
        {navItems.map((item) => {
          const isActive =
            item.to === '/dashboard'
              ? location.pathname === '/dashboard'
              : location.pathname.startsWith(item.to);

          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={handleNavClick}
              onDoubleClick={onToggle}
              title={collapsed ? item.label : undefined}
              className={`group flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-coral-50 dark:bg-coral-900/30 text-coral-600 dark:text-coral-400 border-l-[3px] border-coral-500 shadow-sm shadow-coral-100/50 dark:shadow-none'
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white border-l-[3px] border-transparent'
              }`}
            >
              <item.icon className={`w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-110 ${isActive ? 'text-coral-500 dark:text-coral-400' : ''}`} />
              <span className={collapsed ? 'md:hidden' : ''}>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Settings at bottom */}
      <div className="border-t border-gray-100 dark:border-gray-700 p-2 space-y-1">
        <NavLink
          to="/settings"
          onClick={handleNavClick}
          onDoubleClick={onToggle}
          title={collapsed ? 'Settings' : undefined}
          className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            location.pathname === '/settings'
              ? 'bg-coral-50 dark:bg-coral-900/30 text-coral-600 dark:text-coral-400'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          <Settings className="w-5 h-5 flex-shrink-0" />
          <span className={collapsed ? 'md:hidden' : ''}>Settings</span>
        </NavLink>
      </div>

      {/* User + Collapse */}
      <div className="border-t border-gray-100 dark:border-gray-700 p-3">
        <div className="flex items-center justify-between">
          <div className={`flex items-center space-x-3 overflow-hidden ${collapsed ? 'md:hidden' : ''}`} title={`${user?.name ?? 'User'} — ${user?.email ?? ''}`}>
            <div className="w-8 h-8 rounded-full bg-coral-100 dark:bg-coral-900/40 flex items-center justify-center flex-shrink-0">
              <span className="text-coral-600 dark:text-coral-400 font-semibold text-sm">{user?.initials ?? 'U'}</span>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user?.name ?? 'User'}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.email ?? ''}</p>
            </div>
          </div>
          <div className="flex items-center space-x-1">
            <button
              onClick={handleSignOut}
              title="Sign out"
              className={`p-1.5 rounded-lg text-gray-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex-shrink-0 ${collapsed ? 'md:hidden' : ''}`}
            >
              <LogOut className="w-4 h-4" />
            </button>
            <button
              onClick={onToggle}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex-shrink-0 hidden md:block"
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </aside>
    </>
  );
}
