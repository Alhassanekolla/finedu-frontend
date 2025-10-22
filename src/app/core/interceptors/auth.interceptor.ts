import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, filter, take, switchMap } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';
// Version fonctionnelle pour Angular 16+
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);

  // Clone la requête et ajoute le header Authorization si un token existe
  const authReq = addTokenToRequest(req, authService.getToken());

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && authService.getToken()) {
        return handle401Error(authReq, next, authService);
      }
      return throwError(() => error);
    })
  );
};

// Helper pour ajouter le token à la requête
function addTokenToRequest(req: HttpRequest<unknown>, token: string | null): HttpRequest<unknown> {
  if (token) {
    return req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }
  return req;
}

// Gestion des erreurs 401 (token expiré)
function handle401Error(
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
  authService: AuthService
): Observable<any> {
  // Pour le hackathon, on va simplifier - en production tu voudrais gérer le refresh token
  console.warn('Token expiré, déconnexion...');
  authService.logout().subscribe();
  return throwError(() => new Error('Session expirée'));

  // Si tu veux implémenter le refresh token plus tard :
  /*
  return authService.refreshToken().pipe(
    switchMap((response: any) => {
      const newToken = response.data?.access;
      if (newToken) {
        localStorage.setItem('access_token', newToken);
        const newReq = addTokenToRequest(req, newToken);
        return next(newReq);
      }
      authService.logout();
      return throwError(() => new Error('Refresh token failed'));
    }),
    catchError((error) => {
      authService.logout();
      return throwError(() => error);
    })
  );
  */
}
