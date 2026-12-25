import { computed, inject, Injectable, signal } from '@angular/core';
import { STORAGE_KEYS } from '../constants/storage-keys';
import { AuditAction, AuditLog } from '../models';
import { SessionStore } from './session.store';
import { StorageService } from './storage.service';

const MAX_LOGS = 500;

/** Audit log + activity tracking. */
@Injectable({ providedIn: 'root' })
export class ActivityService {
  private readonly storage = inject(StorageService);
  private readonly session = inject(SessionStore);

  private readonly entries = signal<AuditLog[]>(this.storage.get<AuditLog[]>(STORAGE_KEYS.audit) ?? []);
  readonly logs = this.entries.asReadonly();

  readonly actionCounts = computed(() => {
    const counts = new Map<AuditAction, number>();
    for (const log of this.entries()) {
      counts.set(log.action, (counts.get(log.action) ?? 0) + 1);
    }
    return counts;
  });

  log(action: AuditAction, entity: string, details: string): void {
    const user = this.session.user();
    const entry: AuditLog = {
      id: this.nextId(),
      timestamp: new Date().toISOString(),
      userId: user?.id ?? null,
      username: user?.username ?? 'anonymous',
      action,
      entity,
      details,
    };
    const next = [entry, ...this.entries()].slice(0, MAX_LOGS);
    this.entries.set(next);
    this.storage.set(STORAGE_KEYS.audit, next);
  }

  recent(limit: number): AuditLog[] {
    return this.logs().slice(0, limit);
  }

  clear(): void {
    this.entries.set([]);
    this.storage.remove(STORAGE_KEYS.audit);
  }

  private nextId(): number {
    return this.entries().reduce((max, e) => Math.max(max, e.id), 0) + 1;
  }
}
