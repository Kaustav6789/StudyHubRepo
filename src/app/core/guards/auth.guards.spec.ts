import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { STORAGE_KEYS } from '../constants/storage-keys';
import { provideRepositories } from '../repositories/repositories.providers';
import { authGuard, roleGuard } from './auth.guards';

describe('route guards', () => {
  const run = (guard: typeof authGuard, data: Record<string, unknown> = {}) => {
    const route = { data } as unknown as ActivatedRouteSnapshot;
    const state = { url: '/admin/users' } as RouterStateSnapshot;
    return TestBed.runInInjectionContext(() => guard(route, state) as boolean | UrlTree);
  };

  const signIn = (role: 'Admin' | 'Student') => {
    localStorage.setItem(
      STORAGE_KEYS.authUser,
      JSON.stringify({ id: 1, username: 'u', fullName: 'U', email: 'u@x.dev', role, active: true }),
    );
    localStorage.setItem(STORAGE_KEYS.authToken, 'mock-jwt-token');
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideRepositories()] });
  });

  it('redirects anonymous users to /login with the returnUrl', () => {
    const result = run(authGuard) as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(result)).toBe('/login?returnUrl=%2Fadmin%2Fusers');
  });

  it('allows students to reach student routes', () => {
    signIn('Student');
    expect(run(authGuard)).toBe(true);
  });

  it('blocks students from admin routes', () => {
    signIn('Student');
    const result = run(roleGuard, { roles: ['Admin'] }) as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(result)).toBe('/dashboard');
  });

  it('allows admins on admin routes', () => {
    signIn('Admin');
    expect(run(roleGuard, { roles: ['Admin'] })).toBe(true);
  });
});
