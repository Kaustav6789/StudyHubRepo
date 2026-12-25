import { computed, inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { map, Observable, tap } from 'rxjs';
import { MOCK_TOKEN, STORAGE_KEYS } from '../constants/storage-keys';
import { AuthSession, Credentials, Role, SignUpRequest, User } from '../models';
import { AuthRepository } from '../repositories/auth.repository';
import { UserRepository } from '../repositories/user.repository';
import { ActivityService } from './activity.service';
import { SessionStore } from './session.store';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly repo = inject(AuthRepository);
  private readonly users = inject(UserRepository);
  private readonly storage = inject(StorageService);
  private readonly session = inject(SessionStore);
  private readonly activity = inject(ActivityService);
  private readonly router = inject(Router);

  readonly currentUser = this.session.user.asReadonly();
  readonly isAuthenticated = computed(() => this.currentUser() !== null);
  readonly currentRole = computed<Role | null>(() => this.currentUser()?.role ?? null);

  constructor() {
    this.restoreSession();
  }

  login(credentials: Credentials): Observable<User> {
    return this.repo.login(credentials).pipe(
      tap((s) => {
        this.persistSession(s);
        this.activity.log('LOGIN', 'Session', `${s.user.username} signed in`);
      }),
      map((s) => s.user),
    );
  }

  signup(request: SignUpRequest): Observable<User> {
    return this.repo.register(request).pipe(
      tap((s) => {
        this.persistSession(s);
        this.activity.log('SIGNUP', 'User', `${s.user.username} created an account`);
      }),
      map((s) => s.user),
    );
  }

  forgotPassword(email: string): Observable<void> {
    return this.repo.requestPasswordReset(email);
  }

  logout(): void {
    const user = this.currentUser();
    if (user) {
      this.activity.log('LOGOUT', 'Session', `${user.username} signed out`);
    }
    this.storage.remove(STORAGE_KEYS.authUser);
    this.storage.remove(STORAGE_KEYS.authToken);
    this.session.user.set(null);
    void this.router.navigate(['/login']);
  }

  updateProfile(changes: Pick<User, 'fullName' | 'email'>): Observable<User> {
    const current = this.currentUser();
    if (!current) {
      throw new Error('Not authenticated');
    }
    return this.users.updateUser(current.id, changes).pipe(
      tap((updated) => {
        this.storage.set(STORAGE_KEYS.authUser, updated);
        this.session.user.set(updated);
        this.activity.log('UPDATE', 'Profile', `${updated.username} updated their profile`);
      }),
    );
  }

  homeForRole(role: Role | null): string {
    return role === 'Admin' ? '/admin/dashboard' : '/dashboard';
  }

  private persistSession({ user, token }: AuthSession): void {
    this.storage.set(STORAGE_KEYS.authUser, user);
    this.storage.setString(STORAGE_KEYS.authToken, token);
    this.session.user.set(user);
  }

  private restoreSession(): void {
    const user = this.storage.get<User>(STORAGE_KEYS.authUser);
    const token = this.storage.getString(STORAGE_KEYS.authToken);
    if (user && token === MOCK_TOKEN) {
      this.session.user.set(user);
    }
  }
}
