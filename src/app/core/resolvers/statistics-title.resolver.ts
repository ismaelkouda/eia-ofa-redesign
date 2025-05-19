import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class StatisticsTitleResolver implements Resolve<string> {
  resolve(): string {
    return 'Tableau de bord – HrValue centralise l’évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.';
  }
}
