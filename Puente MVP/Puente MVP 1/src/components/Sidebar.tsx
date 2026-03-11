import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  ClipboardCheck,
  FileText,
  Bell,
  Settings,
  LogOut,
  X,
  Users,
} from 'lucide-react';
import { useAuth } from '../lib/AuthContext';
import { useNotificationCount } from '../lib/useNotificationCount';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/projects', icon: FolderKanban, label: 'Projects' },
  { to: '/tasks', icon: CheckSquare, label: 'My Tasks' },
  { to: '/approvals', icon: ClipboardCheck, label: 'Approvals' },
  { to: '/documents', icon: FileText, label: 'Documents' },
  { to: '/team', icon: Users, label: 'Team' },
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
  const notificationCount = useNotificationCount();

  const handleSignOut = async () => {
    if (!window.confirm('Are you sure you want to sign out?')) return;
    await signOut();
    navigate('/');
  };

  const handleNavClick = () => {
    if (mobileOpen) onMobileClose();
  };

  const handleNavItemClick = (itemTo: string) => {
    const isActive =
      itemTo === '/dashboard'
        ? location.pathname === '/dashboard'
        : location.pathname.startsWith(itemTo);
    if (isActive) {
      onToggle();
    }
    handleNavClick();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-stone-900/30 backdrop-blur-sm z-40 md:hidden"
          onClick={onMobileClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-screen bg-white border-r border-stone-200 flex flex-col transition-all duration-200 w-64 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 ${collapsed ? 'md:w-16' : 'md:w-56'} z-50`}
      >
      {/* Logo */}
      <div className="h-14 flex items-center justify-between px-4 border-b border-stone-100">
        <button
          onClick={onToggle}
          className="flex items-center space-x-2 overflow-hidden"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <div className="w-7 h-7 rounded-md bg-orange-800 flex items-center justify-center flex-shrink-0">
            <span className="font-brand italic text-white text-sm">P</span>
          </div>
          {!collapsed && (
            <span className="font-brand italic text-stone-900 tracking-wide text-xl hidden md:inline">
              Puente
            </span>
          )}
          <span className="font-brand italic text-stone-900 tracking-wide text-xl md:hidden">
            Puente
          </span>
        </button>
        <button
          onClick={onMobileClose}
          className="p-1.5 rounded-md text-stone-400 hover:text-stone-600 hover:bg-stone-100 transition-colors md:hidden"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-3 px-2 space-y-0.5">
        {navItems.map((item) => {
          const isActive =
            item.to === '/dashboard'
              ? location.pathname === '/dashboard'
              : location.pathname.startsWith(item.to);

          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => handleNavItemClick(item.to)}
              title={collapsed ? item.label : undefined}
              className={`group flex items-center space-x-3 px-3 py-2 rounded-md text-sm transition-colors ${
                isActive
                  ? 'bg-orange-50 text-orange-800 border-l-2 border-orange-800'
                  : 'text-stone-500 hover:bg-stone-50 hover:text-stone-900 border-l-2 border-transparent'
              }`}
            >
              <div className="relative flex-shrink-0">
                <item.icon className={`w-[18px] h-[18px] ${isActive ? 'text-orange-800' : ''}`} />
                {item.to === '/notifications' && notificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-orange-800 text-white text-[9px] font-medium rounded-full flex items-center justify-center">
                    {notificationCount > 9 ? '9+' : notificationCount}
                  </span>
                )}
              </div>
              <span className={`${collapsed ? 'md:hidden' : ''} font-medium`}>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Settings at bottom */}
      <div className="border-t border-stone-100 p-2">
        <NavLink
          to="/settings"
          onClick={() => handleNavItemClick('/settings')}
          title={collapsed ? 'Settings' : undefined}
          className={`flex items-center space-x-3 px-3 py-2 rounded-md text-xs transition-colors ${
            location.pathname === '/settings'
              ? 'text-orange-800'
              : 'text-stone-400 hover:text-stone-600'
          }`}
        >
          <Settings className="w-4 h-4 flex-shrink-0" />
          <span className={`${collapsed ? 'md:hidden' : ''} font-medium`}>Settings</span>
        </NavLink>
      </div>

      {/* User + Sign out */}
      <div className="border-t border-stone-100 p-3">
        <div className="flex items-center justify-between">
          <div className={`flex items-center space-x-2.5 overflow-hidden ${collapsed ? 'md:hidden' : ''}`} title={`${user?.name ?? 'User'} - ${user?.email ?? ''}`}>
            <div className="w-7 h-7 rounded-full bg-stone-100 flex items-center justify-center flex-shrink-0">
              <span className="text-stone-600 font-medium text-xs">{user?.initials ?? 'U'}</span>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-stone-900 truncate">{user?.name ?? 'User'}</p>
              <p className="text-xs text-stone-400 truncate font-mono">{user?.email ?? ''}</p>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            title="Sign out"
            className="p-1.5 rounded-md text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors flex-shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
    </>
  );
}
