export type AuditAction =
  | 'LOGIN'
  | 'LOGOUT'
  | 'SIGNUP'
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'REORDER'
  | 'VIEW'
  | 'COMPLETE'
  | 'INCOMPLETE'
  | 'BOOKMARK'
  | 'NOTE';

export interface AuditLog {
  id: number;
  timestamp: string;
  userId: number | null;
  username: string;
  action: AuditAction;
  entity: string;
  details: string;
}
