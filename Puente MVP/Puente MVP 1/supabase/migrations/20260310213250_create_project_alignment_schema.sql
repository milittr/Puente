/*
  # Project Alignment Dashboard Schema

  1. New Tables
    - `projects`
      - `id` (uuid, primary key)
      - `name` (text)
      - `status` (text) - Active, On Hold, Completed
      - `phase` (text) - SD, DD, CD
      - `client_name` (text)
      - `budget` (numeric, optional)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `tasks`
      - `id` (uuid, primary key)
      - `project_id` (uuid, foreign key)
      - `title` (text)
      - `description` (text, optional)
      - `status` (text) - To Do, In Progress, Waiting for Approval, Blocked, Complete
      - `phase` (text) - SD, DD, CD
      - `assigned_to` (text)
      - `due_date` (date, optional)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `approvals`
      - `id` (uuid, primary key)
      - `project_id` (uuid, foreign key)
      - `title` (text)
      - `description` (text, optional)
      - `status` (text) - Pending, Approved, Rejected
      - `approver` (text)
      - `approved_at` (timestamptz, optional)
      - `created_at` (timestamptz)
    
    - `activities`
      - `id` (uuid, primary key)
      - `project_id` (uuid, foreign key)
      - `activity_type` (text) - task_created, task_updated, approval_requested, approval_completed, comment_added
      - `description` (text)
      - `user_name` (text)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for public access (for MVP demonstration)
*/

CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  status text NOT NULL DEFAULT 'Active',
  phase text NOT NULL DEFAULT 'SD',
  client_name text NOT NULL,
  budget numeric,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text DEFAULT '',
  status text NOT NULL DEFAULT 'To Do',
  phase text NOT NULL DEFAULT 'SD',
  assigned_to text NOT NULL,
  due_date date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS approvals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text DEFAULT '',
  status text NOT NULL DEFAULT 'Pending',
  approver text NOT NULL,
  approved_at timestamptz,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  activity_type text NOT NULL,
  description text NOT NULL,
  user_name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to projects"
  ON projects FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to projects"
  ON projects FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update to projects"
  ON projects FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public read access to tasks"
  ON tasks FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to tasks"
  ON tasks FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update to tasks"
  ON tasks FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete to tasks"
  ON tasks FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow public read access to approvals"
  ON approvals FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to approvals"
  ON approvals FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update to approvals"
  ON approvals FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public read access to activities"
  ON activities FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to activities"
  ON activities FOR INSERT
  TO public
  WITH CHECK (true);