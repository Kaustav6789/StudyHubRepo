import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { ACTION_ICONS } from '../../../core/constants/ui.constants';
import { AuditAction } from '../../../core/models';
import { ActivityService } from '../../../core/services/activity.service';
import { StudyStateService } from '../../../core/services/study-state.service';
import { UserStateService } from '../../../core/services/user-state.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';

interface BarRow {
  label: string;
  count: number;
  percent: number;
}

@Component({
  selector: 'app-admin-dashboard',
  imports: [
    DatePipe,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressBarModule,
    EmptyStateComponent,
    SkeletonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class AdminDashboardComponent implements OnInit {
  protected readonly study = inject(StudyStateService);
  protected readonly users = inject(UserStateService);
  protected readonly activity = inject(ActivityService);
  protected readonly icons = ACTION_ICONS;

  protected readonly subjectBars = computed<BarRow[]>(() => {
    const nodes = this.study.tree();
    const counts = nodes.map((s) => ({
      label: s.name,
      count: s.modules.reduce((sum, m) => sum + m.topics.length, 0),
    }));
    const max = Math.max(1, ...counts.map((c) => c.count));
    return counts.map((c) => ({ ...c, percent: Math.round((c.count / max) * 100) }));
  });

  protected readonly activityBars = computed<BarRow[]>(() => {
    const counts = this.activity.actionCounts();
    const entries: [AuditAction, string][] = [
      ['VIEW', 'Topics viewed'],
      ['COMPLETE', 'Topics completed'],
      ['BOOKMARK', 'Bookmarks toggled'],
      ['NOTE', 'Notes saved'],
      ['LOGIN', 'Sign-ins'],
    ];
    const max = Math.max(1, ...entries.map(([action]) => counts.get(action) ?? 0));
    return entries.map(([action, label]) => {
      const count = counts.get(action) ?? 0;
      return { label, count, percent: Math.round((count / max) * 100) };
    });
  });

  ngOnInit(): void {
    this.users.load();
  }
}
