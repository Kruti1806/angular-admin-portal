import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

const AUTH_TOKEN_KEY = 'admin_portal_token';
const LOGIN_API_URL = 'https://reqres.in/api/login';

interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  token: string;
}

interface ReqresErrorResponse {
  error?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  constructor(
    private readonly http: HttpClient,
    @Inject(PLATFORM_ID) private readonly platformId: object
  ) {}

  isAuthenticated(): boolean {
    return Boolean(this.getToken());
  }

  getToken(): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    return localStorage.getItem(AUTH_TOKEN_KEY);
  }

  login(email: string, password: string): Observable<string> {
    const payload: LoginRequest = { email, password };
    const requestOptions = environment.reqresApiKey
      ? {
          headers: {
            'x-api-key': environment.reqresApiKey
          }
        }
      : {};

    return this.http.post<LoginResponse>(LOGIN_API_URL, payload, requestOptions).pipe(
      map((response) => {
        if (!response?.token) {
          throw new Error('Token not received from authentication server.');
        }

        this.setToken(response.token);
        return response.token;
      }),
      catchError((error: unknown) => {
        if (error instanceof Error && !(error instanceof HttpErrorResponse)) {
          return throwError(() => error);
        }

        const httpError = error as HttpErrorResponse;
        const apiMessage = (httpError.error as ReqresErrorResponse | null)?.error;
        if (apiMessage === 'missing_api_key') {
          return throwError(
            () =>
              new Error(
                'ReqRes API key is missing. Set reqresApiKey in environment files from https://app.reqres.in/api-keys.'
              )
          );
        }

        const message =
          apiMessage ||
          (httpError.status === 0
            ? 'Unable to connect to server. Please check your internet connection.'
            : 'Login failed. Please verify your email and password.');

        return throwError(() => new Error(message));
      })
    );
  }

  logout(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    localStorage.removeItem(AUTH_TOKEN_KEY);
  }

  private setToken(token: string): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    localStorage.setItem(AUTH_TOKEN_KEY, token);
  }
}
