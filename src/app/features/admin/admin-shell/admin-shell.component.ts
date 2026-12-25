import { BreakpointObserver } from '@angular/cdk/layout';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';

@Component({
  selector: 'app-admin-shell',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatSidenavModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-shell.component.html',
  styleUrl: './admin-shell.component.scss',
})
export class AdminShellComponent {
  protected readonly isMobile = toSignal(
    inject(BreakpointObserver)
      .observe('(max-width: 900px)')
      .pipe(map((r) => r.matches)),
    { initialValue: false },
  );

  protected readonly links = [
    { label: 'Dashboard', icon: 'dashboard', url: '/admin/dashboard' },
    { label: 'Subjects', icon: 'menu_book', url: '/admin/subjects' },
    { label: 'Modules', icon: 'folder', url: '/admin/modules' },
    { label: 'Topics', icon: 'article', url: '/admin/topics' },
    { label: 'Users', icon: 'group', url: '/admin/users' },
    { label: 'Audit Logs', icon: 'history', url: '/admin/audit-logs' },
  ];
}
