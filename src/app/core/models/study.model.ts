export interface Subject {
  id: number;
  name: string;
  description: string;
  icon: string;
  displayOrder: number;
  active: boolean;
}

export interface Module {
  id: number;
  subjectId: number;
  name: string;
  description: string;
  resources: string[];
  displayOrder: number;
  active: boolean;
}

export interface Topic {
  id: number;
  moduleId: number;
  title: string;
  description: string;
  content: string;
  objectives: string[];
  resources: string[];
  displayOrder: number;
  active: boolean;
}

/** Drafts are what the UI submits on create; id and displayOrder are assigned by the repository. */
export type SubjectDraft = Omit<Subject, 'id' | 'displayOrder'>;
export type ModuleDraft = Omit<Module, 'id' | 'displayOrder'>;
export type TopicDraft = Omit<Topic, 'id' | 'displayOrder'>;

export type SubjectChanges = Partial<Omit<Subject, 'id'>>;
export type ModuleChanges = Partial<Omit<Module, 'id'>>;
export type TopicChanges = Partial<Omit<Topic, 'id'>>;

/** Hierarchical read model: Subject -> Module -> Topic. */
export interface ModuleNode extends Module {
  topics: Topic[];
}

export interface SubjectNode extends Subject {
  modules: ModuleNode[];
}

export interface ProgressStat {
  done: number;
  total: number;
  percent: number;
}
