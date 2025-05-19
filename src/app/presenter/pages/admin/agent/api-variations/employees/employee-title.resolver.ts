import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class EmployeeTitleResolver implements Resolve<string> {
  resolve(route: ActivatedRouteSnapshot): string {
    const type = route.paramMap.get('type');
    switch (type) {
      case 'n1':
        return "Mes N-1 - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.";
      case 'n2':
        return "Mes N-2 - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.";
      case 'all-my-collaborators':
        return "Tous mes collaborateurs - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.";
      default:
        return "Moi - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.";
    }
  }
}
