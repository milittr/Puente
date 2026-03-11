import { useEffect, useState } from 'react';
import { supabase } from './supabase';

export function useNotificationCount() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await supabase
          .from('approvals')
          .select('id')
          .eq('status', 'Pending');
        setCount(data?.length ?? 0);
      } catch {
        // silently fail — badge is non-critical
      }
    };
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  return count;
}
