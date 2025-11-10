
import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

export const canActivateAuth: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.token();
  if (!token) { router.navigateByUrl('/login'); return false; }
  const roles = route.data?.['roles'] as string[] | undefined;
  if (!auth.hasAny(roles)) { router.navigateByUrl('/dashboard'); return false; }
  return true;
};
