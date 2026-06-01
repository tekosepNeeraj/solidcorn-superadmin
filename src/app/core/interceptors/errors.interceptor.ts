import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { MessageService } from 'primeng/api';
import { AuthService } from '../services/auth/auth.service';

// export const errorInterceptor: HttpInterceptorFn = (req, next) => {
//   const router = inject(Router);
//   const snackBar = inject(MessageService);
//   const _authService=inject(AuthService)

//   return next(req).pipe(
//     catchError((error) => {
//        const message =error?.error?.message || 'Session expired. Please login again';
//       if (error.status === 401) {
//         snackBar.add({
//           severity: 'error',
//           summary: 'Error',
//           detail: message,
//         });
//         _authService.logOut();
//       } else {
//         snackBar.add({
//           severity: 'error',
//           summary: 'Unauthorized',
//           detail: message,
//         });
//       }
//       return throwError(() => error);
//     })
//   );
// };

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const snackBar = inject(MessageService);
  const authService = inject(AuthService);

  return next(req).pipe(
    catchError((error) => {
      const message =
        error?.error?.message ||
        'Session expired or server not responding. Please login again';

      if (error.status === 401) {
        snackBar.add({
          severity: 'error',
          summary: 'Session Expired',
          detail: message,
        });

        authService.logOut();
      } else if (error.status === 403) {
        snackBar.add({
          severity: 'error',
          summary: 'Access Denied',
          detail: message,
        });

        authService.logOut();
      } else if (error.status === 0) {
        snackBar.add({
          severity: 'error',
          summary: 'Server Error',
          detail: 'Server not responding. Please login again.',
        });

        // Agar token exist karta hai to logout kara do
        if (authService.isAuthenticated()) {
          authService.logOut();
        }
      } else {
        snackBar.add({
          severity: 'error',
          summary: 'Error',
          detail: message,
        });
      }

      return throwError(() => error);
    })
  );
};

