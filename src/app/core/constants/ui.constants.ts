import { AuditAction } from '../models';

export const ACTION_ICONS: Record<AuditAction, string> = {
  LOGIN: 'login',
  LOGOUT: 'logout',
  SIGNUP: 'person_add',
  CREATE: 'add_circle',
  UPDATE: 'edit',
  DELETE: 'delete',
  REORDER: 'swap_vert',
  VIEW: 'visibility',
  COMPLETE: 'task_alt',
  INCOMPLETE: 'undo',
  BOOKMARK: 'bookmark',
  NOTE: 'edit_note',
};

export const SUBJECT_ICONS = [
  'code',
  'science',
  'calculate',
  'history_edu',
  'public',
  'language',
  'translate',
  'brain',
  'music_note',
  'biotech',
  'psychology',
  'computer',
  'architecture',
  'account_balance',
  'sports_soccer',
  'menu_book',
  'school',
  'lightbulb',
];
