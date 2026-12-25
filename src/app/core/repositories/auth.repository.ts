import { Observable } from 'rxjs';
import { AuthSession, Credentials, SignUpRequest } from '../models';

/**
 * Contract for authentication data access.
 *
 * Swap the provider in `repositories.providers.ts` to move from mock data to a REST API.
 */
export abstract class AuthRepository {
  /** TODO(API): POST /api/auth/login */
  abstract login(credentials: Credentials): Observable<AuthSession>;

  /** TODO(API): POST /api/auth/register */
  abstract register(request: SignUpRequest): Observable<AuthSession>;

  /** TODO(API): POST /api/auth/forgot-password */
  abstract requestPasswordReset(email: string): Observable<void>;
}
