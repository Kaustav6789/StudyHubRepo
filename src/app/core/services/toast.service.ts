import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

/** Toast notifications. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly snackBar = inject(MatSnackBar);

  success(message: string): void {
    this.open(message, 'toast-success', 3000);
  }

  error(message: string): void {
    this.open(message, 'toast-error', 5000);
  }

  info(message: string): void {
    this.open(message, '', 3000);
  }

  private open(message: string, panelClass: string, duration: number): void {
    this.snackBar.open(message, 'Dismiss', {
      duration,
      panelClass: panelClass || undefined,
      horizontalPosition: 'end',
      verticalPosition: 'bottom',
    });
  }
}

export function errorMessage(err: unknown, fallback = 'Something went wrong.'): string {
  return err instanceof Error && err.message ? err.message : fallback;
}
