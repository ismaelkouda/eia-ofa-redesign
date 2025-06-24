import { Component, Input, OnInit, Output, EventEmitter, DoCheck } from '@angular/core';
import { CompetenceUsecase } from '@application/use-cases/competences/competence.usecase';
import { FormsModule } from '@angular/forms';
import { EmptyDataComponent } from '@presenter/components/empty-data/empty-data.component';

@Component({
  selector: 'app-eia-competences',
  template: `
    <div class="competences-header">
      <div class="competences-title">EVALUATION DES COMPETENCES REQUISES DU POSTE</div>
      <button class="competences-fetch-btn" (click)="fetchCompetences()">
        <i class="pi pi-refresh me-2"></i>Récupérer les données
      </button>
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
            <td colspan="5" class="text-center"><app-empty-data></app-empty-data></td>
          </tr>
        } @else {
          @for (comp of competences; track comp.code) {
            <tr>
              <td class="readonly">{{ competences.indexOf(comp) + 1 }}</td>
              <td class="readonly">{{ comp.code }}</td>
              <td class="readonly">{{ comp.intitule }}</td>
              <td class="readonly">{{ comp.niveauRequis }}</td>
              <td>
                @if (competenceLevels.length > 0) {
                  <select class="competence-select" [(ngModel)]="comp.niveauReel">
                    @for (level of competenceLevels; track level) {
                      <option [value]="level">{{ level }}</option>
                    }
                  </select>
                }
              </td>
            </tr>
          }
        }
      </tbody>
    </table>
  `,
  styleUrls: ['./eia-competences.component.scss'],
  standalone: true,
  imports: [FormsModule, EmptyDataComponent]
})
export class EiaCompetencesComponent implements OnInit, DoCheck {
  @Input() competences: any[] = [];
  competenceLevels: string[] = [];
  @Output() selectionChange = new EventEmitter<boolean>();

  constructor(
    private competenceUsecase: CompetenceUsecase
  ) {}

  ngOnInit() {
    this.fetchCompetenceLevels();
    this.fetchCompetences();
  }

  ngDoCheck() {
    this.selectionChange.emit(this.allSelected());
  }

  fetchCompetenceLevels() {
    this.competenceUsecase.getCompetenceLevels().subscribe((levels: string[]) => {
      this.competenceLevels = levels;
    });
  }

  fetchCompetences() {
    this.competenceUsecase.getCompetences().subscribe((comps: any[]) => {
      this.competences = comps;
    });
  }

  allSelected(): boolean {
    return this.competences.length > 0 && this.competences.every(c => !!c.niveauReel);
  }

  saveCompetences() {
    // Simulate sending data to server
    console.log('Compétences à enregistrer:', this.competences);
    // You can call a usecase here if needed
  }
} 