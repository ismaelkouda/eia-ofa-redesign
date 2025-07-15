import { Component, Input, OnInit, Output, EventEmitter, DoCheck } from '@angular/core';
import { CompetenceEvaluationUseCase } from '@application/use-cases/competences/competence-evaluation.usecase';
import { FormsModule } from '@angular/forms';
import { EmptyDataComponent } from '@presenter/components/empty-data/empty-data.component';
import { SkillLevel, EvaluationSkill } from '@domain/models/competence.model';

@Component({
  selector: 'app-eia-competences',
    template: `
    <div class="competences-header">
      <div class="competences-title">EVALUATION DES COMPETENCES REQUISES DU POSTE</div>
      @if (showFetchButton && !isViewOnly) {
        <button class="competences-fetch-btn" (click)="fetchCompetences()">
          <i class="pi pi-refresh me-2"></i>Récupérer les données
        </button>
      }
    </div>
    @if (isLoading) {
      <div class="skeleton-loader">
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
            @for (item of [1,2,3,4,5]; track item) {
              <tr>
                <td><div class="skeleton-item skeleton-number"></div></td>
                <td><div class="skeleton-item skeleton-code"></div></td>
                <td><div class="skeleton-item skeleton-text"></div></td>
                <td><div class="skeleton-item skeleton-level"></div></td>
                <td><div class="skeleton-item skeleton-select"></div></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    } @else {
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
            @for (comp of competences; track comp.requiredLevel.requiredLevelId) {
              <tr>
                <td class="readonly">{{ competences.indexOf(comp) + 1 }}</td>
                <td class="readonly">{{ comp.requiredLevel.skillCode }}</td>
                <td class="readonly">{{ comp.requiredLevel.skillLabel }}</td>
                <td class="readonly">{{ comp.requiredLevel.requiredLevelLabel }}</td>
                <td>
                  @if (competenceLevels.length > 0) {
                    <select class="competence-select" 
                            [(ngModel)]="comp.realLevelCode"
                            [disabled]="isViewOnly">
                      <option value="" disabled>Sélectionner un niveau</option>
                      @for (level of competenceLevels; track level.id) {
                        <option [value]="level.code">{{ level.name }}</option>
                      }
                    </select>
                  }
                </td>
              </tr>
            }
          }
        </tbody>
      </table>
    }
  `,
  styleUrls: ['./eia-competences.component.scss'],
  standalone: true,
  imports: [FormsModule, EmptyDataComponent]
})
export class EiaCompetencesComponent implements OnInit, DoCheck {
  @Input() competences: EvaluationSkill[] = [];
  @Input() showFetchButton: boolean = true;
  @Input() isLoading: boolean = false;
  @Input() eiaNumber: string = '';
  @Input() typeSheet: string = 'normal';
  @Input() isViewOnly: boolean = false; // Nouvelle propriété pour le mode visualisation
  competenceLevels: SkillLevel[] = [];
  @Output() selectionChange = new EventEmitter<boolean>();

  constructor(
    private competenceEvaluationUseCase: CompetenceEvaluationUseCase
  ) {}

  ngOnInit() {
    this.fetchCompetenceLevels();
  }

  ngDoCheck() {
    this.selectionChange.emit(this.allSelected());
  }

  fetchCompetenceLevels() {
    this.competenceEvaluationUseCase.getSkillLevels().subscribe((levels: SkillLevel[]) => {
      this.competenceLevels = levels;
    });
  }

  fetchCompetences() {
    // Désactiver la récupération en mode visualisation
    if (this.isViewOnly) {
      return;
    }
    if (!this.eiaNumber) {
      return;
    }
    this.competenceEvaluationUseCase.getEvaluationSkills(this.eiaNumber, this.typeSheet).subscribe({
      next: (response) => {
        this.competences = response;
      },
      error: (error) => {
      }
    });
  }

  allSelected(): boolean {
    return this.competences.length > 0 && this.competences.every(c => c.realLevelCode && c.realLevelCode.trim() !== '');
  }

  saveCompetences() {
    // Simulate sending data to server
    console.log('Compétences à enregistrer:', this.competences);
    // You can call a usecase here if needed
  }
} 