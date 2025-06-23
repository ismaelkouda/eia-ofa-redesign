import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-eia-competences',
  template: `
    <div class="competences-header">
      <div class="competences-title">EVALUATION DES COMPETENCES REQUISES</div>
      <button class="competences-fetch-btn" (click)="fetchCompetences()">Récupérer les données</button>
    </div>
    <table class="competences-table">
      <thead>
        <tr>
          <th>#</th>
          <th>Code</th>
          <th>Intitulé</th>
          <th>Niveau maîtrise requis</th>
          <th>Niveau réel maîtrise</th>
        </tr>
      </thead>
      <tbody>
        @if (!competences || competences.length === 0) {
          <tr>
            <td colspan="5" class="text-center">Aucun élément trouvé</td>
          </tr>
        }
        @for (comp of competences; track comp.code) {
          <tr>
            <td>{{ competences.indexOf(comp) + 1 }}</td>
            <td>{{ comp.code }}</td>
            <td>{{ comp.intitule }}</td>
            <td>{{ comp.niveauRequis }}</td>
            <td>{{ comp.niveauReel }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
  styleUrls: ['./eia-competences.component.scss'],
  standalone: true
})
export class EiaCompetencesComponent {
  @Input() competences: any[] = [];
  fetchCompetences() {
    // TODO: Implémenter la récupération des données
    console.log('Récupérer les données de compétences');
  }
} 