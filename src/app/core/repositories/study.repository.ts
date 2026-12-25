import { Observable } from 'rxjs';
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
} from '../models';

export abstract class StudyRepository {
  /** TODO(API): GET /api/subjects */
  abstract getSubjects(): Observable<Subject[]>;
  /** TODO(API): POST /api/subjects */
  abstract createSubject(draft: SubjectDraft): Observable<Subject>;
  /** TODO(API): PUT /api/subjects/{id} */
  abstract updateSubject(id: number, changes: SubjectChanges): Observable<Subject>;
  /** TODO(API): DELETE /api/subjects/{id} (server cascades to modules and topics) */
  abstract deleteSubject(id: number): Observable<void>;
  /** TODO(API): PUT /api/subjects/reorder { body: { ids: number[] } } */
  abstract reorderSubjects(orderedIds: number[]): Observable<void>;

  /** TODO(API): GET /api/modules */
  abstract getModules(): Observable<Module[]>;
  /** TODO(API): POST /api/modules */
  abstract createModule(draft: ModuleDraft): Observable<Module>;
  /** TODO(API): PUT /api/modules/{id} */
  abstract updateModule(id: number, changes: ModuleChanges): Observable<Module>;
  /** TODO(API): DELETE /api/modules/{id} (server cascades to topics) */
  abstract deleteModule(id: number): Observable<void>;
  /** TODO(API): PUT /api/modules/reorder { body: { subjectId, ids } } */
  abstract reorderModules(subjectId: number, orderedIds: number[]): Observable<void>;

  /** TODO(API): GET /api/topics */
  abstract getTopics(): Observable<Topic[]>;
  /** TODO(API): POST /api/topics */
  abstract createTopic(draft: TopicDraft): Observable<Topic>;
  /** TODO(API): PUT /api/topics/{id} (changing moduleId moves the topic) */
  abstract updateTopic(id: number, changes: TopicChanges): Observable<Topic>;
  /** TODO(API): DELETE /api/topics/{id} */
  abstract deleteTopic(id: number): Observable<void>;
  /** TODO(API): PUT /api/topics/reorder { body: { moduleId, ids } } */
  abstract reorderTopics(moduleId: number, orderedIds: number[]): Observable<void>;
}
