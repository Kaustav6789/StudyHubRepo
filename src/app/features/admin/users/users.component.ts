import { ChangeDetectionStrategy, Component, computed, effect, inject, OnInit, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { NewUser, Role, User } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { errorMessage, ToastService } from '../../../core/services/toast.service';
import { UserStateService } from '../../../core/services/user-state.service';
import { ConfirmService } from '../../../shared/components/confirm-dialog/confirm.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { UserDialogComponent } from './user-dialog.component';

@Component({
  selector: 'app-users',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatSortModule,
    MatTableModule,
    EmptyStateComponent,
    SkeletonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './users.component.html',
})
export class UsersComponent implements OnInit {
  protected readonly state = inject(UserStateService);
  private readonly auth = inject(AuthService);
  private readonly dialog = inject(MatDialog);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);

  protected readonly columns = ['name', 'email', 'role', 'active', 'actions'];
  protected readonly roles: Role[] = ['Admin', 'Student'];
  protected readonly dataSource = new MatTableDataSource<User>([]);

  protected readonly searchControl = new FormControl('', { nonNullable: true });
  protected readonly roleFilter = new FormControl<Role | ''>('', { nonNullable: true });

  private readonly searchQuery = toSignal(this.searchControl.valueChanges, { initialValue: '' });
  private readonly roleValue = toSignal(this.roleFilter.valueChanges, { initialValue: '' });

  private readonly sort = viewChild(MatSort);
  private readonly paginator = viewChild(MatPaginator);

  private readonly filterState = computed(() => ({
    query: this.searchQuery(),
    role: this.roleValue(),
  }));

  constructor() {
    this.dataSource.filterPredicate = (user, raw) => {
      const { query, role } = JSON.parse(raw) as { query: string; role: string };
      if (role && user.role !== role) {
        return false;
      }
      const q = query.trim().toLowerCase();
      return (
        !q ||
        user.fullName.toLowerCase().includes(q) ||
        user.username.toLowerCase().includes(q) ||
        user.email.toLowerCase().includes(q)
      );
    };

    effect(() => {
      this.dataSource.data = this.state.users();
    });

    effect(() => {
      const s = this.sort();
      if (s) {
        this.dataSource.sort = s;
      }
    });

    effect(() => {
      const p = this.paginator();
      if (p) {
        this.dataSource.paginator = p;
      }
    });

    effect(() => {
      this.dataSource.filter = JSON.stringify(this.filterState());
    });
  }

  ngOnInit(): void {
    this.state.load();
  }

  protected isSelf(user: User): boolean {
    return user.id === this.auth.currentUser()?.id;
  }

  protected add(): void {
    this.openDialog();
  }

  protected edit(user: User): void {
    this.openDialog(user);
  }

  private openDialog(user?: User): void {
    this.dialog
      .open(UserDialogComponent, {
        data: { user, currentUserId: this.auth.currentUser()?.id ?? null },
        width: '480px',
        maxWidth: '95vw',
      })
      .afterClosed()
      .subscribe((draft: NewUser | undefined) => {
        if (!draft) {
          return;
        }
        const request = user ? this.state.update(user.id, draft) : this.state.create(draft);
        request.subscribe({
          next: () => this.toast.success(user ? 'User updated.' : 'User created.'),
          error: (err) => this.toast.error(errorMessage(err)),
        });
      });
  }

  protected changeRole(user: User, role: Role): void {
    this.state.update(user.id, { role }).subscribe({
      next: () => this.toast.success(`Changed role of ${user.username} to ${role}.`),
      error: (err) => {
        this.toast.error(errorMessage(err));
        this.state.load();
      },
    });
  }

  protected toggleActive(user: User, active: boolean): void {
    this.state.update(user.id, { active }).subscribe({
      next: () => this.toast.success(`${user.username} ${active ? 'enabled' : 'disabled'}.`),
      error: (err) => {
        this.toast.error(errorMessage(err));
        this.state.load();
      },
    });
  }

  protected remove(user: User): void {
    this.confirm
      .confirm({
        title: 'Delete user?',
        message: `${user.fullName} (@${user.username}) will lose access immediately.`,
        confirmText: 'Delete',
        destructive: true,
      })
      .subscribe((ok) => {
        if (!ok) {
          return;
        }
        this.state.delete(user).subscribe({
          next: () => this.toast.success('User deleted.'),
          error: (err) => this.toast.error(errorMessage(err)),
        });
      });
  }
}
