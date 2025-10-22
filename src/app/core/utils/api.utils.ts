// Fonctions utilitaires pour les appels API

import { ApiResponse } from "../services";

export function handleApiError(error: any): string {
  if (error.error?.error) {
    return error.error.error;
  }

  if (error.error?.message) {
    return error.error.message;
  }

  if (error.status === 0) {
    return 'Impossible de contacter le serveur. Vérifiez votre connexion.';
  }

  if (error.status === 401) {
    return 'Session expirée. Veuillez vous reconnecter.';
  }

  if (error.status === 500) {
    return 'Erreur interne du serveur. Veuillez réessayer plus tard.';
  }

  return 'Une erreur est survenue. Veuillez réessayer.';
}

export function extractApiData<T>(response: any): T | null {
  return response.data || null;
}

export function createQueryParams(params: { [key: string]: any }): string {
  const searchParams = new URLSearchParams();

  Object.keys(params).forEach(key => {
    if (params[key] !== null && params[key] !== undefined) {
      searchParams.append(key, params[key].toString());
    }
  });

  return searchParams.toString();
}

// ... autres fonctions ...

// Helper pour extraire les données de la réponse API
export function extractData<T>(response: ApiResponse<T>): T | null {
  return response.data || null;
}

// Helper pour gérer les erreurs API
export function handleApiResponse<T>(
  response: ApiResponse<T>,
  onSuccess: (data: T) => void,
  onError?: (error: string) => void
): void {
  if (response.data) {
    onSuccess(response.data);
  } else if (response.error && onError) {
    onError(response.error);
  } else if (onError) {
    onError('Une erreur inconnue est survenue');
  }
}

