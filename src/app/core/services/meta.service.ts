import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseApiService, ApiResponse } from './base-api.service'; // Ajouter ApiResponse
import {  Category } from './course.service';
import { Language } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class MetaService {
  private baseApi = inject(BaseApiService);

  // Récupérer toutes les langues

  getLanguages(): Observable<ApiResponse<Language[]>> {
    return this.baseApi.get<Language[]>('/api/learning/languages/');
  }
  // Récupérer toutes les catégories
  getCategories(): Observable<ApiResponse<Category[]>> {
    return this.baseApi.get<Category[]>('/api/learning/categories/');
  }

  // Récupérer le classement
  getLeaderboard(): Observable<ApiResponse<any[]>> {
    return this.baseApi.get<any[]>('/api/learning/leaderboard/');
  }
}
