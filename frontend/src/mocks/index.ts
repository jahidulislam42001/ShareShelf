import { apiClient } from '@/shared/api/apiClient';
import { enablePersistence, loadPersisted } from './db';
import './handlers/auth';
import './handlers/community';
import './handlers/items';
import { runReminders } from './handlers/borrowing';
import './handlers/payments';
import './handlers/staff';
import { createMockAdapter } from './server';

export { db, resetDatabase } from './db';
export { runReminders } from './handlers/borrowing';

/** Routes every API call to the simulated backend. */
export function installMocks({ latency, persistent }: { latency?: number; persistent?: boolean } = {}): void {
  if (persistent) { loadPersisted(); enablePersistence(); }
  runReminders();
  apiClient.defaults.adapter = createMockAdapter(latency);
}
