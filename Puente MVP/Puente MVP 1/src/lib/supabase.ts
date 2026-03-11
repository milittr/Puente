import { createClient } from '@supabase/supabase-js';
import { createLocalClient } from './localStore';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const realClient =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

const localClient = createLocalClient();

let offline = !realClient;

export async function checkConnection(): Promise<boolean> {
  if (!realClient) {
    offline = true;
    return false;
  }
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const { error } = await realClient.from('projects').select('id').limit(1).abortSignal(controller.signal);
    clearTimeout(timeout);
    if (error) throw error;
    return true;
  } catch {
    offline = true;
    return false;
  }
}

export function isOffline() {
  return offline;
}

export const supabase: any = {
  from(table: string) {
    return offline ? localClient.from(table) : realClient!.from(table);
  },
};
