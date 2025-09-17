import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { JournalEntry } from '../../models/journal-entry.model';

@Injectable({
  providedIn: 'root'
})
export abstract class ReportingRepository {
  abstract getObjectiveJournal(objectiveCode: string): Observable<JournalEntry[]>;
  abstract getEmployeeJournal(apiNumber: string): Observable<JournalEntry[]>;
  abstract getApiAchievementsDashboard(): Observable<any>;
  abstract getGlobalEvaluationsSynthesis(): Observable<any>;
  abstract getApiGlobalSynthesis(apiNumber: string, typeEvaluation: string): Observable<any>;
}

@Injectable({
  providedIn: 'root'
})
export class ReportingService {
  constructor() {}
} 