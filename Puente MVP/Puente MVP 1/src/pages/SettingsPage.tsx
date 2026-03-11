import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Bell, LogOut, Shield, Save, Check, Lock, AlertTriangle } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';
import toast from 'react-hot-toast';

export function SettingsPage() {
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
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const [notifications, setNotifications] = useState(() => {
    try { return JSON.parse(localStorage.getItem('puente_notif_prefs') ?? 'null') ?? { tasks: true, status: true, approvals: true, dueDate: true, comments: true }; }
    catch { return { tasks: true, status: true, approvals: true, dueDate: true, comments: true }; }
  });

  const handleSaveProfile = () => {
    if (user) {
      const updated = { ...user, name, initials: name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) };
      localStorage.setItem('puente_auth_user', JSON.stringify(updated));
    }
    localStorage.setItem('puente_profile', JSON.stringify({ company, role }));
    setSaved(true);
    toast.success('Profile updated. Refresh to see sidebar changes');
    setTimeout(() => setSaved(false), 2000);
  };

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      toast.error('Please fill in all password fields');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    toast.success('Password updated');
  };

  const handleDeleteAccount = () => {
    if (!window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) return;
    toast.success('Account deletion requested');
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
    <div className="space-y-5 max-w-3xl mx-auto">
      <div>
        <h1 className="font-serif text-3xl text-stone-900 tracking-tight">Settings</h1>
        <p className="font-mono text-xs text-stone-500 uppercase tracking-wide mt-1">Manage your account and preferences</p>
      </div>

      {/* Profile */}
      <div className="bg-white rounded-lg border border-stone-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-stone-100 flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center">
            <User className="w-4 h-4 text-orange-800" />
          </div>
          <h2 className="font-serif text-lg text-stone-900">Profile</h2>
        </div>
        <div className="px-4 py-4 space-y-5">
          {/* Avatar + name */}
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 rounded-lg bg-orange-800 flex items-center justify-center">
              <span className="text-white font-medium text-lg">{user?.initials ?? 'U'}</span>
            </div>
            <div>
              <p className="text-sm font-medium text-stone-900">{user?.name ?? 'User'}</p>
              <p className="text-xs text-stone-500">{user?.email ?? ''}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block font-mono text-xs text-stone-500 uppercase tracking-wide">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-stone-200 bg-white text-stone-900 text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="block font-mono text-xs text-stone-500 uppercase tracking-wide">Email</label>
              <input
                type="email"
                value={email}
                readOnly
                className="w-full px-3 py-2 rounded-md border border-stone-200 bg-stone-50 text-stone-500 text-sm cursor-not-allowed"
              />
            </div>
            <div className="space-y-1">
              <label className="block font-mono text-xs text-stone-500 uppercase tracking-wide">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-stone-200 bg-white text-stone-900 text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none"
              >
                <option>Project Manager</option>
                <option>Designer</option>
                <option>Principal</option>
                <option>Architect</option>
                <option>Coordinator</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block font-mono text-xs text-stone-500 uppercase tracking-wide">Company</label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Your studio name"
                className="w-full px-3 py-2 rounded-md border border-stone-200 bg-white text-stone-900 placeholder-stone-400 text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none"
              />
            </div>
          </div>

          <button
            onClick={handleSaveProfile}
            className="inline-flex items-center px-4 py-2 bg-orange-800 hover:bg-orange-900 text-white text-sm font-medium rounded-md transition-colors"
          >
            {saved ? <><Check className="w-4 h-4 mr-2" />Saved</> : <><Save className="w-4 h-4 mr-2" />Save Changes</>}
          </button>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white rounded-lg border border-stone-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-stone-100 flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
            <Bell className="w-4 h-4 text-amber-700" />
          </div>
          <h2 className="font-serif text-lg text-stone-900">Notifications</h2>
        </div>
        <div className="divide-y divide-stone-100">
          {notifPrefs.map((pref) => (
            <div key={pref.key} className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="text-sm font-medium text-stone-900">{pref.label}</p>
                <p className="text-xs text-stone-500 mt-0.5">{pref.desc}</p>
              </div>
              <button
                onClick={() => handleToggleNotif(pref.key)}
                className={`relative w-10 h-[22px] rounded-full transition-colors ${
                  notifications[pref.key as keyof typeof notifications]
                    ? 'bg-orange-800'
                    : 'bg-stone-200'
                }`}
              >
                <div className={`absolute top-[3px] left-[3px] w-4 h-4 bg-white rounded-full transition-transform ${
                  notifications[pref.key as keyof typeof notifications] ? 'translate-x-[18px]' : ''
                }`} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Password */}
      <div className="bg-white rounded-lg border border-stone-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-stone-100 flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center">
            <Lock className="w-4 h-4 text-stone-500" />
          </div>
          <h2 className="font-serif text-lg text-stone-900">Password</h2>
        </div>
        <div className="px-4 py-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="block font-mono text-xs text-stone-500 uppercase tracking-wide">Current Password</label>
              <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="••••••••" className="w-full px-3 py-2 rounded-md border border-stone-200 bg-white text-stone-900 placeholder-stone-400 text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none" />
            </div>
            <div className="space-y-1">
              <label className="block font-mono text-xs text-stone-500 uppercase tracking-wide">New Password</label>
              <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="••••••••" className="w-full px-3 py-2 rounded-md border border-stone-200 bg-white text-stone-900 placeholder-stone-400 text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none" />
            </div>
            <div className="space-y-1">
              <label className="block font-mono text-xs text-stone-500 uppercase tracking-wide">Confirm New</label>
              <input type="password" value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} placeholder="••••••••" className="w-full px-3 py-2 rounded-md border border-stone-200 bg-white text-stone-900 placeholder-stone-400 text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none" />
            </div>
          </div>
          <button onClick={handleChangePassword} className="inline-flex items-center px-4 py-2 bg-orange-800 hover:bg-orange-900 text-white text-sm font-medium rounded-md transition-colors">
            <Lock className="w-4 h-4 mr-2" />Update Password
          </button>
        </div>
      </div>

      {/* Account */}
      <div className="bg-white rounded-lg border border-stone-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-stone-100 flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center">
            <Shield className="w-4 h-4 text-stone-500" />
          </div>
          <h2 className="font-serif text-lg text-stone-900">Account</h2>
        </div>
        <div className="px-4 py-4 space-y-4">
          <button
            onClick={handleSignOut}
            className="inline-flex items-center px-4 py-2 border border-stone-200 text-stone-700 text-sm font-medium rounded-md hover:bg-stone-50 transition-colors"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </button>
          <div className="pt-3 border-t border-stone-100">
            <p className="text-xs text-stone-400">
              Signed in as <span className="font-medium text-stone-600">{user?.email}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-white rounded-lg border border-red-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-red-100 flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center">
            <AlertTriangle className="w-4 h-4 text-red-600" />
          </div>
          <h2 className="font-serif text-lg text-red-700">Danger Zone</h2>
        </div>
        <div className="px-4 py-4">
          <p className="text-sm text-stone-600 mb-3">Once you delete your account, there is no going back. All your projects, tasks, and data will be permanently removed.</p>
          <button
            onClick={handleDeleteAccount}
            className="inline-flex items-center px-4 py-2 border border-red-200 text-red-700 text-sm font-medium rounded-md hover:bg-red-50 transition-colors"
          >
            <AlertTriangle className="w-4 h-4 mr-2" />
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
}
