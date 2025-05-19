import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class SirObjectivesTitleResolver implements Resolve<string> {
  resolve(): string {
    return 'Objectifs SIR 2025 – Suivez, évaluez et pilotez vos objectifs stratégiques avec clarté.';
  }
}
