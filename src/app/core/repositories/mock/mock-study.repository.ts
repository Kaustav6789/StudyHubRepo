import { inject, Injectable } from '@angular/core';
import { delay, Observable, of, throwError } from 'rxjs';
import { STORAGE_KEYS } from '../../constants/storage-keys';
import { buildStudySeed, StudySeed } from '../../mock/mock-data';
import {
  Module,
  ModuleChanges,
  ModuleDraft,
  Subject,
  SubjectChanges,
  SubjectDraft,
  Topic,
  TopicChanges,
  TopicDraft,
} from '../../models';
import { StorageService } from '../../services/storage.service';
import { StudyRepository } from '../study.repository';

const LATENCY_MS = 200;

interface Ordered {
  id: number;
  displayOrder: number;
}

@Injectable({ providedIn: 'root' })
export class MockStudyRepository extends StudyRepository {
  private readonly storage = inject(StorageService);
  private db: StudySeed = this.storage.get<StudySeed>(STORAGE_KEYS.mockStudy) ?? buildStudySeed();

  constructor() {
    super();
    this.persist();
  }

  // ---- Subjects ------------------------------------------------------------

  // TODO(API): return this.http.get<Subject[]>('/api/subjects');
  getSubjects(): Observable<Subject[]> {
    return this.reply(this.clone(this.db.subjects));
  }

  // TODO(API): return this.http.post<Subject>('/api/subjects', draft);
  createSubject(draft: SubjectDraft): Observable<Subject> {
    const subject: Subject = {
      ...draft,
      id: this.nextId(this.db.subjects),
      displayOrder: this.nextOrder(this.db.subjects),
    };
    this.db.subjects.push(subject);
    this.persist();
    return this.reply({ ...subject });
  }

  // TODO(API): return this.http.put<Subject>(`/api/subjects/${id}`, changes);
  updateSubject(id: number, changes: SubjectChanges): Observable<Subject> {
    const subject = this.db.subjects.find((s) => s.id === id);
    if (!subject) {
      return this.fail('Subject not found.');
    }
    Object.assign(subject, changes);
    this.persist();
    return this.reply({ ...subject });
  }

  // TODO(API): return this.http.delete<void>(`/api/subjects/${id}`);
  deleteSubject(id: number): Observable<void> {
    const moduleIds = this.db.modules.filter((m) => m.subjectId === id).map((m) => m.id);
    this.db.topics = this.db.topics.filter((t) => !moduleIds.includes(t.moduleId));
    this.db.modules = this.db.modules.filter((m) => m.subjectId !== id);
    this.db.subjects = this.resequence(this.db.subjects.filter((s) => s.id !== id));
    this.persist();
    return this.reply(undefined);
  }

  // TODO(API): return this.http.put<void>('/api/subjects/reorder', { ids: orderedIds });
  reorderSubjects(orderedIds: number[]): Observable<void> {
    this.applyOrder(this.db.subjects, orderedIds);
    this.persist();
    return this.reply(undefined);
  }

  // ---- Modules -------------------------------------------------------------

  // TODO(API): return this.http.get<Module[]>('/api/modules');
  getModules(): Observable<Module[]> {
    return this.reply(this.clone(this.db.modules));
  }

  // TODO(API): return this.http.post<Module>('/api/modules', draft);
  createModule(draft: ModuleDraft): Observable<Module> {
    const siblings = this.db.modules.filter((m) => m.subjectId === draft.subjectId);
    const module: Module = {
      ...draft,
      id: this.nextId(this.db.modules),
      displayOrder: this.nextOrder(siblings),
    };
    this.db.modules.push(module);
    this.persist();
    return this.reply({ ...module });
  }

  // TODO(API): return this.http.put<Module>(`/api/modules/${id}`, changes);
  updateModule(id: number, changes: ModuleChanges): Observable<Module> {
    const module = this.db.modules.find((m) => m.id === id);
    if (!module) {
      return this.fail('Module not found.');
    }
    const previousSubjectId = module.subjectId;
    const moved = changes.subjectId !== undefined && changes.subjectId !== previousSubjectId;
    Object.assign(module, changes);
    if (moved && changes.displayOrder === undefined) {
      const siblings = this.db.modules.filter((m) => m.subjectId === module.subjectId && m.id !== id);
      module.displayOrder = this.nextOrder(siblings);
      this.resequenceGroup(this.db.modules.filter((m) => m.subjectId === previousSubjectId));
    }
    this.persist();
    return this.reply({ ...module });
  }

  // TODO(API): return this.http.delete<void>(`/api/modules/${id}`);
  deleteModule(id: number): Observable<void> {
    const module = this.db.modules.find((m) => m.id === id);
    this.db.topics = this.db.topics.filter((t) => t.moduleId !== id);
    this.db.modules = this.db.modules.filter((m) => m.id !== id);
    if (module) {
      this.resequenceGroup(this.db.modules.filter((m) => m.subjectId === module.subjectId));
    }
    this.persist();
    return this.reply(undefined);
  }

  // TODO(API): return this.http.put<void>('/api/modules/reorder', { subjectId, ids: orderedIds });
  reorderModules(subjectId: number, orderedIds: number[]): Observable<void> {
    this.applyOrder(
      this.db.modules.filter((m) => m.subjectId === subjectId),
      orderedIds,
    );
    this.persist();
    return this.reply(undefined);
  }

  // ---- Topics --------------------------------------------------------------

  // TODO(API): return this.http.get<Topic[]>('/api/topics');
  getTopics(): Observable<Topic[]> {
    return this.reply(this.clone(this.db.topics));
  }

  // TODO(API): return this.http.post<Topic>('/api/topics', draft);
  createTopic(draft: TopicDraft): Observable<Topic> {
    const siblings = this.db.topics.filter((t) => t.moduleId === draft.moduleId);
    const topic: Topic = {
      ...draft,
      id: this.nextId(this.db.topics),
      displayOrder: this.nextOrder(siblings),
    };
    this.db.topics.push(topic);
    this.persist();
    return this.reply({ ...topic });
  }

  // TODO(API): return this.http.put<Topic>(`/api/topics/${id}`, changes);
  updateTopic(id: number, changes: TopicChanges): Observable<Topic> {
    const topic = this.db.topics.find((t) => t.id === id);
    if (!topic) {
      return this.fail('Topic not found.');
    }
    const previousModuleId = topic.moduleId;
    const moved = changes.moduleId !== undefined && changes.moduleId !== previousModuleId;
    Object.assign(topic, changes);
    if (moved && changes.displayOrder === undefined) {
      const siblings = this.db.topics.filter((t) => t.moduleId === topic.moduleId && t.id !== id);
      topic.displayOrder = this.nextOrder(siblings);
      this.resequenceGroup(this.db.topics.filter((t) => t.moduleId === previousModuleId));
    }
    this.persist();
    return this.reply({ ...topic });
  }

  // TODO(API): return this.http.delete<void>(`/api/topics/${id}`);
  deleteTopic(id: number): Observable<void> {
    const topic = this.db.topics.find((t) => t.id === id);
    this.db.topics = this.db.topics.filter((t) => t.id !== id);
    if (topic) {
      this.resequenceGroup(this.db.topics.filter((t) => t.moduleId === topic.moduleId));
    }
    this.persist();
    return this.reply(undefined);
  }

  // TODO(API): return this.http.put<void>('/api/topics/reorder', { moduleId, ids: orderedIds });
  reorderTopics(moduleId: number, orderedIds: number[]): Observable<void> {
    this.applyOrder(
      this.db.topics.filter((t) => t.moduleId === moduleId),
      orderedIds,
    );
    this.persist();
    return this.reply(undefined);
  }

  // ---- Helpers -------------------------------------------------------------

  private reply<T>(value: T): Observable<T> {
    return of(value).pipe(delay(LATENCY_MS));
  }

  private fail<T>(message: string): Observable<T> {
    return throwError(() => new Error(message)).pipe(delay(LATENCY_MS));
  }

  private clone<T>(items: T[]): T[] {
    return items.map((i) => ({ ...i }));
  }

  private nextId(items: Ordered[]): number {
    return items.reduce((max, i) => Math.max(max, i.id), 0) + 1;
  }

  private nextOrder(items: Ordered[]): number {
    return items.reduce((max, i) => Math.max(max, i.displayOrder), 0) + 1;
  }

  /** Assigns 1..n to the given items following the order of `orderedIds`; unknown ids are appended. */
  private applyOrder(items: Ordered[], orderedIds: number[]): void {
    const rank = new Map(orderedIds.map((id, index) => [id, index]));
    const sorted = [...items].sort((a, b) => (rank.get(a.id) ?? Infinity) - (rank.get(b.id) ?? Infinity));
    sorted.forEach((item, index) => (item.displayOrder = index + 1));
  }

  private resequenceGroup(items: Ordered[]): void {
    [...items].sort((a, b) => a.displayOrder - b.displayOrder).forEach((item, index) => (item.displayOrder = index + 1));
  }

  private resequence<T extends Ordered>(items: T[]): T[] {
    this.resequenceGroup(items);
    return items;
  }

  private persist(): void {
    this.storage.set(STORAGE_KEYS.mockStudy, this.db);
  }
}
