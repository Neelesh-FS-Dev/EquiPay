import { useEffect, useState } from 'react';
import { initializeDatabase } from '../database/schema';
import { seedDatabase } from '../database/seed';
import { useUserStore } from '../store/useUserStore';
import { useGroupStore } from '../store/useGroupStore';

export const useDatabase = () => {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loadUsers = useUserStore(s => s.loadUsers);
  const loadGroups = useGroupStore(s => s.loadGroups);

  useEffect(() => {
    const init = async () => {
      try {
        await initializeDatabase();
        await seedDatabase();
        await Promise.all([loadUsers(), loadGroups()]);
        setReady(true);
      } catch (err: any) {
        console.error('Database init failed:', err);
        setError(err.message ?? 'Unknown error');
      }
    };
    init();
  }, [loadUsers, loadGroups]);

  return { ready, error };
};
