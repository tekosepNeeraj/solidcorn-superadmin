import { inject } from '@angular/core';
import { CanActivateChildFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth/auth.service';

export const authGuard: CanActivateChildFn = (_route, state) => {
  const _router = inject(Router);
  const _authservice = inject(AuthService);

  return _authservice.isLoggedIn$.pipe(
    map((isLoggedIn: boolean) => {
      if (!isLoggedIn) {
       return  _router.createUrlTree(['/sign-in']);
      } else {
        return true;
      }
    })
  );
};

