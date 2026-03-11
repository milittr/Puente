import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Bell, Monitor, LogOut, Shield, Save, Check } from 'lucide-react';
import { useTheme } from '../lib/ThemeContext';
import { useAuth } from '../lib/AuthContext';
import toast from 'react-hot-toast';

export function SettingsPage() {
  const { theme, toggle } = useTheme();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name ?? '');
  const [email] = useState(user?.email ?? '');
  const [company, setCompany] = useState(() => {
    try { return JSON.parse(localStorage.getItem('puente_profile') ?? '{}').company ?? ''; } catch { return ''; }
  });
  const [role, setRole] = useState(() => {
    try { return JSON.parse(localStorage.getItem('puente_profile') ?? '{}').role ?? 'Project Manager'; } catch { return 'Project Manager'; }
  });
  const [saved, setSaved] = useState(false);

  const [notifications, setNotifications] = useState(() => {
    try { return JSON.parse(localStorage.getItem('puente_notif_prefs') ?? 'null') ?? { tasks: true, status: true, approvals: true, dueDate: true, comments: true }; }
    catch { return { tasks: true, status: true, approvals: true, dueDate: true, comments: true }; }
  });

  const handleSaveProfile = () => {
    // Update user name in auth storage
    if (user) {
      const updated = { ...user, name, initials: name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) };
      localStorage.setItem('puente_auth_user', JSON.stringify(updated));
    }
    localStorage.setItem('puente_profile', JSON.stringify({ company, role }));
    setSaved(true);
    toast.success('Profile updated');
    setTimeout(() => setSaved(false), 2000);
  };

  const handleToggleNotif = (key: string) => {
    const next = { ...notifications, [key]: !notifications[key as keyof typeof notifications] };
    setNotifications(next);
    localStorage.setItem('puente_notif_prefs', JSON.stringify(next));
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const notifPrefs = [
    { key: 'tasks', label: 'Task assignments', desc: 'When a task is assigned to you' },
    { key: 'status', label: 'Status changes', desc: 'When a task you own changes status' },
    { key: 'approvals', label: 'Approval requests', desc: 'When an approval needs your action' },
    { key: 'dueDate', label: 'Due date reminders', desc: '24 hours before a task is due' },
    { key: 'comments', label: 'Comments', desc: 'When someone comments on your tasks' },
  ];

  return (
    <div className="space-y-6 max-w-2xl animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage your account and preferences</p>
      </div>

      {/* Profile */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700/50 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700/50 flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-coral-50 dark:bg-coral-900/20 flex items-center justify-center">
            <User className="w-4 h-4 text-coral-500" />
          </div>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Profile</h2>
        </div>
        <div className="p-6 space-y-6">
          {/* Avatar + name */}
          <div className="flex items-center space-x-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-coral-500 to-coral-400 flex items-center justify-center shadow-lg shadow-coral-200/50 dark:shadow-none">
              <span className="text-white font-bold text-xl">{user?.initials ?? 'U'}</span>
            </div>
            <div>
              <p className="text-base font-semibold text-gray-900 dark:text-white">{user?.name ?? 'User'}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email ?? ''}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-coral-500/30 focus:border-coral-400 outline-none transition-all"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Email</label>
              <input
                type="email"
                value={email}
                readOnly
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 text-gray-500 dark:text-gray-400 text-sm cursor-not-allowed"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-coral-500/30 focus:border-coral-400 outline-none transition-all"
              >
                <option>Project Manager</option>
                <option>Designer</option>
                <option>Principal</option>
                <option>Architect</option>
                <option>Coordinator</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Company</label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Your studio name"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:ring-2 focus:ring-coral-500/30 focus:border-coral-400 outline-none transition-all"
              />
            </div>
          </div>

          <button
            onClick={handleSaveProfile}
            className="inline-flex items-center px-5 py-2.5 bg-coral-500 hover:bg-coral-600 text-white text-sm font-semibold rounded-xl transition-all shadow-sm shadow-coral-200 dark:shadow-none btn-press"
          >
            {saved ? <><Check className="w-4 h-4 mr-2" />Saved</> : <><Save className="w-4 h-4 mr-2" />Save Changes</>}
          </button>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700/50 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700/50 flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
            <Bell className="w-4 h-4 text-blue-500" />
          </div>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Notifications</h2>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
          {notifPrefs.map((pref) => (
            <div key={pref.key} className="flex items-center justify-between px-6 py-4">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{pref.label}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{pref.desc}</p>
              </div>
              <button
                onClick={() => handleToggleNotif(pref.key)}
                className={`relative w-10 h-[22px] rounded-full transition-colors ${
                  notifications[pref.key as keyof typeof notifications]
                    ? 'bg-coral-500'
                    : 'bg-gray-200 dark:bg-gray-600'
                }`}
              >
                <div className={`absolute top-[3px] left-[3px] w-4 h-4 bg-white rounded-full transition-transform shadow-sm ${
                  notifications[pref.key as keyof typeof notifications] ? 'translate-x-[18px]' : ''
                }`} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Display */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700/50 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700/50 flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center">
            <Monitor className="w-4 h-4 text-purple-500" />
          </div>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Appearance</h2>
        </div>
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">Dark mode</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Switch between light and dark themes</p>
            </div>
            <button
              onClick={toggle}
              className={`relative w-10 h-[22px] rounded-full transition-colors ${
                theme === 'dark' ? 'bg-coral-500' : 'bg-gray-200 dark:bg-gray-600'
              }`}
            >
              <div className={`absolute top-[3px] left-[3px] w-4 h-4 bg-white rounded-full transition-transform shadow-sm ${
                theme === 'dark' ? 'translate-x-[18px]' : ''
              }`} />
            </button>
          </div>
        </div>
      </div>

      {/* Account */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700/50 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700/50 flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
            <Shield className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          </div>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Account</h2>
        </div>
        <div className="p-6 space-y-4">
          <button
            onClick={handleSignOut}
            className="inline-flex items-center px-5 py-2.5 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </button>
          <div className="pt-4 border-t border-gray-100 dark:border-gray-700/50">
            <p className="text-xs text-gray-400 dark:text-gray-500">
              Signed in as <span className="font-medium text-gray-600 dark:text-gray-300">{user?.email}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
