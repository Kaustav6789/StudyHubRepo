import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { ProgressService } from '../../../core/services/progress.service';
import { StudyStateService } from '../../../core/services/study-state.service';
import { ToastService } from '../../../core/services/toast.service';
import { ConfirmService } from '../../../shared/components/confirm-dialog/confirm.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';

@Component({
  selector: 'app-progress',
  imports: [
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatExpansionModule,
    MatIconModule,
    MatProgressBarModule,
    EmptyStateComponent,
    SkeletonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './progress.component.html',
  styleUrl: './progress.component.scss',
})
export class ProgressComponent {
  protected readonly study = inject(StudyStateService);
  protected readonly progress = inject(ProgressService);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);

  protected reset(): void {
    this.confirm
      .confirm({
        title: 'Reset progress?',
        message: 'All of your completed topics will be marked incomplete. Notes and bookmarks are kept.',
        confirmText: 'Reset',
        destructive: true,
      })
      .subscribe((ok) => {
        if (ok) {
          this.progress.resetProgress();
          this.toast.success('Progress reset.');
        }
      });
  }
}
