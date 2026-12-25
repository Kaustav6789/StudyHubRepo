import { Injectable, signal } from '@angular/core';
import { User } from '../models';

/** Holds the authenticated user. Kept separate from AuthService so services can read it without cycles. */
@Injectable({ providedIn: 'root' })
export class SessionStore {
  readonly user = signal<User | null>(null);
}
