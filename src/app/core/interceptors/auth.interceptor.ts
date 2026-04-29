import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpStatusCode
} from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

const AUTH_WHITELIST_URLS = [
  '/api/login'
];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const toastService = inject(ToastService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);
  const token = authService.getToken();

  const shouldAttachToken =
    Boolean(token) && !AUTH_WHITELIST_URLS.some((url) => req.url.includes(url));

  const requestWithAuth = shouldAttachToken
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      })
    : req;

  return next(requestWithAuth).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        (error.status === HttpStatusCode.Unauthorized ||
          error.status === HttpStatusCode.Forbidden)
      ) {
        authService.logout();
        toastService.error('Your session has expired. Please log in again.');

        if (isPlatformBrowser(platformId) && !router.url.startsWith('/login')) {
          void router.navigate(['/login'], {
            queryParams: {
              returnUrl: router.url
            }
          });
        }
      }

      return throwError(() => error);
    })
  );
};
