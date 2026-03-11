export interface Database {
  public: {
    Tables: {
      projects: {
        Row: {
          id: string;
          name: string;
          status: string;
          phase: string;
          client_name: string;
          budget: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          status?: string;
          phase?: string;
          client_name: string;
          budget?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          status?: string;
          phase?: string;
          client_name?: string;
          budget?: number | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      tasks: {
        Row: {
          id: string;
          project_id: string;
          title: string;
          description: string;
          status: string;
          phase: string;
          assigned_to: string;
          due_date: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          title: string;
          description?: string;
          status?: string;
          phase?: string;
          assigned_to: string;
          due_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          title?: string;
          description?: string;
          status?: string;
          phase?: string;
          assigned_to?: string;
          due_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      approvals: {
        Row: {
          id: string;
          project_id: string;
          title: string;
          description: string;
          status: string;
          approver: string;
          approved_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          title: string;
          description?: string;
          status?: string;
          approver: string;
          approved_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          title?: string;
          description?: string;
          status?: string;
          approver?: string;
          approved_at?: string | null;
          created_at?: string;
        };
      };
      activities: {
        Row: {
          id: string;
          project_id: string;
          activity_type: string;
          description: string;
          user_name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          activity_type: string;
          description: string;
          user_name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          activity_type?: string;
          description?: string;
          user_name?: string;
          created_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}
