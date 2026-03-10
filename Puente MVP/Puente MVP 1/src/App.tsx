import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { ProjectDetail } from './components/ProjectDetail';
import { supabase } from './lib/supabase';

function App() {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [hasData, setHasData] = useState(false);

  useEffect(() => {
    checkAndSeedData();
  }, []);

  const checkAndSeedData = async () => {
    const { data: projects } = await supabase.from('projects').select('id').limit(1);

    if (!projects || projects.length === 0) {
      await seedSampleData();
    }
    setHasData(true);
  };

  const seedSampleData = async () => {
    const sampleProjects = [
      {
        name: 'Downtown Office Renovation',
        status: 'Active',
        phase: 'DD',
        client_name: 'TechCorp Inc.',
        budget: 2500000,
      },
      {
        name: 'Boutique Hotel Interior',
        status: 'Active',
        phase: 'CD',
        client_name: 'Hospitality Group',
        budget: 5000000,
      },
      {
        name: 'Retail Flagship Store',
        status: 'Active',
        phase: 'SD',
        client_name: 'Fashion Brand Co.',
        budget: 1800000,
      },
    ];

    const { data: insertedProjects } = await supabase
      .from('projects')
      .insert(sampleProjects)
      .select();

    if (insertedProjects && insertedProjects.length > 0) {
      const project1 = insertedProjects[0];
      const project2 = insertedProjects[1];

      await supabase.from('tasks').insert([
        {
          project_id: project1.id,
          title: 'Finalize floor plan layouts',
          description: 'Complete DD phase floor plans for client review',
          status: 'In Progress',
          phase: 'DD',
          assigned_to: 'Sarah Chen',
          due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        },
        {
          project_id: project1.id,
          title: 'Select lighting fixtures',
          description: 'Review and select pendant and task lighting options',
          status: 'To Do',
          phase: 'DD',
          assigned_to: 'Michael Torres',
          due_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        },
        {
          project_id: project1.id,
          title: 'Material sample board approval',
          description: 'Prepare material boards for client presentation',
          status: 'Waiting for Approval',
          phase: 'DD',
          assigned_to: 'Emily Park',
          due_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        },
        {
          project_id: project2.id,
          title: 'Construction drawings review',
          description: 'Final review of CD set before submission',
          status: 'In Progress',
          phase: 'CD',
          assigned_to: 'James Liu',
          due_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        },
        {
          project_id: project2.id,
          title: 'MEP coordination',
          description: 'Coordinate mechanical, electrical, and plumbing systems',
          status: 'Blocked',
          phase: 'CD',
          assigned_to: 'Rachel Adams',
          due_date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        },
      ]);

      await supabase.from('approvals').insert([
        {
          project_id: project1.id,
          title: 'Client approval - Space planning',
          description: 'Final space plan layout requires client sign-off',
          status: 'Pending',
          approver: 'John Smith (TechCorp)',
        },
        {
          project_id: project1.id,
          title: 'Material selections',
          description: 'Flooring and wall finish selections',
          status: 'Approved',
          approver: 'John Smith (TechCorp)',
          approved_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          project_id: project2.id,
          title: 'CD package review',
          description: 'Construction documents ready for submission',
          status: 'Pending',
          approver: 'Maria Garcia (Hospitality)',
        },
      ]);

      await supabase.from('activities').insert([
        {
          project_id: project1.id,
          activity_type: 'task_updated',
          description: 'marked task "Finalize floor plan layouts" as In Progress',
          user_name: 'Sarah Chen',
          created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        },
        {
          project_id: project1.id,
          activity_type: 'approval_completed',
          description: 'approved "Material selections"',
          user_name: 'John Smith',
          created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        },
        {
          project_id: project1.id,
          activity_type: 'task_created',
          description: 'created a new task "Material sample board approval"',
          user_name: 'Emily Park',
          created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
        },
        {
          project_id: project2.id,
          activity_type: 'task_updated',
          description: 'marked task "MEP coordination" as Blocked',
          user_name: 'Rachel Adams',
          created_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        },
      ]);
    }
  };

  if (!hasData) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      {selectedProjectId ? (
        <ProjectDetail
          projectId={selectedProjectId}
          onBack={() => setSelectedProjectId(null)}
        />
      ) : (
        <Dashboard onProjectSelect={setSelectedProjectId} />
      )}
    </div>
  );
}

export default App;
