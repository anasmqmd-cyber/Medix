import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { SyncController, type SyncStatus } from './controller';

const SyncContext = createContext<SyncController | null>(null);

export function SyncProvider({ userId, children }: { userId: string; children: ReactNode }) {
  const [controller] = useState(() => new SyncController(userId));
  useEffect(() => {
    controller.start();
    return () => controller.stop();
  }, [controller]);
  return <SyncContext.Provider value={controller}>{children}</SyncContext.Provider>;
}

export function useSync(): { controller: SyncController; status: SyncStatus } {
  const controller = useContext(SyncContext);
  if (!controller) throw new Error('SyncProvider is missing');
  const status = useSyncExternalStore(controller.subscribe, controller.getSnapshot);
  return { controller, status };
}
