import { Provider } from '@angular/core';
import { AuthRepository } from './auth.repository';
import { MockAuthRepository } from './mock/mock-auth.repository';
import { MockStudyRepository } from './mock/mock-study.repository';
import { MockUserRepository } from './mock/mock-user.repository';
import { StudyRepository } from './study.repository';
import { UserRepository } from './user.repository';

/**
 * Single place that binds repository contracts to implementations.
 *
 * TODO(API): replace the `Mock*` classes with `Http*` implementations (and add
 * `provideHttpClient()`) to go live.
 */
export function provideRepositories(): Provider[] {
  return [
    { provide: AuthRepository, useExisting: MockAuthRepository },
    { provide: StudyRepository, useExisting: MockStudyRepository },
    { provide: UserRepository, useExisting: MockUserRepository },
  ];
}
