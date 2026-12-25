import { ChangeDetectionStrategy, Component, computed, effect, inject, input, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { ProgressService } from '../../../core/services/progress.service';
import { StudyStateService } from '../../../core/services/study-state.service';
import { ToastService } from '../../../core/services/toast.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';

@Component({
  selector: 'app-study',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatListModule,
    MatSelectModule,
    MatTabsModule,
    MatTooltipModule,
    EmptyStateComponent,
    SkeletonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './study.component.html',
  styleUrl: './study.component.scss',
})
export class StudyComponent {
  protected readonly study = inject(StudyStateService);
  protected readonly progress = inject(ProgressService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  /** Deep-link query parameters bound by the router, e.g. from the header search. */
  readonly subject = input<string>();
  readonly module = input<string>();
  readonly topic = input<string>();

  protected readonly subjectFilter = new FormControl('', { nonNullable: true });
  private readonly subjectQuery = toSignal(this.subjectFilter.valueChanges, { initialValue: '' });

  protected readonly noteControl = new FormControl('', { nonNullable: true });

  protected readonly filteredSubjects = computed(() => {
    const q = this.subjectQuery().trim().toLowerCase();
    return this.study.activeTree().filter((s) => !q || s.name.toLowerCase().includes(q));
  });

  protected readonly selectedTopicIndex = computed(() => {
    const module = this.study.selectedModule();
    const topic = this.study.selectedTopic();
    if (!module || !topic) {
      return 0;
    }
    return Math.max(
      0,
      module.topics.findIndex((t) => t.id === topic.id),
    );
  });

  constructor() {
    effect(() => {
      if (!this.study.loaded()) {
        return;
      }
      const topicId = Number(this.topic());
      const moduleId = Number(this.module());
      const subjectId = Number(this.subject());
      if (topicId) {
        this.study.selectTopic(topicId);
      } else if (moduleId) {
        this.study.selectModule(moduleId);
      } else if (subjectId) {
        this.study.selectSubject(subjectId);
      }
    });

    effect(() => {
      const topic = this.study.selectedTopic();
      if (topic) {
        untracked(() => {
          this.noteControl.reset(this.progress.noteFor(topic.id));
          this.progress.markViewed(topic.id);
        });
      }
    });
  }

  protected selectSubject(id: number): void {
    this.study.selectSubject(id);
    this.syncQuery();
  }

  protected selectModule(id: number): void {
    this.study.selectModule(id);
    this.syncQuery();
  }

  protected selectTopic(id: number): void {
    this.study.selectTopic(id);
    this.syncQuery();
  }

  protected selectTopicAt(index: number): void {
    const topic = this.study.selectedModule()?.topics[index];
    if (topic) {
      this.selectTopic(topic.id);
    }
  }

  protected toggleComplete(topicId: number): void {
    const done = this.progress.toggleComplete(topicId);
    this.toast.success(done ? 'Topic marked as complete.' : 'Topic marked as incomplete.');
  }

  protected toggleBookmark(topicId: number): void {
    const added = this.progress.toggleBookmark(topicId);
    this.toast.info(added ? 'Topic bookmarked.' : 'Bookmark removed.');
  }

  protected saveNote(topicId: number): void {
    this.progress.saveNote(topicId, this.noteControl.value);
    this.noteControl.markAsPristine();
    this.toast.success('Note saved.');
  }

  protected canStep(delta: -1 | 1): boolean {
    const topics = this.study.selectedModule()?.topics ?? [];
    const index = this.selectedTopicIndex() + delta;
    return index >= 0 && index < topics.length;
  }

  protected stepTopic(delta: -1 | 1): void {
    const topics = this.study.selectedModule()?.topics ?? [];
    const target = topics[this.selectedTopicIndex() + delta];
    if (target) {
      this.selectTopic(target.id);
    }
  }

  private syncQuery(): void {
    void this.router.navigate([], {
      queryParams: {
        subject: this.study.selectedSubject()?.id,
        module: this.study.selectedModule()?.id,
        topic: this.study.selectedTopic()?.id,
      },
      replaceUrl: true,
    });
  }
}
