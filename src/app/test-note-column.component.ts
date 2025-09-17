import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ObjectivesTableComponent } from './presenter/pages/admin/agent/api-variations/sir-objectives/ui/objectives-table/objectives-table.component';

@Component({
  selector: 'app-test-note-column',
  standalone: true,
  imports: [CommonModule, ObjectivesTableComponent],
  template: `
    <div class="container mt-4">
      <h3>Test de la colonne Note</h3>
      
      <div class="row mb-4">
        <div class="col-md-12">
          <h5>Mode Évaluation (avec colonne Note)</h5>
          <app-objectives-table
            [employee]="testEmployee"
            [title]="'Test Mode Évaluation'"
            [tab]="'api'"
            [selectedCategory]="testCategory"
            [contextType]="'evaluation'"
            [hidePlannedLegend]="false"
            [isSimulationMode]="false"
            [currentMode]="'view'"
          >
          </app-objectives-table>
        </div>
      </div>
      
      <div class="row mb-4">
        <div class="col-md-12">
          <h5>Mode Déclinaison (sans colonne Note)</h5>
          <app-objectives-table
            [employee]="testEmployee"
            [title]="'Test Mode Déclinaison'"
            [tab]="'api'"
            [selectedCategory]="testCategory"
            [contextType]="'declination'"
            [hidePlannedLegend]="false"
            [isSimulationMode]="false"
            [currentMode]="'view'"
          >
          </app-objectives-table>
        </div>
      </div>
      
      <div class="alert alert-info">
        <h6>Instructions de test :</h6>
        <ul>
          <li>Le premier tableau (Mode Évaluation + onglet API) devrait afficher une colonne "Note"</li>
          <li>Le second tableau (Mode Déclinaison) ne devrait PAS afficher la colonne "Note"</li>
          <li>La colonne Note ne s'affiche que dans l'onglet "MON API" ou en auto-évaluation</li>
          <li>La colonne Note ne s'affiche PAS dans l'onglet "Objectifs entité"</li>
          <li>La colonne Note devrait afficher la valeur de <code>note.name</code> pour chaque objectif</li>
          <li>Les notes longues devraient être tronquées avec "..." et afficher un tooltip au survol</li>
          <li>Le tooltip devrait montrer le texte complet de la note</li>
        </ul>
      </div>
    </div>
  `,
  styles: [`
    .container {
      max-width: 1200px;
    }
  `]
})
export class TestNoteColumnComponent {
  testEmployee = {
    employeeId: 'TEST001',
    fullName: 'Test Employee',
    email: 'test@example.com'
  };

  testCategory = {
    id: 1,
    name: 'Test Category',
    libelle: 'Test Category'
  };
}
