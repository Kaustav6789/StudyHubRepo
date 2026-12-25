import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { Module, ModuleDraft } from '../../../core/models';
import { StudyStateService } from '../../../core/services/study-state.service';
import { errorMessage, ToastService } from '../../../core/services/toast.service';
import { ConfirmService } from '../../../shared/components/confirm-dialog/confirm.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { ModuleDialogComponent } from './module-dialog.component';

interface ModuleRow extends Module {
  subjectName: string;
  topicCount: number;
}

@Component({
  selector: 'app-modules',
  imports: [
    ReactiveFormsModule,
    CdkDropList,
    CdkDrag,
    CdkDragHandle,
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
  templateUrl: './modules.component.html',
})
export class ModulesComponent {
  protected readonly study = inject(StudyStateService);
  private readonly dialog = inject(MatDialog);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);

  protected readonly columns = ['drag', 'order', 'name', 'subject', 'topics', 'active', 'actions'];
  protected readonly dataSource = new MatTableDataSource<ModuleRow>([]);

  protected readonly subjectFilter = new FormControl(0, { nonNullable: true });
  protected readonly searchControl = new FormControl('', { nonNullable: true });

  private readonly selectedSubjectId = toSignal(this.subjectFilter.valueChanges, { initialValue: 0 });
  private readonly searchQuery = toSignal(this.searchControl.valueChanges, { initialValue: '' });
  private readonly sortActive = signal('');

  private readonly sort = viewChild(MatSort);
  private readonly paginator = viewChild(MatPaginator);

  /** Reordering is scoped to one subject and needs an unsorted, unfiltered list. */
  protected readonly canReorder = computed(
    () => this.selectedSubjectId() > 0 && this.searchQuery().trim() === '' && this.sortActive() === '',
  );

  /** Drives the empty-state message. */
  protected readonly filterValue = computed(() => this.searchQuery().trim());

  private readonly rows = computed<ModuleRow[]>(() => {
    const result: ModuleRow[] = [];
    for (const subject of this.study.tree()) {
      for (const module of subject.modules) {
        result.push({ ...module, subjectName: subject.name, topicCount: module.topics.length });
      }
    }
    return result;
  });

  constructor() {
    this.dataSource.filterPredicate = (row, raw) => {
      const { subjectId, query } = JSON.parse(raw) as { subjectId: number; query: string };
      if (subjectId && row.subjectId !== subjectId) {
        return false;
      }
      const q = query.trim().toLowerCase();
      return !q || row.name.toLowerCase().includes(q) || row.description.toLowerCase().includes(q);
    };

    effect(() => {
      this.dataSource.data = this.rows();
    });

    effect(() => {
      const s = this.sort();
      if (s) {
        this.dataSource.sort = s;
        s.sortChange.subscribe((state) => this.sortActive.set(state.direction ? state.active : ''));
      }
    });

    effect(() => {
      const p = this.paginator();
      if (p) {
        this.dataSource.paginator = p;
      }
    });

    effect(() => {
      this.dataSource.filter = JSON.stringify({
        subjectId: this.selectedSubjectId(),
        query: this.searchQuery(),
      });
    });
  }

  protected add(): void {
    this.openDialog();
  }

  protected edit(module: Module): void {
    this.openDialog(module);
  }

  protected drop(event: CdkDragDrop<ModuleRow[]>): void {
    if (!this.canReorder() || event.previousIndex === event.currentIndex) {
      return;
    }
    const offset = (this.paginator()?.pageIndex ?? 0) * (this.paginator()?.pageSize ?? 0);
    const items = [...this.dataSource.filteredData];
    moveItemInArray(items, offset + event.previousIndex, offset + event.currentIndex);
    this.study.reorderModules(this.selectedSubjectId(), items.map((i) => i.id)).subscribe({
      next: () => this.toast.success('Module order updated.'),
      error: (err) => this.toast.error(errorMessage(err)),
    });
  }

  private openDialog(module?: Module): void {
    const defaultSubjectId = this.selectedSubjectId() || this.study.subjects()[0]?.id || 0;
    this.dialog
      .open(ModuleDialogComponent, { data: { module, defaultSubjectId }, width: '480px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe((draft: ModuleDraft | undefined) => {
        if (!draft) {
          return;
        }
        const request = module ? this.study.updateModule(module.id, draft) : this.study.addModule(draft);
        request.subscribe({
          next: () => this.toast.success(module ? 'Module updated.' : 'Module created.'),
          error: (err) => this.toast.error(errorMessage(err)),
        });
      });
  }

  protected toggleActive(module: Module, active: boolean): void {
    this.study.updateModule(module.id, { active }).subscribe({
      next: () => this.toast.success(`"${module.name}" ${active ? 'activated' : 'deactivated'}.`),
      error: (err) => this.toast.error(errorMessage(err)),
    });
  }

  protected remove(module: ModuleRow): void {
    this.confirm
      .confirm({
        title: 'Delete module?',
        message: `"${module.name}" and its ${module.topicCount} topics will be permanently deleted.`,
        confirmText: 'Delete',
        destructive: true,
      })
      .subscribe((ok) => {
        if (!ok) {
          return;
        }
        this.study.deleteModule(module).subscribe({
          next: () => this.toast.success('Module deleted.'),
          error: (err) => this.toast.error(errorMessage(err)),
        });
      });
  }
}
