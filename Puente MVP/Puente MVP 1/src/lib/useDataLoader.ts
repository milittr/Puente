import { useEffect, useState } from 'react';
import { supabase, checkConnection, isOffline } from './supabase';
import toast from 'react-hot-toast';

export function useDataLoader() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    const online = await checkConnection();
    if (!online) {
      console.info('Supabase unreachable — using local demo data.');
    }

    try {
      const { data: projects } = await supabase.from('projects').select('id').limit(1);
      if (!projects || projects.length === 0) {
        await seedSampleData();
      }
    } catch (err) {
      console.warn('Supabase not configured — running with demo data.', err);
    } finally {
      setReady(true);
      if (isOffline()) {
        setTimeout(() => {
          toast('Running in demo mode — data saved locally', { icon: '💾', duration: 4000 });
        }, 500);
      }
    }
  };

  const seedSampleData = async () => {
    const sampleProjects = [
      { name: 'Downtown Office Renovation', status: 'Active', phase: 'DD', client_name: 'TechCorp Inc.', budget: 2500000 },
      { name: 'Boutique Hotel Interior', status: 'Active', phase: 'CD', client_name: 'Hospitality Group', budget: 5000000 },
      { name: 'Retail Flagship Store', status: 'Active', phase: 'SD', client_name: 'Fashion Brand Co.', budget: 1800000 },
      { name: 'Corporate HQ Renovation', status: 'On Hold', phase: 'DD', client_name: 'FinServ Partners', budget: 8500000 },
      { name: 'Restaurant & Bar Concept', status: 'Active', phase: 'SD', client_name: 'Culinary Collective', budget: 950000 },
      { name: 'Medical Office Build-out', status: 'Active', phase: 'CD', client_name: 'HealthFirst Clinic', budget: 3200000 },
    ];

    const { data: insertedProjects } = await supabase.from('projects').insert(sampleProjects).select();

    if (insertedProjects && insertedProjects.length > 0) {
      const [p1, p2, p3, , p5, p6] = insertedProjects;

      await supabase.from('tasks').insert([
        { project_id: p1.id, title: 'Finalize floor plan layouts', description: 'Complete DD phase floor plans for client review', status: 'In Progress', phase: 'DD', assigned_to: 'Sarah Chen', due_date: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0] },
        { project_id: p1.id, title: 'Select lighting fixtures', description: 'Review and select pendant and task lighting options', status: 'To Do', phase: 'DD', assigned_to: 'Michael Torres', due_date: new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0] },
        { project_id: p1.id, title: 'Material sample board approval', description: 'Prepare material boards for client presentation', status: 'Waiting for Approval', phase: 'DD', assigned_to: 'Emily Park', due_date: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0] },
        { project_id: p1.id, title: 'Ceiling plan coordination', description: 'Align ceiling grid with HVAC layout', status: 'To Do', phase: 'DD', assigned_to: 'Sarah Chen', due_date: new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0] },
        { project_id: p2.id, title: 'Construction drawings review', description: 'Final review of CD set before submission', status: 'In Progress', phase: 'CD', assigned_to: 'James Liu', due_date: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0] },
        { project_id: p2.id, title: 'MEP coordination', description: 'Coordinate mechanical, electrical, and plumbing systems', status: 'Blocked', phase: 'CD', assigned_to: 'Rachel Adams', due_date: new Date(Date.now() - 1 * 86400000).toISOString().split('T')[0] },
        { project_id: p2.id, title: 'Lobby furniture spec', description: 'Finalize custom lobby seating and reception desk', status: 'Complete', phase: 'CD', assigned_to: 'Emily Park', due_date: new Date(Date.now() - 5 * 86400000).toISOString().split('T')[0] },
        { project_id: p3.id, title: 'Space planning concept', description: 'Initial layout options for client review', status: 'In Progress', phase: 'SD', assigned_to: 'Michael Torres', due_date: new Date(Date.now() + 4 * 86400000).toISOString().split('T')[0] },
        { project_id: p3.id, title: 'Brand integration research', description: 'Study brand guidelines for spatial expression', status: 'To Do', phase: 'SD', assigned_to: 'Sarah Chen', due_date: new Date(Date.now() + 6 * 86400000).toISOString().split('T')[0] },
        { project_id: p5.id, title: 'Kitchen layout review', description: 'Coordinate with chef on equipment placement', status: 'Waiting for Approval', phase: 'SD', assigned_to: 'James Liu', due_date: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0] },
        { project_id: p6.id, title: 'ADA compliance check', description: 'Verify all accessible routes and clearances', status: 'In Progress', phase: 'CD', assigned_to: 'Rachel Adams', due_date: new Date(Date.now() - 3 * 86400000).toISOString().split('T')[0] },
        { project_id: p6.id, title: 'Submit permit drawings', description: 'Package CD set for city review', status: 'To Do', phase: 'CD', assigned_to: 'James Liu', due_date: new Date(Date.now() + 1 * 86400000).toISOString().split('T')[0] },
      ]);

      await supabase.from('approvals').insert([
        { project_id: p1.id, title: 'Client approval - Space planning', description: 'Final space plan layout requires client sign-off', status: 'Pending', approver: 'John Smith (TechCorp)' },
        { project_id: p1.id, title: 'Material selections', description: 'Flooring and wall finish selections', status: 'Approved', approver: 'John Smith (TechCorp)', approved_at: new Date(Date.now() - 3 * 86400000).toISOString() },
        { project_id: p2.id, title: 'CD package review', description: 'Construction documents ready for submission', status: 'Pending', approver: 'Maria Garcia (Hospitality)' },
        { project_id: p3.id, title: 'Concept direction sign-off', description: 'Initial design direction requires approval', status: 'Pending', approver: 'Alex Kim (Fashion Brand)' },
        { project_id: p5.id, title: 'Kitchen equipment approval', description: 'Chef needs to approve final equipment list', status: 'Pending', approver: 'Chef Marco (Culinary)' },
        { project_id: p6.id, title: 'ADA compliance sign-off', description: 'Accessibility consultant review', status: 'Approved', approver: 'Dr. Rivera (HealthFirst)', approved_at: new Date(Date.now() - 7 * 86400000).toISOString() },
      ]);

      await supabase.from('activities').insert([
        { project_id: p1.id, activity_type: 'task_updated', description: 'marked "Finalize floor plan layouts" as In Progress', user_name: 'Sarah Chen', created_at: new Date(Date.now() - 2 * 3600000).toISOString() },
        { project_id: p1.id, activity_type: 'approval_completed', description: 'approved "Material selections"', user_name: 'John Smith', created_at: new Date(Date.now() - 5 * 3600000).toISOString() },
        { project_id: p1.id, activity_type: 'task_created', description: 'created "Material sample board approval"', user_name: 'Emily Park', created_at: new Date(Date.now() - 8 * 3600000).toISOString() },
        { project_id: p2.id, activity_type: 'task_updated', description: 'marked "MEP coordination" as Blocked', user_name: 'Rachel Adams', created_at: new Date(Date.now() - 1 * 3600000).toISOString() },
        { project_id: p2.id, activity_type: 'task_updated', description: 'completed "Lobby furniture spec"', user_name: 'Emily Park', created_at: new Date(Date.now() - 12 * 3600000).toISOString() },
        { project_id: p3.id, activity_type: 'task_created', description: 'created "Space planning concept"', user_name: 'Michael Torres', created_at: new Date(Date.now() - 3 * 3600000).toISOString() },
        { project_id: p5.id, activity_type: 'approval_requested', description: 'requested approval for "Kitchen equipment"', user_name: 'James Liu', created_at: new Date(Date.now() - 6 * 3600000).toISOString() },
        { project_id: p6.id, activity_type: 'task_updated', description: 'marked "ADA compliance check" as In Progress', user_name: 'Rachel Adams', created_at: new Date(Date.now() - 4 * 3600000).toISOString() },
      ]);
    }
  };

  return ready;
}
