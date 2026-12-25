import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Shimmering placeholder shown while data loads. */
@Component({
  selector: 'app-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (line of lines(); track $index) {
      <div class="skeleton" [style.height]="height()" [style.width]="$last && count() > 1 ? '65%' : '100%'"></div>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .skeleton {
      border-radius: 8px;
      background: linear-gradient(
        90deg,
        var(--mat-sys-surface-container) 25%,
        var(--mat-sys-surface-container-highest) 50%,
        var(--mat-sys-surface-container) 75%
      );
      background-size: 200% 100%;
      animation: shimmer 1.4s infinite linear;
    }

    @keyframes shimmer {
      from {
        background-position: 200% 0;
      }
      to {
        background-position: -200% 0;
      }
    }
  `,
})
export class SkeletonComponent {
  readonly count = input<number>(3);
  readonly height = input<string>('18px');

  protected readonly lines = () => Array.from({ length: this.count() });
}
