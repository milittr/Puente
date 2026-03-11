import { useState } from 'react';
import { Users, Mail, Phone, Plus, Pencil, Trash2, Save, X, Building2 } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';
import toast from 'react-hot-toast';

interface TeamMember {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  department: string;
}

const defaultMembers: TeamMember[] = [
  { id: '1', name: 'Sarah Chen', role: 'Design Director', email: 'sarah@studioforma.com', phone: '(555) 123-4567', department: 'Design' },
  { id: '2', name: 'Michael Torres', role: 'Project Manager', email: 'michael@studioforma.com', phone: '(555) 234-5678', department: 'Project Management' },
  { id: '3', name: 'Emily Park', role: 'Senior Designer', email: 'emily@studioforma.com', phone: '(555) 345-6789', department: 'Design' },
  { id: '4', name: 'James Rivera', role: 'Specifications Writer', email: 'james@studioforma.com', phone: '(555) 456-7890', department: 'Documentation' },
  { id: '5', name: 'Lisa Kim', role: 'FF&E Coordinator', email: 'lisa@studioforma.com', phone: '(555) 567-8901', department: 'Procurement' },
];

const STORAGE_KEY = 'puente-team';

function loadTeam(): TeamMember[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try { return JSON.parse(raw); } catch { /* fallthrough */ }
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultMembers));
  return defaultMembers;
}

function saveTeam(members: TeamMember[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(members));
}

export function TeamPage() {
  const { user } = useAuth();
  const [members, setMembers] = useState<TeamMember[]>(loadTeam);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', role: '', email: '', phone: '', department: '' });

  const departments = [...new Set(members.map((m) => m.department))].sort();

  const handleAdd = () => {
    if (!form.name.trim() || !form.role.trim()) { toast.error('Name and role are required'); return; }
    const newMember: TeamMember = {
      id: Date.now().toString(),
      name: form.name.trim(),
      role: form.role.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      department: form.department.trim() || 'General',
    };
    const updated = [...members, newMember];
    setMembers(updated);
    saveTeam(updated);
    setForm({ name: '', role: '', email: '', phone: '', department: '' });
    setShowForm(false);
    toast.success('Team member added');
  };

  const startEdit = (m: TeamMember) => {
    setEditingId(m.id);
    setForm({ name: m.name, role: m.role, email: m.email, phone: m.phone, department: m.department });
  };

  const handleSaveEdit = () => {
    if (!form.name.trim() || !form.role.trim()) { toast.error('Name and role are required'); return; }
    const updated = members.map((m) => m.id === editingId ? { ...m, name: form.name.trim(), role: form.role.trim(), email: form.email.trim(), phone: form.phone.trim(), department: form.department.trim() || 'General' } : m);
    setMembers(updated);
    saveTeam(updated);
    setEditingId(null);
    setForm({ name: '', role: '', email: '', phone: '', department: '' });
    toast.success('Member updated');
  };

  const handleDelete = (id: string, name: string) => {
    if (!window.confirm(`Remove ${name} from the team?`)) return;
    const updated = members.filter((m) => m.id !== id);
    setMembers(updated);
    saveTeam(updated);
    toast.success('Member removed');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl text-stone-900 tracking-tight">Team</h1>
          <p className="font-mono text-xs text-stone-500 uppercase tracking-wide mt-1">{members.length} members across {departments.length} departments</p>
        </div>
        <button onClick={() => { setShowForm(!showForm); setEditingId(null); setForm({ name: '', role: '', email: '', phone: '', department: '' }); }} className="bg-orange-800 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-orange-900 transition-colors flex items-center space-x-2">
          <Plus className="w-4 h-4" /><span>Add Member</span>
        </button>
      </div>

      {/* Add form */}
      {showForm && (
        <div className="bg-white rounded-lg border border-orange-200 px-4 py-3">
          <h3 className="font-serif text-lg text-stone-900 mb-3">New Team Member</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
            <input type="text" placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3 py-2 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none bg-white placeholder-stone-400" />
            <input type="text" placeholder="Role (e.g. Senior Designer)" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="px-3 py-2 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none bg-white placeholder-stone-400" />
            <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-3 py-2 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none bg-white placeholder-stone-400" />
            <input type="tel" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="px-3 py-2 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none bg-white placeholder-stone-400" />
            <input type="text" placeholder="Department" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="col-span-2 sm:col-span-1 px-3 py-2 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none bg-white placeholder-stone-400" />
          </div>
          <div className="flex space-x-3">
            <button onClick={handleAdd} className="bg-orange-800 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-orange-900 transition-colors">Add</button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 border border-stone-200 rounded-md text-sm font-medium text-stone-700 hover:bg-stone-50 transition-colors">Cancel</button>
          </div>
        </div>
      )}

      {/* Current user's org callout */}
      <div className="bg-orange-50 border border-orange-200 rounded-lg px-4 py-3 flex items-center space-x-3">
        <Building2 className="w-5 h-5 text-orange-800 flex-shrink-0" />
        <div>
          <p className="text-sm font-medium text-stone-900">Your Organization</p>
          <p className="text-xs text-stone-500">Signed in as {user?.name ?? 'User'} ({user?.email ?? ''})</p>
        </div>
      </div>

      {/* Team by department */}
      {departments.map((dept) => (
        <div key={dept}>
          <h2 className="font-mono text-xs text-stone-500 uppercase tracking-wide mb-3">{dept}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {members.filter((m) => m.department === dept).map((member) => (
              <div key={member.id} className="bg-white rounded-lg border border-stone-200 px-4 py-3 card-hover">
                {editingId === member.id ? (
                  <div className="space-y-2">
                    <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name" className="w-full px-2.5 py-1.5 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 outline-none bg-white" />
                    <input type="text" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="Role" className="w-full px-2.5 py-1.5 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 outline-none bg-white" />
                    <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" className="w-full px-2.5 py-1.5 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 outline-none bg-white" />
                    <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone" className="w-full px-2.5 py-1.5 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 outline-none bg-white" />
                    <input type="text" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder="Department" className="w-full px-2.5 py-1.5 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 outline-none bg-white" />
                    <div className="flex space-x-2 pt-1">
                      <button onClick={handleSaveEdit} className="px-3 py-1.5 bg-orange-800 text-white rounded-md text-xs font-medium hover:bg-orange-900 flex items-center space-x-1"><Save className="w-3 h-3" /><span>Save</span></button>
                      <button onClick={() => setEditingId(null)} className="px-3 py-1.5 border border-stone-200 rounded-md text-xs font-medium text-stone-700 hover:bg-stone-50 flex items-center space-x-1"><X className="w-3 h-3" /><span>Cancel</span></button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                          <span className="text-orange-800 font-medium text-sm">{member.name.split(' ').map((w) => w[0]).join('')}</span>
                        </div>
                        <div>
                          <h3 className="text-sm font-medium text-stone-900">{member.name}</h3>
                          <p className="text-xs text-orange-800">{member.role}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-1">
                        <button onClick={() => startEdit(member)} className="p-1.5 rounded-md text-stone-400 hover:text-orange-800 hover:bg-orange-50 transition-colors" title="Edit"><Pencil className="w-3.5 h-3.5" /></button>
                        <button onClick={() => handleDelete(member.id, member.name)} className="p-1.5 rounded-md text-stone-400 hover:text-red-700 hover:bg-red-50 transition-colors" title="Remove"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                    <div className="space-y-1">
                      {member.email && (
                        <div className="flex items-center space-x-2 text-xs text-stone-500">
                          <Mail className="w-3.5 h-3.5" /><span>{member.email}</span>
                        </div>
                      )}
                      {member.phone && (
                        <div className="flex items-center space-x-2 text-xs text-stone-500">
                          <Phone className="w-3.5 h-3.5" /><span>{member.phone}</span>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      {members.length === 0 && (
        <div className="text-center py-12">
          <Users className="w-12 h-12 text-stone-300 mx-auto mb-3" />
          <h3 className="font-serif text-lg text-stone-900">No team members yet</h3>
          <p className="text-sm text-stone-500 mt-1">Add your first team member to get started.</p>
        </div>
      )}
    </div>
  );
}
