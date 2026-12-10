import { MedixDB, getDb } from './db';
import { syncOnce } from './engine';
import { supabaseRemote } from './remote';
import type { Remote } from './types';

export type SyncState = 'idle' | 'syncing' | 'offline' | 'error' | 'auth';
export type SyncStatus = {
  state: SyncState;
  pending: number;
  failed: number;
  conflicts: number;
  lastSyncAt: string | null;
  lastError: string | null;
  rev: number;
};

// Runs sync on start, when the device comes back online, when the app is reopened, after local edits, and every minute.
export class SyncController {
  readonly db: MedixDB;
  readonly userId: string;
  status: SyncStatus = { state: 'idle', pending: 0, failed: 0, conflicts: 0, lastSyncAt: null, lastError: null, rev: 0 };
  private readonly remote: Remote;
  private listeners = new Set<() => void>();
  private running = false;
  private again = false;
  private debounce: number | undefined;
  private interval: number | undefined;

  constructor(userId: string, remote: Remote = supabaseRemote(), db?: MedixDB) {
    this.userId = userId;
    this.db = db ?? getDb(userId);
    this.remote = remote;
  }

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };
  getSnapshot = (): SyncStatus => this.status;

  private setStatus(patch: Partial<SyncStatus>): void {
    this.status = { ...this.status, ...patch, rev: this.status.rev + 1 };
    this.listeners.forEach((l) => l());
  }

  private onOnline = (): void => this.request(0);
  private onOffline = (): void => this.setStatus({ state: 'offline' });
  private onVisible = (): void => {
    if (document.visibilityState === 'visible') this.request(0);
  };

  start(): void {
    window.addEventListener('online', this.onOnline);
    window.addEventListener('offline', this.onOffline);
    document.addEventListener('visibilitychange', this.onVisible);
    this.interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') this.request(0);
    }, 60_000);
    void this.refreshCounts();
    this.request(0);
  }

  stop(): void {
    window.removeEventListener('online', this.onOnline);
    window.removeEventListener('offline', this.onOffline);
    document.removeEventListener('visibilitychange', this.onVisible);
    window.clearInterval(this.interval);
    window.clearTimeout(this.debounce);
  }

  request(delayMs = 0): void {
    window.clearTimeout(this.debounce);
    this.debounce = window.setTimeout(() => void this.run(), delayMs);
  }

  // Call after any local write so counts update at once and an upload follows shortly.
  notifyLocalChange(): void {
    void this.refreshCounts();
    this.request(1500);
  }

  async refreshCounts(): Promise<void> {
    const [pending, failed, conflicts] = await Promise.all([
      this.db.outbox.count(),
      this.db.outbox.filter((e) => e.attempts > 0).count(),
      this.db.conflicts.filter((r) => !r.deleted_at && !r.resolved_at).count(),
    ]);
    this.setStatus({ pending, failed, conflicts });
  }

  async run(): Promise<void> {
    if (this.running) {
      this.again = true;
      return;
    }
    if (!navigator.onLine) {
      this.setStatus({ state: 'offline' });
      await this.refreshCounts();
      return;
    }
    this.running = true;
    this.setStatus({ state: 'syncing' });
    try {
      const s = await syncOnce(this.db, this.remote);
      const stopped = s.push.stopped ?? s.pull?.stopped ?? null;
      if (stopped === 'network') this.setStatus({ state: 'offline' });
      else if (stopped === 'auth') this.setStatus({ state: 'auth', lastError: 'Session expired' });
      else if (stopped === 'error') this.setStatus({ state: 'error', lastError: s.pull?.error ?? 'Sync error' });
      else this.setStatus({ state: 'idle', lastSyncAt: new Date().toISOString(), lastError: null });
    } catch (e) {
      this.setStatus({ state: 'error', lastError: e instanceof Error ? e.message : 'Sync error' });
    } finally {
      this.running = false;
      await this.refreshCounts();
      if (this.again) {
        this.again = false;
        this.request(0);
      }
    }
  }
}
