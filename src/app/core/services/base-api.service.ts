import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environnements/environnement';

// Interface pour la réponse API standard
export interface ApiResponse<T = any> {
  data?: T;
  message?: string;
  error?: string;
}

// NOUVELLE INTERFACE pour les réponses paginées
export interface PagedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// Interface pour les réponses API avec pagination
export interface ApiPagedResponse<T> {
  data?: PagedResponse<T>;
  message?: string;
  error?: string;
}

@Injectable({
  providedIn: 'root'
})
export class BaseApiService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl;

  public get<T>(endpoint: string, params?: any): Observable<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    const options = { params: this.createParams(params) };

    return this.http.get<T>(url, options).pipe(
      // Transforme la réponse directe en format ApiResponse
      map(response => ({
        data: response
      }))
    );
  }

  public post<T>(endpoint: string, data?: any): Observable<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    return this.http.post<T>(url, data).pipe(
      map(response => ({
        data: response
      }))
    );
  }

  public put<T>(endpoint: string, data?: any): Observable<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    return this.http.put<T>(url, data).pipe(
      map(response => ({
        data: response
      }))
    );
  }

  public patch<T>(endpoint: string, data?: any): Observable<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    return this.http.patch<T>(url, data).pipe(
      map(response => ({
        data: response
      }))
    );
  }

  public delete<T>(endpoint: string): Observable<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    return this.http.delete<T>(url).pipe(
      map(response => ({
        data: response
      }))
    );
  }

  private createParams(params: any): HttpParams {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== null && params[key] !== undefined) {
          httpParams = httpParams.set(key, params[key].toString());
        }
      });
    }
    return httpParams;
  }

  public getHeaders(): HttpHeaders {
    const token = this.getToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    });
  }

  private getToken(): string | null {
    return localStorage.getItem('access_token');
  }
}
