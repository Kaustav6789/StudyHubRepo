import { inject, Injectable } from '@angular/core';
import { delay, Observable, of, throwError } from 'rxjs';
import { NewUser, User } from '../../models';
import { UserRepository } from '../user.repository';
import { MockUserStore } from './mock-user-store';

const LATENCY_MS = 150;

@Injectable({ providedIn: 'root' })
export class MockUserRepository extends UserRepository {
  private readonly store = inject(MockUserStore);

  // TODO(API): return this.http.get<User[]>('/api/users');
  getUsers(): Observable<User[]> {
    return of(this.store.all().map((r) => this.store.toUser(r))).pipe(delay(LATENCY_MS));
  }

  // TODO(API): return this.http.post<User>('/api/users', user);
  createUser(user: NewUser): Observable<User> {
    const conflict = this.findConflict(user.username, user.email);
    if (conflict) {
      return throwError(() => new Error(conflict)).pipe(delay(LATENCY_MS));
    }
    const { password, ...rest } = user;
    const record = { ...rest, id: this.store.nextId(), password: password || 'changeme123' };
    this.store.replaceAll([...this.store.all(), record]);
    return of(this.store.toUser(record)).pipe(delay(LATENCY_MS));
  }

  // TODO(API): return this.http.put<User>(`/api/users/${id}`, changes);
  updateUser(id: number, changes: Partial<Omit<User, 'id'>>): Observable<User> {
    const records = this.store.all();
    const index = records.findIndex((r) => r.id === id);
    if (index < 0) {
      return throwError(() => new Error('User not found.')).pipe(delay(LATENCY_MS));
    }

    const current = records[index];
    const conflict = this.findConflict(changes.username ?? current.username, changes.email ?? current.email, id);
    if (conflict) {
      return throwError(() => new Error(conflict)).pipe(delay(LATENCY_MS));
    }

    const updated = { ...current, ...changes };
    const wasActiveAdmin = current.role === 'Admin' && current.active;
    const isActiveAdmin = updated.role === 'Admin' && updated.active;
    if (wasActiveAdmin && !isActiveAdmin && this.activeAdminCount() <= 1) {
      return throwError(() => new Error('At least one active administrator is required.')).pipe(delay(LATENCY_MS));
    }

    const next = [...records];
    next[index] = updated;
    this.store.replaceAll(next);
    return of(this.store.toUser(updated)).pipe(delay(LATENCY_MS));
  }

  // TODO(API): return this.http.delete<void>(`/api/users/${id}`);
  deleteUser(id: number): Observable<void> {
    const records = this.store.all();
    const target = records.find((r) => r.id === id);
    if (!target) {
      return throwError(() => new Error('User not found.')).pipe(delay(LATENCY_MS));
    }
    if (target.role === 'Admin' && target.active && this.activeAdminCount() <= 1) {
      return throwError(() => new Error('At least one active administrator is required.')).pipe(delay(LATENCY_MS));
    }

    this.store.replaceAll(records.filter((r) => r.id !== id));
    return of(undefined).pipe(delay(LATENCY_MS));
  }

  private activeAdminCount(): number {
    return this.store.all().filter((r) => r.role === 'Admin' && r.active).length;
  }

  private findConflict(username: string, email: string, ignoreId?: number): string | null {
    const others = this.store.all().filter((r) => r.id !== ignoreId);
    if (others.some((r) => r.username.toLowerCase() === username.trim().toLowerCase())) {
      return 'That username is already taken.';
    }
    if (others.some((r) => r.email.toLowerCase() === email.trim().toLowerCase())) {
      return 'That email is already in use.';
    }
    return null;
  }
}
