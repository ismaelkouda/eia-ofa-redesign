import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Career } from '@domain/models/career.model';
import { CareerRepository } from '@domain/services/career.repository';

@Injectable({ providedIn: 'root' })
export class CareerUsecase {
  constructor(private repository: CareerRepository) {}

  getCareer(agentId: string): Observable<Career> {
    // Simule une récupération API
    return this.repository.getCareer(agentId);
  }

  saveCareer(career: Career): Observable<boolean> {
    // Simule un enregistrement API
    return this.repository.saveCareer(career);
  }
} 