import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { forkJoin, Observable, tap } from 'rxjs';
import {
  Module,
  ModuleChanges,
  ModuleDraft,
  ModuleNode,
  Subject,
  SubjectChanges,
  SubjectDraft,
  SubjectNode,
  Topic,
  TopicChanges,
  TopicDraft,
} from '../models';
import { StudyRepository } from '../repositories/study.repository';
import { ActivityService } from './activity.service';

export interface TopicLocation {
  subject: SubjectNode;
  module: ModuleNode;
  topic: Topic;
}

export interface SearchResult {
  type: 'Subject' | 'Module' | 'Topic';
  label: string;
  context: string;
  icon: string;
  subjectId: number;
  moduleId?: number;
  topicId?: number;
}

const byOrder = <T extends { displayOrder: number }>(a: T, b: T): number => a.displayOrder - b.displayOrder;

/**
 * Single source of truth for study content, shared by the Admin and Student areas.
 *
 * Any change made by an admin updates these signals and is reflected immediately
 * in the student catalog without a page reload.
 */
@Injectable({ providedIn: 'root' })
export class StudyStateService {
  private readonly repo = inject(StudyRepository);
  private readonly activity = inject(ActivityService);

  readonly subjects = signal<Subject[]>([]);
  readonly modules = signal<Module[]>([]);
  readonly topics = signal<Topic[]>([]);
  readonly loading = signal(false);
  readonly loaded = signal(false);

  readonly selectedSubjectId = signal<number | null>(null);
  readonly selectedModuleId = signal<number | null>(null);
  readonly selectedTopicId = signal<number | null>(null);

  /** Full hierarchy including inactive items (used by admin screens). */
  readonly tree = computed<SubjectNode[]>(() => buildTree(this.subjects(), this.modules(), this.topics(), false));

  /** Active-only hierarchy (used by student and public screens). */
  readonly activeTree = computed<SubjectNode[]>(() => buildTree(this.subjects(), this.modules(), this.topics(), true));

  readonly selectedSubject = computed<SubjectNode | null>(
    () => this.activeTree().find((s) => s.id === this.selectedSubjectId()) ?? null,
  );

  readonly selectedModule = computed<ModuleNode | null>(
    () => this.selectedSubject()?.modules.find((m) => m.id === this.selectedModuleId()) ?? null,
  );

  readonly selectedTopic = computed<Topic | null>(
    () => this.selectedModule()?.topics.find((t) => t.id === this.selectedTopicId()) ?? null,
  );

  readonly totalTopics = computed(() => {
    let count = 0;
    for (const subject of this.activeTree()) {
      for (const module of subject.modules) {
        count += module.topics.length;
      }
    }
    return count;
  });

  readonly counts = computed(() => {
    const active = this.activeTree();
    return {
      subjects: active.length,
      modules: active.reduce((sum, s) => sum + s.modules.length, 0),
      topics: this.totalTopics(),
    };
  });

  constructor() {
    effect(() => {
      if (this.loaded()) {
        this.normaliseSelection();
      }
    });
  }

  // ---- Loading -------------------------------------------------------------

  load(): void {
    if (this.loading()) {
      return;
    }
    this.loading.set(true);
    this.fetchAll().subscribe({
      complete: () => this.loading.set(false),
      error: () => this.loading.set(false),
    });
  }

  // ---- Selection -----------------------------------------------------------

  selectSubject(id: number | null): void {
    const subject = this.activeTree().find((s) => s.id === id) ?? null;
    this.selectedSubjectId.set(subject?.id ?? null);
    const firstModule = subject?.modules[0] ?? null;
    this.selectedModuleId.set(firstModule?.id ?? null);
    this.selectedTopicId.set(firstModule?.topics[0]?.id ?? null);
  }

  selectModule(id: number): void {
    const subject = this.activeTree().find((s) => s.modules.some((m) => m.id === id));
    const module = subject?.modules.find((m) => m.id === id);
    if (!subject || !module) {
      return;
    }
    this.selectedSubjectId.set(subject.id);
    this.selectedModuleId.set(module.id);
    this.selectedTopicId.set(module.topics[0]?.id ?? null);
  }

  selectTopic(id: number): void {
    const loc = this.findTopic(id);
    if (!loc) {
      return;
    }
    this.selectedSubjectId.set(loc.subject.id);
    this.selectedModuleId.set(loc.module.id);
    this.selectedTopicId.set(loc.topic.id);
  }

  // ---- Search --------------------------------------------------------------

  search(query: string, limit = 15): SearchResult[] {
    const q = query.trim().toLowerCase();
    if (!q) {
      return [];
    }
    const results: SearchResult[] = [];
    for (const subject of this.activeTree()) {
      if (matches(subject.name, q) || matches(subject.description, q)) {
        results.push({
          type: 'Subject',
          label: subject.name,
          context: subject.description,
          icon: subject.icon,
          subjectId: subject.id,
        });
      }
      for (const module of subject.modules) {
        if (matches(module.name, q) || matches(module.description, q)) {
          results.push({
            type: 'Module',
            label: module.name,
            context: `${subject.name} · ${module.description}`,
            icon: 'folder',
            subjectId: subject.id,
            moduleId: module.id,
          });
        }
        for (const topic of module.topics) {
          if (matches(topic.title, q) || matches(topic.description, q)) {
            results.push({
              type: 'Topic',
              label: topic.title,
              context: `${subject.name} / ${module.name}`,
              icon: 'article',
              subjectId: subject.id,
              moduleId: module.id,
              topicId: topic.id,
            });
          }
        }
      }
    }
    return results.slice(0, limit);
  }

  // ---- Subjects ------------------------------------------------------------

  addSubject(draft: SubjectDraft): Observable<Subject> {
    return this.repo.createSubject(draft).pipe(
      this.reloadAfter(),
      tap((s) => this.activity.log('CREATE', 'Subject', `Created subject "${s.name}"`)),
    );
  }

  updateSubject(id: number, changes: SubjectChanges): Observable<Subject> {
    return this.repo.updateSubject(id, changes).pipe(
      this.reloadAfter(),
      tap((s) => this.activity.log('UPDATE', 'Subject', `Updated subject "${s.name}"`)),
    );
  }

  deleteSubject(subject: Subject): Observable<void> {
    return this.repo.deleteSubject(subject.id).pipe(
      this.reloadAfter(),
      tap(() => this.activity.log('DELETE', 'Subject', `Deleted subject "${subject.name}"`)),
    );
  }

  reorderSubjects(orderedIds: number[]): Observable<void> {
    this.subjects.update((list) => applyOrder(list, orderedIds));
    return this.repo.reorderSubjects(orderedIds).pipe(
      this.reloadAfter(),
      tap(() => this.activity.log('REORDER', 'Subject', 'Reordered subjects')),
    );
  }

  // ---- Modules -------------------------------------------------------------

  addModule(draft: ModuleDraft): Observable<Module> {
    return this.repo.createModule(draft).pipe(
      this.reloadAfter(),
      tap((m) => this.activity.log('CREATE', 'Module', `Created module "${m.name}"`)),
    );
  }

  updateModule(id: number, changes: ModuleChanges): Observable<Module> {
    return this.repo.updateModule(id, changes).pipe(
      this.reloadAfter(),
      tap((m) => this.activity.log('UPDATE', 'Module', `Updated module "${m.name}"`)),
    );
  }

  deleteModule(module: Module): Observable<void> {
    return this.repo.deleteModule(module.id).pipe(
      this.reloadAfter(),
      tap(() => this.activity.log('DELETE', 'Module', `Deleted module "${module.name}"`)),
    );
  }

  reorderModules(subjectId: number, orderedIds: number[]): Observable<void> {
    this.modules.update((list) => applyOrder(list, orderedIds));
    return this.repo.reorderModules(subjectId, orderedIds).pipe(
      this.reloadAfter(),
      tap(() => this.activity.log('REORDER', 'Module', 'Reordered modules')),
    );
  }

  // ---- Topics --------------------------------------------------------------

  addTopic(draft: TopicDraft): Observable<Topic> {
    return this.repo.createTopic(draft).pipe(
      this.reloadAfter(),
      tap((t) => this.activity.log('CREATE', 'Topic', `Created topic "${t.title}"`)),
    );
  }

  updateTopic(id: number, changes: TopicChanges): Observable<Topic> {
    return this.repo.updateTopic(id, changes).pipe(
      this.reloadAfter(),
      tap((t) => this.activity.log('UPDATE', 'Topic', `Updated topic "${t.title}"`)),
    );
  }

  deleteTopic(topic: Topic): Observable<void> {
    return this.repo.deleteTopic(topic.id).pipe(
      this.reloadAfter(),
      tap(() => this.activity.log('DELETE', 'Topic', `Deleted topic "${topic.title}"`)),
    );
  }

  reorderTopics(moduleId: number, orderedIds: number[]): Observable<void> {
    this.topics.update((list) => applyOrder(list, orderedIds));
    return this.repo.reorderTopics(moduleId, orderedIds).pipe(
      this.reloadAfter(),
      tap(() => this.activity.log('REORDER', 'Topic', 'Reordered topics')),
    );
  }

  // ---- Internals -----------------------------------------------------------

  private fetchAll(): Observable<unknown> {
    return forkJoin([this.repo.getSubjects(), this.repo.getModules(), this.repo.getTopics()]).pipe(
      tap(([subjects, modules, topics]) => {
        this.subjects.set(subjects);
        this.modules.set(modules);
        this.topics.set(topics);
        this.loaded.set(true);
      }),
    );
  }

  private reloadAfter<T>() {
    return (source: Observable<T>): Observable<T> =>
      source.pipe(
        tap(() => {
          this.fetchAll().subscribe();
        }),
      );
  }

  private findTopic(topicId: number): TopicLocation | null {
    for (const subject of this.activeTree()) {
      for (const module of subject.modules) {
        const topic = module.topics.find((t) => t.id === topicId);
        if (topic) {
          return { subject, module, topic };
        }
      }
    }
    return null;
  }

  private normaliseSelection(): void {
    const tree = this.activeTree();
    if (tree.length === 0) {
      this.selectedSubjectId.set(null);
      this.selectedModuleId.set(null);
      this.selectedTopicId.set(null);
      return;
    }
    const subject = tree.find((s) => s.id === this.selectedSubjectId()) ?? tree[0];
    if (subject.id !== this.selectedSubjectId()) {
      this.selectedSubjectId.set(subject.id);
    }
    const module = subject.modules.find((m) => m.id === this.selectedModuleId()) ?? subject.modules[0] ?? null;
    if ((module?.id ?? null) !== this.selectedModuleId()) {
      this.selectedModuleId.set(module?.id ?? null);
    }
    const topic = module?.topics.find((t) => t.id === this.selectedTopicId()) ?? module?.topics[0] ?? null;
    if ((topic?.id ?? null) !== this.selectedTopicId()) {
      this.selectedTopicId.set(topic?.id ?? null);
    }
  }
}

function buildTree(subjects: Subject[], modules: Module[], topics: Topic[], activeOnly: boolean): SubjectNode[] {
  return [...subjects]
    .filter((s) => !activeOnly || s.active)
    .sort(byOrder)
    .map((subject) => ({
      ...subject,
      modules: [...modules]
        .filter((m) => m.subjectId === subject.id && (!activeOnly || m.active))
        .sort(byOrder)
        .map((module) => ({
          ...module,
          topics: [...topics]
            .filter((t) => t.moduleId === module.id && (!activeOnly || t.active))
            .sort(byOrder),
        })),
    }));
}

function matches(value: string, query: string): boolean {
  return value.toLowerCase().includes(query);
}

/** Re-numbers the items named in `orderedIds` to 1..n in the given order, leaving the rest unchanged. */
function applyOrder<T extends { id: number; displayOrder: number }>(items: T[], orderedIds: number[]): T[] {
  const rank = new Map(orderedIds.map((id, index) => [id, index + 1]));
  return items.map((item) => (rank.has(item.id) ? { ...item, displayOrder: rank.get(item.id)! } : item));
}
