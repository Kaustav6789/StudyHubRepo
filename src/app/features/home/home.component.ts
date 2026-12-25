import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { StudyStateService } from '../../core/services/study-state.service';
import { SkeletonComponent } from '../../shared/components/skeleton/skeleton.component';

@Component({
  selector: 'app-home',
  imports: [RouterLink, MatButtonModule, MatCardModule, MatIconModule, SkeletonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  protected readonly auth = inject(AuthService);
  protected readonly study = inject(StudyStateService);

  protected readonly features = [
    {
      icon: 'account_tree',
      title: 'Structured curriculum',
      description: 'Browse subjects, modules and topics laid out in a clear three-level hierarchy.',
    },
    {
      icon: 'task_alt',
      title: 'Track progress',
      description: 'Mark topics complete and watch your completion rates grow across every subject.',
    },
    {
      icon: 'bookmark',
      title: 'Bookmarks & notes',
      description: 'Save the lessons you want to revisit and keep personal notes alongside each topic.',
    },
  ];
}
