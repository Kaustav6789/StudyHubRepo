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
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Topic, TopicDraft } from '../../../core/models';
import { StudyStateService } from '../../../core/services/study-state.service';
import { errorMessage, ToastService } from '../../../core/services/toast.service';
import { ConfirmService } from '../../../shared/components/confirm-dialog/confirm.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { TopicDialogComponent } from './topic-dialog.component';

interface TopicRow extends Topic {
  moduleName: string;
  subjectName: string;
}

@Component({
  selector: 'app-topics',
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
    MatTooltipModule,
    EmptyStateComponent,
    SkeletonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './topics.component.html',
})
export class TopicsComponent {
  protected readonly study = inject(StudyStateService);
  private readonly dialog = inject(MatDialog);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);

  protected readonly columns = ['drag', 'order', 'title', 'module', 'subject', 'active', 'actions'];
  protected readonly dataSource = new MatTableDataSource<TopicRow>([]);

  protected readonly moduleFilter = new FormControl(0, { nonNullable: true });
  protected readonly searchControl = new FormControl('', { nonNullable: true });

  private readonly selectedModuleId = toSignal(this.moduleFilter.valueChanges, { initialValue: 0 });
  private readonly searchQuery = toSignal(this.searchControl.valueChanges, { initialValue: '' });
  private readonly sortActive = signal('');

  private readonly sort = viewChild(MatSort);
  private readonly paginator = viewChild(MatPaginator);

  protected readonly canReorder = computed(
    () => this.selectedModuleId() > 0 && this.searchQuery().trim() === '' && this.sortActive() === '',
  );

  protected readonly filterValue = computed(() => this.searchQuery().trim());

  private readonly rows = computed<TopicRow[]>(() => {
    const result: TopicRow[] = [];
    for (const subject of this.study.tree()) {
      for (const module of subject.modules) {
        for (const topic of module.topics) {
          result.push({ ...topic, moduleName: module.name, subjectName: subject.name });
        }
      }
    }
    return result;
  });

  constructor() {
    this.dataSource.filterPredicate = (row, raw) => {
      const { moduleId, query } = JSON.parse(raw) as { moduleId: number; query: string };
      if (moduleId && row.moduleId !== moduleId) {
        return false;
      }
      const q = query.trim().toLowerCase();
      return !q || row.title.toLowerCase().includes(q) || row.description.toLowerCase().includes(q);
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
        moduleId: this.selectedModuleId(),
        query: this.searchQuery(),
      });
    });
  }

  protected add(): void {
    this.openDialog();
  }

  protected edit(topic: Topic): void {
    this.openDialog(topic);
  }

  protected drop(event: CdkDragDrop<TopicRow[]>): void {
    if (!this.canReorder() || event.previousIndex === event.currentIndex) {
      return;
    }
    const offset = (this.paginator()?.pageIndex ?? 0) * (this.paginator()?.pageSize ?? 0);
    const items = [...this.dataSource.filteredData];
    moveItemInArray(items, offset + event.previousIndex, offset + event.currentIndex);
    this.study.reorderTopics(this.selectedModuleId(), items.map((i) => i.id)).subscribe({
      next: () => this.toast.success('Topic order updated.'),
      error: (err) => this.toast.error(errorMessage(err)),
    });
  }

  private openDialog(topic?: Topic): void {
    const defaultModuleId = this.selectedModuleId() || this.study.modules()[0]?.id || 0;
    this.dialog
      .open(TopicDialogComponent, { data: { topic, defaultModuleId }, width: '560px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe((draft: TopicDraft | undefined) => {
        if (!draft) {
          return;
        }
        const request = topic ? this.study.updateTopic(topic.id, draft) : this.study.addTopic(draft);
        request.subscribe({
          next: () => this.toast.success(topic ? 'Topic updated.' : 'Topic created.'),
          error: (err) => this.toast.error(errorMessage(err)),
        });
      });
  }

  protected toggleActive(topic: Topic, active: boolean): void {
    this.study.updateTopic(topic.id, { active }).subscribe({
      next: () => this.toast.success(`"${topic.title}" ${active ? 'activated' : 'deactivated'}.`),
      error: (err) => this.toast.error(errorMessage(err)),
    });
  }

  protected remove(topic: Topic): void {
    this.confirm
      .confirm({
        title: 'Delete topic?',
        message: `"${topic.title}" will be permanently deleted.`,
        confirmText: 'Delete',
        destructive: true,
      })
      .subscribe((ok) => {
        if (!ok) {
          return;
        }
        this.study.deleteTopic(topic).subscribe({
          next: () => this.toast.success('Topic deleted.'),
          error: (err) => this.toast.error(errorMessage(err)),
        });
      });
  }
}
