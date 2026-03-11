import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { CheckCircle, XCircle, Clock, ClipboardCheck } from 'lucide-react';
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

  const getProjectName = (pid: string) => projects.find((p) => p.id === pid)?.name ?? 'Unknown';

  const pending = approvals.filter((a) => a.status === 'Pending');
  const completed = approvals.filter((a) => a.status !== 'Pending');

  const current = tab === 'pending' ? pending : completed;

  if (loading) {
    return (
      <div className="space-y-6">
        <div><div className="skeleton h-8 w-48 mb-2" /><div className="skeleton h-4 w-56" /></div>
        <div className="skeleton h-10 w-64" />
        {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-24" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Approvals</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{pending.length} pending across all projects</p>
      </div>

      <div className="flex items-center space-x-1 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setTab('pending')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
            tab === 'pending' ? 'border-coral-500 text-coral-600 dark:text-coral-400' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
          }`}
        >
          Needs Action
          <span className={`ml-2 px-1.5 py-0.5 rounded-full text-xs ${tab === 'pending' ? 'bg-coral-100 dark:bg-coral-900/30 text-coral-600 dark:text-coral-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'}`}>{pending.length}</span>
        </button>
        <button
          onClick={() => setTab('completed')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
            tab === 'completed' ? 'border-coral-500 text-coral-600 dark:text-coral-400' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
          }`}
        >
          Completed
          <span className={`ml-2 px-1.5 py-0.5 rounded-full text-xs ${tab === 'completed' ? 'bg-coral-100 dark:bg-coral-900/30 text-coral-600 dark:text-coral-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'}`}>{completed.length}</span>
        </button>
      </div>

      <div className="space-y-3">
        {current.map((a) => (
          <div
            key={a.id}
            className={`bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 border-l-4 p-4 card-hover shadow-sm ${
              a.status === 'Approved' ? 'border-l-green-500' : a.status === 'Rejected' ? 'border-l-red-500' : 'border-l-amber-500'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3 flex-1">
                {a.status === 'Approved' ? <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" /> :
                 a.status === 'Rejected' ? <XCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" /> :
                 <Clock className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />}
                <div className="min-w-0">
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white">{a.title}</h4>
                  {a.description && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{a.description}</p>}
                  <div className="flex items-center space-x-3 mt-2">
                    <Link to={`/projects/${a.project_id}`} className="text-xs text-coral-500 hover:text-coral-600">{getProjectName(a.project_id)}</Link>
                    <span className="text-gray-300 dark:text-gray-600">·</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Approver: {a.approver}</span>
                    {a.approved_at && (
                      <>
                        <span className="text-gray-300 dark:text-gray-600">·</span>
                        <span className="text-xs text-gray-400">{format(new Date(a.approved_at), 'MMM d, yyyy')}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              {a.status === 'Pending' && (
                <div className="flex space-x-2 ml-4 flex-shrink-0">
                  <button onClick={() => handleAction(a.id, 'Approved', a.project_id)} className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 transition-colors">Approve</button>
                  <button onClick={() => handleAction(a.id, 'Rejected', a.project_id)} className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-medium hover:bg-red-700 transition-colors">Reject</button>
                </div>
              )}
            </div>
          </div>
        ))}

        {current.length === 0 && (
          <div className="text-center py-16">
            <div className="w-14 h-14 rounded-full bg-gray-50 dark:bg-gray-700 flex items-center justify-center mx-auto mb-3">
              <ClipboardCheck className="w-7 h-7 text-gray-300 dark:text-gray-600" />
            </div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{tab === 'pending' ? 'All caught up!' : 'No completed approvals'}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{tab === 'pending' ? 'No approvals need your attention.' : 'Completed approvals will appear here.'}</p>
          </div>
        )}
      </div>
    </div>
  );
}
