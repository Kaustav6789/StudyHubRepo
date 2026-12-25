import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { NewUser, User } from '../models';
import { UserRepository } from '../repositories/user.repository';
import { ActivityService } from './activity.service';

@Injectable({ providedIn: 'root' })
export class UserStateService {
  private readonly repo = inject(UserRepository);
  private readonly activity = inject(ActivityService);

  readonly users = signal<User[]>([]);
  readonly loading = signal(false);

  readonly counts = computed(() => {
    const all = this.users();
    return {
      total: all.length,
      admins: all.filter((u) => u.role === 'Admin').length,
      students: all.filter((u) => u.role === 'Student').length,
      active: all.filter((u) => u.active).length,
    };
  });

  load(): void {
    if (this.loading()) {
      return;
    }
    this.loading.set(true);
    this.repo.getUsers().subscribe({
      next: (list) => {
        this.users.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  create(user: NewUser): Observable<User> {
    return this.repo.createUser(user).pipe(
      tap((created) => {
        this.users.update((list) => [...list, created]);
        this.activity.log('CREATE', 'User', `Created user "${created.username}"`);
      }),
    );
  }

  update(id: number, changes: Partial<Omit<User, 'id'>>): Observable<User> {
    return this.repo.updateUser(id, changes).pipe(
      tap((updated) => {
        this.users.update((list) => list.map((u) => (u.id === id ? updated : u)));
        this.activity.log('UPDATE', 'User', `Updated user "${updated.username}"`);
      }),
    );
  }

  delete(user: User): Observable<void> {
    return this.repo.deleteUser(user.id).pipe(
      tap(() => {
        this.users.update((list) => list.filter((u) => u.id !== user.id));
        this.activity.log('DELETE', 'User', `Deleted user "${user.username}"`);
      }),
    );
  }
}
