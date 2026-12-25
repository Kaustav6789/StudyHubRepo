import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRouteSnapshot, NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';

interface Crumb {
  label: string;
  url: string;
}

/** Builds breadcrumbs from the `breadcrumb` entry in each route's `data`. */
@Component({
  selector: 'app-breadcrumb',
  imports: [RouterLink, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (crumbs().length > 1) {
      <nav class="breadcrumb" aria-label="Breadcrumb">
        @for (crumb of crumbs(); track crumb.url; let last = $last) {
          @if (last) {
            <span class="current" aria-current="page">{{ crumb.label }}</span>
          } @else {
            <a [routerLink]="crumb.url">{{ crumb.label }}</a>
            <mat-icon>chevron_right</mat-icon>
          }
        }
      </nav>
    }
  `,
  styles: `
    .breadcrumb {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 4px;
      padding: 8px 24px 0;
      font: var(--mat-sys-body-medium);
      color: var(--mat-sys-on-surface-variant);
    }

    a {
      color: var(--mat-sys-primary);
      text-decoration: none;
    }

    a:hover {
      text-decoration: underline;
    }

    mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .current {
      color: var(--mat-sys-on-surface);
      font-weight: 500;
    }
  `,
})
export class BreadcrumbComponent {
  private readonly router = inject(Router);
  protected readonly crumbs = signal<Crumb[]>([]);

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.crumbs.set(this.build(this.router.routerState.snapshot.root)));
  }

  private build(root: ActivatedRouteSnapshot): Crumb[] {
    const crumbs: Crumb[] = [];
    const segments: string[] = [];
    let route: ActivatedRouteSnapshot | null = root;

    while (route) {
      for (const seg of route.url) {
        segments.push(seg.path);
      }
      const label = route.data['breadcrumb'] as string | undefined;
      if (label && (!crumbs.length || crumbs.at(-1)?.label !== label)) {
        crumbs.push({ label, url: '/' + segments.join('/') });
      }
      route = route.firstChild;
    }

    return crumbs;
  }
}
