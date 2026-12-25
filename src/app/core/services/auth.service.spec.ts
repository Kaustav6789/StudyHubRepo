import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { MOCK_TOKEN, STORAGE_KEYS } from '../constants/storage-keys';
import { provideRepositories } from '../repositories/repositories.providers';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideRepositories()] });
  });

  it('signs in the default admin and persists the session', async () => {
    const auth = TestBed.inject(AuthService);
    const user = await firstValueFrom(auth.login({ username: 'admin', password: 'admin' }));

    expect(user.role).toBe('Admin');
    expect(auth.isAuthenticated()).toBe(true);
    expect(localStorage.getItem(STORAGE_KEYS.authToken)).toBe(MOCK_TOKEN);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.authUser)!).username).toBe('admin');
  });

  it('rejects invalid credentials', async () => {
    const auth = TestBed.inject(AuthService);
    await expect(firstValueFrom(auth.login({ username: 'admin', password: 'wrong' }))).rejects.toThrow(
      'Invalid username or password.',
    );
    expect(auth.isAuthenticated()).toBe(false);
  });

  it('restores the session from localStorage on startup', () => {
    localStorage.setItem(
      STORAGE_KEYS.authUser,
      JSON.stringify({ id: 2, username: 'student', fullName: 'Sam', email: 's@x.dev', role: 'Student', active: true }),
    );
    localStorage.setItem(STORAGE_KEYS.authToken, MOCK_TOKEN);

    const auth = TestBed.inject(AuthService);
    expect(auth.currentUser()?.username).toBe('student');
    expect(auth.currentRole()).toBe('Student');
  });

  it('registers new users as students', async () => {
    const auth = TestBed.inject(AuthService);
    const created = await firstValueFrom(
      auth.signup({ fullName: 'New User', username: 'newuser', email: 'new@x.dev', password: 'password1' }),
    );
    expect(created.role).toBe('Student');
    expect(auth.currentUser()?.username).toBe('newuser');
  });
});
