import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { SearchResult, StudyStateService } from '../../../core/services/study-state.service';
import { ThemeService } from '../../../core/services/theme.service';

interface NavLink {
  label: string;
  icon: string;
  url: string;
}

@Component({
  selector: 'app-header',
  imports: [
    DatePipe,
    ReactiveFormsModule,
    RouterLink,
    RouterLinkActive,
    MatAutocompleteModule,
    MatBadgeModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatMenuModule,
    MatTooltipModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  protected readonly auth = inject(AuthService);
  protected readonly theme = inject(ThemeService);
  protected readonly notifications = inject(NotificationService);
  private readonly study = inject(StudyStateService);
  private readonly router = inject(Router);

  protected readonly searchControl = new FormControl('', { nonNullable: true });
  private readonly searchQuery = toSignal(this.searchControl.valueChanges, { initialValue: '' });

  protected readonly searchResults = computed(() => this.study.search(this.searchQuery()));

  protected readonly initials = computed(() => {
    const name = this.auth.currentUser()?.fullName ?? '';
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('');
  });

  protected readonly navLinks = computed<NavLink[]>(() => {
    const links: NavLink[] = [
      { label: 'Dashboard', icon: 'dashboard', url: '/dashboard' },
      { label: 'Subjects', icon: 'menu_book', url: '/study' },
      { label: 'Progress', icon: 'insights', url: '/progress' },
    ];
    if (this.auth.currentRole() === 'Admin') {
      links.push({ label: 'Admin', icon: 'admin_panel_settings', url: '/admin/dashboard' });
    }
    return links;
  });

  protected readonly displayResult = (result: SearchResult | string | null): string =>
    typeof result === 'string' ? result : (result?.label ?? '');

  protected openResult(result: SearchResult): void {
    this.searchControl.setValue('');
    void this.router.navigate(['/study'], {
      queryParams: { subject: result.subjectId, module: result.moduleId, topic: result.topicId },
    });
  }

  protected submitSearch(): void {
    const first = this.searchResults()[0];
    if (first) {
      this.openResult(first);
    }
  }
}
