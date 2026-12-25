import { Observable } from 'rxjs';
import { NewUser, User } from '../models';

export abstract class UserRepository {
  /** TODO(API): GET /api/users */
  abstract getUsers(): Observable<User[]>;

  /** TODO(API): POST /api/users */
  abstract createUser(user: NewUser): Observable<User>;

  /** TODO(API): PUT /api/users/{id} */
  abstract updateUser(id: number, changes: Partial<Omit<User, 'id'>>): Observable<User>;

  /** TODO(API): DELETE /api/users/{id} */
  abstract deleteUser(id: number): Observable<void>;
}
