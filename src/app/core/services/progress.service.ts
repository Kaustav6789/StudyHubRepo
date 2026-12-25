import { computed, inject, Injectable, signal } from '@angular/core';
import { STORAGE_KEYS } from '../constants/storage-keys';
import { Module, ProgressStat, Subject, Topic } from '../models';
import { ActivityService } from './activity.service';
import { SessionStore } from './session.store';
import { StorageService } from './storage.service';
import { StudyStateService } from './study-state.service';

export interface RecentEntry {
  topicId: number;
  viewedAt: string;
}

interface UserProgress {
  completed: number[];
  bookmarked: number[];
  notes: Record<number, string>;
  recent: RecentEntry[];
}

export interface TopicLocation {
  topic: Topic;
  module: Module;
  subject: Subject;
}

const EMPTY_PROGRESS: UserProgress = { completed: [], bookmarked: [], notes: {}, recent: [] };
const EMPTY_STAT: ProgressStat = { done: 0, total: 0, percent: 0 };
const MAX_RECENT = 10;

const stat = (done: number, total: number): ProgressStat => ({
  done,
  total,
  percent: total === 0 ? 0 : Math.round((done / total) * 100),
});

/** Per-user learning progress: completion, bookmarks, notes, and recently viewed topics. */
@Injectable({ providedIn: 'root' })
export class ProgressService {
  private readonly storage = inject(StorageService);
  private readonly session = inject(SessionStore);
  private readonly activity = inject(ActivityService);
  private readonly study = inject(StudyStateService);

  private readonly store = signal<Record<number, UserProgress>>(
    this.storage.get<Record<number, UserProgress>>(STORAGE_KEYS.progress) ?? {},
  );

  private readonly current = computed<UserProgress>(() => {
    const user = this.session.user();
    return user ? (this.store()[user.id] ?? EMPTY_PROGRESS) : EMPTY_PROGRESS;
  });

  /** IDs of topics the current user has completed. */
  readonly completed = computed(() => new Set(this.current().completed));
  readonly bookmarks = computed(() => new Set(this.current().bookmarked));
  readonly notes = computed(() => this.current().notes);
  readonly recent = computed(() => this.current().recent);

  /** Aggregate progress across all active topics, grouped by subject and module. */
  readonly stats = computed(() => {
    const done = this.completed();
    const bySubject = new Map<number, ProgressStat>();
    const byModule = new Map<number, ProgressStat>();
    let overallDone = 0;
    let overallTotal = 0;

    for (const subject of this.study.activeTree()) {
      let subjectDone = 0;
      let subjectTotal = 0;

      for (const module of subject.modules) {
        const moduleDone = module.topics.filter((t) => done.has(t.id)).length;
        byModule.set(module.id, stat(moduleDone, module.topics.length));
        subjectDone += moduleDone;
        subjectTotal += module.topics.length;
      }

      bySubject.set(subject.id, stat(subjectDone, subjectTotal));
      overallDone += subjectDone;
      overallTotal += subjectTotal;
    }

    return { overall: stat(overallDone, overallTotal), bySubject, byModule };
  });

  readonly continueTopic = computed<TopicLocation | null>(() => {
    const done = this.completed();
    const recent = this.recent();
    const first = recent[0];
    if (first && !done.has(first.topicId)) {
      const loc = this.locate(first.topicId);
      if (loc) {
        return loc;
      }
    }
    for (const subject of this.study.activeTree()) {
      for (const module of subject.modules) {
        for (const topic of module.topics) {
          if (!done.has(topic.id)) {
            return { topic, module, subject };
          }
        }
      }
    }
    return null;
  });

  readonly recentLocations = computed<TopicLocation[]>(() =>
    this.recent()
      .map((r) => this.locate(r.topicId))
      .filter((loc): loc is TopicLocation => loc !== null),
  );

  readonly bookmarkedLocations = computed<TopicLocation[]>(() =>
    [...this.bookmarks()]
      .map((id) => this.locate(id))
      .filter((loc): loc is TopicLocation => loc !== null),
  );

  markViewed(topicId: number): void {
    const topic = this.study.topics().find((t) => t.id === topicId);
    if (!topic) {
      return;
    }
    this.update((p) => ({
      ...p,
      recent: [{ topicId, viewedAt: new Date().toISOString() }, ...p.recent.filter((r) => r.topicId !== topicId)].slice(
        0,
        MAX_RECENT,
      ),
    }));
    this.activity.log('VIEW', 'Topic', `Viewed "${topic.title}"`);
  }

  isCompleted(topicId: number): boolean {
    return this.completed().has(topicId);
  }

  isBookmarked(topicId: number): boolean {
    return this.bookmarks().has(topicId);
  }

  noteFor(topicId: number): string {
    return this.notes()[topicId] ?? '';
  }

  subjectStat(subjectId: number): ProgressStat {
    return this.stats().bySubject.get(subjectId) ?? EMPTY_STAT;
  }

  moduleStat(moduleId: number): ProgressStat {
    return this.stats().byModule.get(moduleId) ?? EMPTY_STAT;
  }

  toggleComplete(topicId: number): boolean {
    const wasDone = this.isCompleted(topicId);
    const topic = this.study.topics().find((t) => t.id === topicId);
    this.update((p) => ({
      ...p,
      completed: wasDone ? p.completed.filter((id) => id !== topicId) : [...p.completed, topicId],
    }));
    if (topic) {
      this.activity.log(
        wasDone ? 'INCOMPLETE' : 'COMPLETE',
        'Topic',
        `${wasDone ? 'Unmarked' : 'Completed'} "${topic.title}"`,
      );
    }
    return !wasDone;
  }

  toggleBookmark(topicId: number): boolean {
    const wasBookmarked = this.isBookmarked(topicId);
    const topic = this.study.topics().find((t) => t.id === topicId);
    this.update((p) => ({
      ...p,
      bookmarked: wasBookmarked ? p.bookmarked.filter((id) => id !== topicId) : [...p.bookmarked, topicId],
    }));
    if (topic) {
      this.activity.log(
        'BOOKMARK',
        'Topic',
        `${wasBookmarked ? 'Removed bookmark on' : 'Bookmarked'} "${topic.title}"`,
      );
    }
    return !wasBookmarked;
  }

  saveNote(topicId: number, text: string): void {
    const trimmed = text.trim();
    const topic = this.study.topics().find((t) => t.id === topicId);
    this.update((p) => {
      const notes = { ...p.notes };
      if (trimmed) {
        notes[topicId] = trimmed;
      } else {
        delete notes[topicId];
      }
      return { ...p, notes };
    });
    if (topic) {
      this.activity.log('NOTE', 'Topic', `Saved note on "${topic.title}"`);
    }
  }

  resetProgress(): void {
    const user = this.session.user();
    if (!user) {
      return;
    }
    this.update(() => EMPTY_PROGRESS);
    this.activity.log('DELETE', 'Progress', `${user.username} reset their progress`);
  }

  private update(fn: (current: UserProgress) => UserProgress): void {
    const user = this.session.user();
    if (!user) {
      return;
    }
    const next = { ...this.store(), [user.id]: fn(this.current()) };
    this.store.set(next);
    this.storage.set(STORAGE_KEYS.progress, next);
  }

  private locate(topicId: number): TopicLocation | null {
    for (const subject of this.study.activeTree()) {
      for (const module of subject.modules) {
        const topic = module.topics.find((t) => t.id === topicId);
        if (topic) {
          return { topic, module, subject };
        }
      }
    }
    return null;
  }
}
