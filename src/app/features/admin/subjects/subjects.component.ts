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
import { Subject, SubjectDraft } from '../../../core/models';
import { StudyStateService } from '../../../core/services/study-state.service';
import { errorMessage, ToastService } from '../../../core/services/toast.service';
import { ConfirmService } from '../../../shared/components/confirm-dialog/confirm.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { SubjectDialogComponent } from './subject-dialog.component';

interface SubjectRow extends Subject {
  moduleCount: number;
  topicCount: number;
}

@Component({
  selector: 'app-subjects',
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
    MatSlideToggleModule,
    MatSortModule,
    MatTableModule,
    EmptyStateComponent,
    SkeletonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './subjects.component.html',
})
export class SubjectsComponent {
  protected readonly study = inject(StudyStateService);
  private readonly dialog = inject(MatDialog);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);

  protected readonly columns = ['drag', 'order', 'name', 'description', 'modules', 'topics', 'active', 'actions'];
  protected readonly dataSource = new MatTableDataSource<SubjectRow>([]);

  protected readonly searchControl = new FormControl('', { nonNullable: true });
  private readonly searchQuery = toSignal(this.searchControl.valueChanges, { initialValue: '' });
  private readonly sortActive = signal('');

  protected readonly isFiltered = computed(() => this.searchQuery().trim().length > 0 || this.sortActive() !== '');

  private readonly sort = viewChild(MatSort);
  private readonly paginator = viewChild(MatPaginator);

  private readonly rows = computed<SubjectRow[]>(() =>
    this.study.tree().map((node) => ({
      ...node,
      moduleCount: node.modules.length,
      topicCount: node.modules.reduce((sum, m) => sum + m.topics.length, 0),
    })),
  );

  constructor() {
    this.dataSource.filterPredicate = (row, query) => {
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
      this.dataSource.filter = this.searchQuery();
    });
  }

  protected add(): void {
    this.openDialog();
  }

  protected edit(subject: Subject): void {
    this.openDialog(subject);
  }

  protected drop(event: CdkDragDrop<SubjectRow[]>): void {
    if (this.isFiltered() || event.previousIndex === event.currentIndex) {
      return;
    }
    const items = [...this.dataSource.data];
    const offset = (this.paginator()?.pageIndex ?? 0) * (this.paginator()?.pageSize ?? 0);
    moveItemInArray(items, offset + event.previousIndex, offset + event.currentIndex);
    this.dataSource.data = items;
    this.study.reorderSubjects(items.map((i) => i.id)).subscribe({
      next: () => this.toast.success('Subject order updated.'),
      error: (err) => this.toast.error(errorMessage(err)),
    });
  }

  private openDialog(subject?: Subject): void {
    this.dialog
      .open(SubjectDialogComponent, { data: { subject }, width: '480px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe((draft: SubjectDraft | undefined) => {
        if (!draft) {
          return;
        }
        const request = subject ? this.study.updateSubject(subject.id, draft) : this.study.addSubject(draft);
        request.subscribe({
          next: () => this.toast.success(subject ? 'Subject updated.' : 'Subject created.'),
          error: (err) => this.toast.error(errorMessage(err)),
        });
      });
  }

  protected toggleActive(subject: Subject, active: boolean): void {
    this.study.updateSubject(subject.id, { active }).subscribe({
      next: () => this.toast.success(`"${subject.name}" ${active ? 'activated' : 'deactivated'}.`),
      error: (err) => this.toast.error(errorMessage(err)),
    });
  }

  protected remove(subject: SubjectRow): void {
    this.confirm
      .confirm({
        title: 'Delete subject?',
        message: `"${subject.name}" and its ${subject.moduleCount} modules and ${subject.topicCount} topics will be permanently deleted.`,
        confirmText: 'Delete',
        destructive: true,
      })
      .subscribe((ok) => {
        if (!ok) {
          return;
        }
        this.study.deleteSubject(subject).subscribe({
          next: () => this.toast.success('Subject deleted.'),
          error: (err) => this.toast.error(errorMessage(err)),
        });
      });
  }
}
