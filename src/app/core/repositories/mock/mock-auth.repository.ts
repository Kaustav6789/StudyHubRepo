import { inject, Injectable } from '@angular/core';
import { delay, Observable, of, throwError } from 'rxjs';
import { MOCK_TOKEN } from '../../constants/storage-keys';
import { AuthSession, Credentials, SignUpRequest } from '../../models';
import { AuthRepository } from '../auth.repository';
import { MockUserStore } from './mock-user-store';

const LATENCY_MS = 350;

@Injectable({ providedIn: 'root' })
export class MockAuthRepository extends AuthRepository {
  private readonly store = inject(MockUserStore);

  // TODO(API): return this.http.post<AuthSession>('/api/auth/login', credentials);
  login(credentials: Credentials): Observable<AuthSession> {
    const username = credentials.username.trim().toLowerCase();
    const record = this.store.all().find((u) => u.username.toLowerCase() === username);

    if (!record || record.password !== credentials.password) {
      return throwError(() => new Error('Invalid username or password.')).pipe(delay(LATENCY_MS));
    }
    if (!record.active) {
      return throwError(() => new Error('This account has been disabled. Contact an administrator.')).pipe(delay(LATENCY_MS));
    }

    return of({ user: this.store.toUser(record), token: MOCK_TOKEN }).pipe(delay(LATENCY_MS));
  }

  // TODO(API): return this.http.post<AuthSession>('/api/auth/register', request);
  register(request: SignUpRequest): Observable<AuthSession> {
    const username = request.username.trim().toLowerCase();
    const email = request.email.trim().toLowerCase();
    const records = this.store.all();

    if (records.some((u) => u.username.toLowerCase() === username)) {
      return throwError(() => new Error('That username is already taken.')).pipe(delay(LATENCY_MS));
    }
    if (records.some((u) => u.email.toLowerCase() === email)) {
      return throwError(() => new Error('An account with that email already exists.')).pipe(delay(LATENCY_MS));
    }

    const record = {
      id: this.store.nextId(),
      username: request.username.trim(),
      fullName: request.fullName.trim(),
      email: request.email.trim(),
      role: 'Student' as const,
      active: true,
      password: request.password,
    };

    this.store.replaceAll([...records, record]);
    return of({ user: this.store.toUser(record), token: MOCK_TOKEN }).pipe(delay(LATENCY_MS));
  }

  // TODO(API): return this.http.post<void>('/api/auth/forgot-password', { email });
  requestPasswordReset(_email: string): Observable<void> {
    // Always succeeds so the UI never reveals which emails are registered.
    return of(undefined).pipe(delay(LATENCY_MS));
  }
}
