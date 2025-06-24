import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Career } from '../../../domain/models/career.model';
import { CareerRepository } from '../../../domain/services/career.repository';

@Injectable({ providedIn: 'root' })
export class CareerRepositoryImpl extends CareerRepository {
  getCareer(agentId: string): Observable<Career> {
    return of({
      id: 'career-1',
      agentId,
      answers: [
        { question: 'Comment vous sentez-vous, dans votre poste actuel ?', answer: '' },
        { question: 'Quelle est de façon réaliste, votre projection professionnelle dans 2 ans, 3 ans, 5 ans ?', answer: '' },
        { question: 'Vous souhaitez évoluer vers quel (s) type (s) de poste ? A quel horizon ?', answer: '' },
        { question: 'Quels sont les moyens individuels que vous comptez mettre en œuvre pour atteindre votre projection professionnelle ?', answer: '' },
      ]
    });
  }

  saveCareer(career: Career): Observable<boolean> {
    // Simule un succès
    return of(true);
  }
} 