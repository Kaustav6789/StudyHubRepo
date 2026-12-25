import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { ACTION_ICONS } from '../../../core/constants/ui.constants';
import { AuditAction, AuditLog } from '../../../core/models';
import { ActivityService } from '../../../core/services/activity.service';
import { ToastService } from '../../../core/services/toast.service';
import { ConfirmService } from '../../../shared/components/confirm-dialog/confirm.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-audit-logs',
  imports: [
    DatePipe,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatSelectModule,
    MatSortModule,
    MatTableModule,
    EmptyStateComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './audit-logs.component.html',
})
export class AuditLogsComponent {
  private readonly activity = inject(ActivityService);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);

  protected readonly icons = ACTION_ICONS;
  protected readonly actions = Object.keys(ACTION_ICONS) as AuditAction[];
  protected readonly columns = ['timestamp', 'username', 'action', 'entity', 'details'];
  protected readonly dataSource = new MatTableDataSource<AuditLog>([]);

  protected readonly searchControl = new FormControl('', { nonNullable: true });
  protected readonly actionControl = new FormControl<AuditAction | ''>('', { nonNullable: true });

  private readonly filterState = computed(() => ({
    query: this.searchQuery(),
    action: this.actionFilter(),
  }));

  private readonly searchQuery = toSignal(this.searchControl.valueChanges, { initialValue: '' });
  private readonly actionFilter = toSignal(this.actionControl.valueChanges, { initialValue: '' });

  private readonly sort = viewChild(MatSort);
  private readonly paginator = viewChild(MatPaginator);

  constructor() {
    this.dataSource.filterPredicate = (log, raw) => {
      const { query, action } = JSON.parse(raw) as { query: string; action: string };
      if (action && log.action !== action) {
        return false;
      }
      const q = query.trim().toLowerCase();
      return (
        !q ||
        log.username.toLowerCase().includes(q) ||
        log.entity.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q)
      );
    };

    effect(() => {
      this.dataSource.data = this.activity.logs();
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

  protected iconFor(action: AuditAction): string {
    return ACTION_ICONS[action];
  }

  protected clear(): void {
    this.confirm
      .confirm({
        title: 'Clear audit logs?',
        message: 'All recorded activity will be permanently removed.',
        confirmText: 'Clear',
        destructive: true,
      })
      .subscribe((ok) => {
        if (ok) {
          this.activity.clear();
          this.toast.success('Audit log cleared.');
        }
      });
  }
}
