import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

export interface StatisticsSummary {
  sectors: number;
  employees: number;
  competencies: number;
  openPositions: number;
  evaluationsFilled: number;
  pendingEvaluations: number;
  contractsGenerated: number;
  trainingInProgress: number;
  lastUpdated: Date;
}

@Injectable({
  providedIn: 'root',
})
export class StatisticsService {
  private apiUrl = `/statistics`;

  constructor(private http: HttpClient) {}

  /**
   * Récupère les statistiques globales du tableau de bord
   */
  getDashboardStatistics(): Observable<StatisticsSummary> {
    return this.http.get<StatisticsSummary>(`${this.apiUrl}/dashboard`).pipe(
      map((response) => ({
        ...response,
        lastUpdated: new Date(response.lastUpdated),
      })),
      catchError(
        this.handleError<StatisticsSummary>('getDashboardStatistics', this.getMockStatistics()),
      ),
    );
  }

  /**
   * Gère les erreurs HTTP
   */
  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      console.error(`${operation} failed: ${error.message}`);
      // On retourne un résultat par défaut pour que l'application continue de fonctionner
      return of(result as T);
    };
  }

  /**
   * Retourne des statistiques de test en cas d'erreur ou pour le développement
   */
  private getMockStatistics(): StatisticsSummary {
    return {
      sectors: 12,
      employees: 243,
      competencies: 78,
      openPositions: 15,
      evaluationsFilled: 186,
      pendingEvaluations: 57,
      contractsGenerated: 35,
      trainingInProgress: 23,
      lastUpdated: new Date(),
    };
  }
}
