import { AlertCircle, CheckCircle, Clock } from 'lucide-react';
import type { Database } from '../lib/database.types';

type Project = Database['public']['Tables']['projects']['Row'];

interface ProjectCardProps {
  project: Project;
  overdueCount: number;
  pendingApprovals: number;
  onClick: () => void;
}

export function ProjectCard({ project, overdueCount, pendingApprovals, onClick }: ProjectCardProps) {
  const getPhaseColor = (phase: string) => {
    switch (phase) {
      case 'SD': return 'bg-blue-100 text-blue-800';
      case 'DD': return 'bg-amber-100 text-amber-800';
      case 'CD': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div
      onClick={onClick}
      className="bg-[#8B3A3A] rounded-2xl p-6 text-white cursor-pointer hover:bg-[#9B4545] transition-all duration-200 shadow-lg"
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-bold mb-1">{project.name}</h3>
          <p className="text-white/80 text-sm">{project.client_name}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getPhaseColor(project.phase)}`}>
          {project.phase}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-4 mt-6">
        <div className="flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 text-red-300" />
          <div>
            <p className="text-2xl font-bold">{overdueCount}</p>
            <p className="text-xs text-white/70">Overdue</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Clock className="w-5 h-5 text-yellow-300" />
          <div>
            <p className="text-2xl font-bold">{pendingApprovals}</p>
            <p className="text-xs text-white/70">Pending</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <CheckCircle className="w-5 h-5 text-green-300" />
          <div>
            <p className="text-2xl font-bold">{project.status}</p>
            <p className="text-xs text-white/70">Status</p>
          </div>
        </div>
      </div>
    </div>
  );
}
