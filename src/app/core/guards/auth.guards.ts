import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Role } from '../models';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

/** Requires a signed-in user; otherwise redirects to /login and remembers the requested URL. */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isAuthenticated() ? true : router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

/** Requires one of the roles listed in `route.data['roles']`. Unauthenticated users are sent to /login. */
export const roleGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  }
  const allowed = (route.data['roles'] as Role[] | undefined) ?? [];
  const role = auth.currentRole();
  if (role && allowed.includes(role)) {
    return true;
  }
  inject(ToastService).error('You do not have permission to access that page.');
  return router.createUrlTree([auth.homeForRole(role)]);
};

/** Keeps signed-in users away from the login/signup screens. */
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isAuthenticated() ? router.createUrlTree([auth.homeForRole(auth.currentRole())]) : true;
};
