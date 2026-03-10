import { CheckCircle, XCircle, Clock } from 'lucide-react';
import type { Database } from '../lib/database.types';

type Approval = Database['public']['Tables']['approvals']['Row'];

interface ApprovalListProps {
  approvals: Approval[];
  onApprovalUpdate: (approvalId: string, status: string) => void;
}

export function ApprovalList({ approvals, onApprovalUpdate }: ApprovalListProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Approved': return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'Rejected': return <XCircle className="w-5 h-5 text-red-600" />;
      default: return <Clock className="w-5 h-5 text-amber-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved': return 'bg-green-50 border-green-200';
      case 'Rejected': return 'bg-red-50 border-red-200';
      default: return 'bg-amber-50 border-amber-200';
    }
  };

  return (
    <div className="space-y-4">
      {approvals.map(approval => (
        <div
          key={approval.id}
          className={`border-2 rounded-xl p-4 ${getStatusColor(approval.status)} transition-all`}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-3 flex-1">
              {getStatusIcon(approval.status)}
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900">{approval.title}</h4>
                {approval.description && (
                  <p className="text-sm text-gray-600 mt-1">{approval.description}</p>
                )}
                <div className="flex items-center space-x-4 mt-2">
                  <span className="text-xs font-medium text-gray-700">
                    Approver: {approval.approver}
                  </span>
                  {approval.approved_at && (
                    <span className="text-xs text-gray-600">
                      {new Date(approval.approved_at).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            </div>
            {approval.status === 'Pending' && (
              <div className="flex space-x-2 ml-4">
                <button
                  onClick={() => onApprovalUpdate(approval.id, 'Approved')}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                >
                  Approve
                </button>
                <button
                  onClick={() => onApprovalUpdate(approval.id, 'Rejected')}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        </div>
      ))}
      {approvals.length === 0 && (
        <p className="text-center text-gray-500 py-8">No approvals yet</p>
      )}
    </div>
  );
}
