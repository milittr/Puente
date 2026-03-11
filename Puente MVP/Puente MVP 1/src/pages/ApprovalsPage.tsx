import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { CheckCircle, XCircle, Clock, ClipboardCheck, Plus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';
import toast from 'react-hot-toast';
import type { Database } from '../lib/database.types';

type Approval = Database['public']['Tables']['approvals']['Row'];
type Project = Database['public']['Tables']['projects']['Row'];

export function ApprovalsPage() {
  const { user } = useAuth();
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'pending' | 'completed'>('pending');
  const [showForm, setShowForm] = useState(false);
  const [approvalForm, setApprovalForm] = useState({ title: '', description: '', project_id: '', approver: '' });
  const [formErrors, setFormErrors] = useState<{ title?: boolean; project_id?: boolean; approver?: boolean }>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [aRes, pRes] = await Promise.all([
        supabase.from('approvals').select('*').order('created_at', { ascending: false }),
        supabase.from('projects').select('*'),
      ]);
      if (aRes.data) setApprovals(aRes.data);
      if (pRes.data) setProjects(pRes.data);
    } catch {
      toast.error('Failed to load approvals');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id: string, status: string, projectId: string) => {
    const { error } = await supabase.from('approvals').update({ status, approved_at: new Date().toISOString() }).eq('id', id);
    if (error) { toast.error('Failed to update approval'); return; }
    await supabase.from('activities').insert({ project_id: projectId, activity_type: 'approval_completed', description: `${status.toLowerCase()} an approval`, user_name: user?.name ?? 'Unknown' });
    toast.success(`Approval ${status.toLowerCase()}`);
    loadData();
  };

  const handleCreateApproval = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { title?: boolean; project_id?: boolean; approver?: boolean } = {};
    if (!approvalForm.title.trim()) errors.title = true;
    if (!approvalForm.project_id) errors.project_id = true;
    if (!approvalForm.approver.trim()) errors.approver = true;
    if (Object.keys(errors).length > 0) { setFormErrors(errors); return; }
    setFormErrors({});
    const { error } = await supabase.from('approvals').insert({
      title: approvalForm.title.trim(),
      description: approvalForm.description.trim() || null,
      project_id: approvalForm.project_id,
      approver: approvalForm.approver.trim(),
      status: 'Pending',
    });
    if (error) { toast.error('Failed to create approval: ' + error.message); return; }
    await supabase.from('activities').insert({ project_id: approvalForm.project_id, activity_type: 'approval_requested', description: `requested approval "${approvalForm.title.trim()}"`, user_name: user?.name ?? 'Unknown' });
    setApprovalForm({ title: '', description: '', project_id: '', approver: '' });
    setShowForm(false);
    toast.success('Approval requested');
    loadData();
  };

  const getProjectName = (pid: string) => projects.find((p) => p.id === pid)?.name ?? 'Unknown';

  const pending = approvals.filter((a) => a.status === 'Pending');
  const completed = approvals.filter((a) => a.status !== 'Pending');

  const current = tab === 'pending' ? pending : completed;

  if (loading) {
    return (
      <div className="space-y-5">
        <div><div className="animate-pulse bg-stone-200 h-8 w-48 mb-2 rounded" /><div className="animate-pulse bg-stone-200 h-4 w-56 rounded" /></div>
        <div className="animate-pulse bg-stone-200 h-10 w-64 rounded" />
        {[...Array(4)].map((_, i) => <div key={i} className="animate-pulse bg-stone-100 border border-stone-200 h-24 rounded-lg" />)}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl text-stone-900 tracking-tight">Approvals</h1>
          <p className="font-mono text-xs text-stone-500 uppercase tracking-wide mt-1">{pending.length} pending across all projects</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-orange-800 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-orange-900 transition-colors flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Request Approval</span>
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg border border-stone-200 px-4 py-3">
          <h3 className="font-serif text-lg text-stone-900 mb-3">Request Approval</h3>
          <form onSubmit={handleCreateApproval}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <div className="sm:col-span-2">
                <input type="text" placeholder="Approval title" value={approvalForm.title} onChange={(e) => { setApprovalForm({ ...approvalForm, title: e.target.value }); setFormErrors((p) => ({ ...p, title: false })); }} className={`w-full px-3 py-2 border rounded-md text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none bg-white placeholder-stone-400 ${formErrors.title ? 'border-red-500' : 'border-stone-200'}`} />
                {formErrors.title && <p className="text-xs text-red-600 mt-1">Title is required</p>}
              </div>
              <div>
                <select value={approvalForm.project_id} onChange={(e) => { setApprovalForm({ ...approvalForm, project_id: e.target.value }); setFormErrors((p) => ({ ...p, project_id: false })); }} className={`w-full px-3 py-2 border rounded-md text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none bg-white text-stone-700 ${formErrors.project_id ? 'border-red-500' : 'border-stone-200'}`}>
                  <option value="">Select project...</option>
                  {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                {formErrors.project_id && <p className="text-xs text-red-600 mt-1">Project is required</p>}
              </div>
              <div>
                <input type="text" placeholder="Approver name" value={approvalForm.approver} onChange={(e) => { setApprovalForm({ ...approvalForm, approver: e.target.value }); setFormErrors((p) => ({ ...p, approver: false })); }} className={`w-full px-3 py-2 border rounded-md text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none bg-white placeholder-stone-400 ${formErrors.approver ? 'border-red-500' : 'border-stone-200'}`} />
                {formErrors.approver && <p className="text-xs text-red-600 mt-1">Approver is required</p>}
              </div>
              <textarea placeholder="Description (optional)" value={approvalForm.description} onChange={(e) => setApprovalForm({ ...approvalForm, description: e.target.value })} className="sm:col-span-2 px-3 py-2 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none bg-white placeholder-stone-400 resize-none" rows={2} />
            </div>
            <div className="flex space-x-3">
              <button type="submit" className="bg-orange-800 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-orange-900 transition-colors">Submit Request</button>
              <button type="button" onClick={() => { setShowForm(false); setFormErrors({}); }} className="px-4 py-2 border border-stone-200 rounded-md text-sm font-medium text-stone-700 hover:bg-stone-50 transition-colors">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="flex items-center space-x-1 border-b border-stone-200">
        <button
          onClick={() => setTab('pending')}
          className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
            tab === 'pending' ? 'border-orange-800 text-orange-800' : 'border-transparent text-stone-500 hover:text-stone-700'
          }`}
        >
          Needs Action
          <span className={`ml-2 px-1.5 py-0.5 rounded-full text-xs ${tab === 'pending' ? 'bg-orange-50 text-orange-800' : 'bg-stone-100 text-stone-500'}`}>{pending.length}</span>
        </button>
        <button
          onClick={() => setTab('completed')}
          className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
            tab === 'completed' ? 'border-orange-800 text-orange-800' : 'border-transparent text-stone-500 hover:text-stone-700'
          }`}
        >
          Completed
          <span className={`ml-2 px-1.5 py-0.5 rounded-full text-xs ${tab === 'completed' ? 'bg-orange-50 text-orange-800' : 'bg-stone-100 text-stone-500'}`}>{completed.length}</span>
        </button>
      </div>

      <div className="space-y-3">
        {current.map((a) => (
          <div
            key={a.id}
            className={`bg-white rounded-lg border border-stone-200 border-l-4 px-4 py-3 card-hover ${
              a.status === 'Approved' ? 'border-l-green-600' : a.status === 'Rejected' ? 'border-l-red-600' : 'border-l-amber-500'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3 flex-1">
                {a.status === 'Approved' ? <CheckCircle className="w-4 h-4 text-green-700 mt-0.5 flex-shrink-0" /> :
                 a.status === 'Rejected' ? <XCircle className="w-4 h-4 text-red-700 mt-0.5 flex-shrink-0" /> :
                 <Clock className="w-4 h-4 text-amber-700 mt-0.5 flex-shrink-0" />}
                <div className="min-w-0">
                  <h4 className="text-sm font-medium text-stone-900">{a.title}</h4>
                  {a.description && <p className="text-xs text-stone-500 mt-1">{a.description}</p>}
                  <div className="flex items-center space-x-3 mt-2">
                    <Link to={`/projects/${a.project_id}`} className="text-xs text-orange-800 hover:text-orange-900">{getProjectName(a.project_id)}</Link>
                    <span className="text-stone-300">·</span>
                    <span className="text-xs text-stone-500">Approver: {a.approver}</span>
                    {a.approved_at && (
                      <>
                        <span className="text-stone-300">·</span>
                        <span className="font-mono text-xs text-stone-400 uppercase">{format(new Date(a.approved_at), 'MMM d, yyyy')}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              {a.status === 'Pending' && (
                <div className="flex space-x-2 ml-4 flex-shrink-0">
                  <button onClick={() => handleAction(a.id, 'Approved', a.project_id)} className="px-3 py-1.5 bg-green-700 text-white rounded-md text-xs font-medium hover:bg-green-800 transition-colors">Approve</button>
                  <button onClick={() => handleAction(a.id, 'Rejected', a.project_id)} className="px-3 py-1.5 bg-red-700 text-white rounded-md text-xs font-medium hover:bg-red-800 transition-colors">Reject</button>
                </div>
              )}
            </div>
          </div>
        ))}

        {current.length === 0 && (
          <div className="text-center py-12">
            <div className="w-14 h-14 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-3">
              <ClipboardCheck className="w-7 h-7 text-stone-300" />
            </div>
            <h3 className="font-serif text-lg text-stone-900">{tab === 'pending' ? 'All caught up!' : 'No completed approvals'}</h3>
            <p className="text-sm text-stone-500 mt-1">{tab === 'pending' ? 'No approvals need your attention.' : 'Completed approvals will appear here.'}</p>
          </div>
        )}
      </div>
    </div>
  );
}
