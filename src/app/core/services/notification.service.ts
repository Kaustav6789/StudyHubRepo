import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { STORAGE_KEYS } from '../constants/storage-keys';
import { AuditLog } from '../models';
import { ActivityService } from './activity.service';
import { SessionStore } from './session.store';
import { StorageService } from './storage.service';

export interface NotificationItem {
  id: number;
  icon: string;
  message: string;
  timestamp: string;
}

const MAX_ITEMS = 12;

/** Derives header notifications from the activity log. */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly activity = inject(ActivityService);
  private readonly session = inject(SessionStore);
  private readonly storage = inject(StorageService);

  private readonly seenIds = signal<number[]>(this.storage.get<number[]>(STORAGE_KEYS.notificationsSeen) ?? []);

  readonly items = computed<NotificationItem[]>(() => {
    const user = this.session.user();
    if (!user) {
      return [];
    }
    const admin = user.role === 'Admin';
    return this.activity
      .logs()
      .filter((log) => (admin ? true : log.userId === user.id || log.action === 'CREATE'))
      .slice(0, MAX_ITEMS)
      .map((log) => this.toItem(log));
  });

  readonly unreadCount = computed(() => {
    const seen = new Set(this.seenIds());
    return this.items().filter((item) => !seen.has(item.id)).length;
  });

  constructor() {
    effect(() => {
      this.storage.set(STORAGE_KEYS.notificationsSeen, this.seenIds());
    });
  }

  markAllRead(): void {
    const next = new Set(this.seenIds());
    for (const item of this.items()) {
      next.add(item.id);
    }
    this.seenIds.set([...next].slice(-200));
  }

  private toItem(log: AuditLog): NotificationItem {
    const icon =
      log.action === 'CREATE'
        ? 'add_circle'
        : log.action === 'COMPLETE'
          ? 'task_alt'
          : log.action === 'DELETE'
            ? 'delete'
            : 'notifications';
    return {
      id: log.id,
      icon,
      message: log.details,
      timestamp: log.timestamp,
    };
  }
}
