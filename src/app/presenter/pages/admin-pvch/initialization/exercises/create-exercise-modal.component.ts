import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { Status } from '@core/constants/status.enum';

@Component({
  selector: 'app-create-exercise-modal',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputTextModule,
    ButtonModule
  ],
  template: `
    <div class="modal-header">
      <h4 class="modal-title">Créer un nouvel exercice</h4>
      <button type="button" class="btn-close" aria-label="Close" (click)="onCancel()"></button>
    </div>
    
    <div class="modal-body">
      <form [formGroup]="form">
        <div class="row">
          <div class="col-12 mb-3">
            <label for="label" class="form-label">Libellé *</label>
            <input
              type="text"
              class="form-control form-control-lg"
              id="label"
              formControlName="label"
              placeholder="Ex: Exercice EIA 2024"
            />
            <div class="invalid-feedback" *ngIf="form.get('label')?.invalid && form.get('label')?.touched">
              Le libellé est requis
            </div>
          </div>
        </div>
        
        <div class="row">
          <div class="col-12 mb-3">
            <label for="year" class="form-label">Année *</label>
            <input
              type="number"
              class="form-control form-control-lg"
              id="year"
              formControlName="year"
              readonly
              [style.background-color]="'#f8f9fa'"
            />
          </div>
        </div>
        
        <div class="row">
          <div class="col-md-6 mb-3">
            <label for="startDate" class="form-label">Date début *</label>
            <input
              type="date"
              class="form-control form-control-lg"
              id="startDate"
              formControlName="startDate"
              [min]="today"
              (change)="validateDateRange()"
            />
            <div class="invalid-feedback" *ngIf="form.get('startDate')?.invalid && form.get('startDate')?.touched">
              <span *ngIf="form.get('startDate')?.hasError('required')">La date de début est requise</span>
              <span *ngIf="form.get('startDate')?.hasError('min')">La date ne peut pas être antérieure à aujourd'hui</span>
            </div>
          </div>
          
          <div class="col-md-6 mb-3">
            <label for="endDate" class="form-label">Date fin *</label>
            <input
              type="date"
              class="form-control form-control-lg"
              id="endDate"
              formControlName="endDate"
              [min]="today"
              (change)="validateDateRange()"
            />
            <div class="invalid-feedback" *ngIf="form.get('endDate')?.invalid && form.get('endDate')?.touched">
              <span *ngIf="form.get('endDate')?.hasError('required')">La date de fin est requise</span>
              <span *ngIf="form.get('endDate')?.hasError('min')">La date ne peut pas être antérieure à aujourd'hui</span>
              <span *ngIf="form.get('endDate')?.hasError('invalidDateRange')">La date de fin doit être postérieure à la date de début</span>
            </div>
          </div>
        </div>
      </form>
    </div>
    
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary" (click)="onCancel()">
        Annuler
      </button>
      <button 
        type="button" 
        class="btn btn-success" 
        (click)="onSave()"
        [disabled]="form.invalid || isSaving"
      >
        <span *ngIf="isSaving" class="spinner-border spinner-border-sm me-1"></span>
        Créer l'exercice
      </button>
    </div>
  `,
  styles: [`
    .modal-header {
      background-color: #f8f9fa;
      border-bottom: 1px solid #dee2e6;
    }
    
    .modal-title {
      color: #333;
      font-weight: 600;
      font-size: 1.25rem;
    }
    
    .form-label {
      font-weight: 600;
      color: #495057;
      font-size: 1rem;
      margin-bottom: 0.5rem;
    }
    
    .form-control {
      font-size: 1rem;
      padding: 0.75rem 1rem;
    }
    
    .form-control-lg {
      font-size: 1.1rem;
      padding: 0.875rem 1.25rem;
    }
    
    .form-control:read-only {
      background-color: #f8f9fa;
      cursor: not-allowed;
    }
    
    .invalid-feedback {
      display: block;
      color: #dc3545;
      font-size: 0.875rem;
      margin-top: 0.25rem;
    }

    .modal-body {
      padding: 2rem;
    }

    .modal-footer {
      padding: 1.5rem 2rem;
      border-top: 1px solid #dee2e6;
    }

    .btn {
      font-size: 1rem;
      padding: 0.75rem 1.5rem;
      font-weight: 500;
    }
  `]
})
export class CreateExerciseModalComponent implements OnInit {
  @Input() form!: FormGroup;
  isSaving = false;
  today = new Date().toISOString().split('T')[0]; // Format YYYY-MM-DD pour HTML5

  constructor(public activeModal: NgbActiveModal) {}

  ngOnInit(): void {
    // Ajouter les validations personnalisées
    this.setupDateValidations();
  }

  private setupDateValidations(): void {
    const startDateControl = this.form.get('startDate');
    const endDateControl = this.form.get('endDate');

    if (startDateControl && endDateControl) {
      // Validation pour la date de fin
      endDateControl.valueChanges.subscribe(() => {
        this.validateDateRange();
      });

      // Validation pour la date de début
      startDateControl.valueChanges.subscribe(() => {
        this.validateDateRange();
      });
    }
  }

  public validateDateRange(): void {
    const startDate = this.form.get('startDate')?.value;
    const endDate = this.form.get('endDate')?.value;

    if (startDate && endDate) {
      if (new Date(endDate) <= new Date(startDate)) {
        this.form.get('endDate')?.setErrors({ invalidDateRange: true });
      } else {
        this.form.get('endDate')?.setErrors(null);
      }
    }
  }

  onSave(): void {
    if (this.form.valid) {
      this.isSaving = true;
      
      // TODO: Appel API pour créer l'exercice avec les 4 campagnes par défaut
      const exerciseData = {
        ...this.form.value,
        campaigns: [
          {
            name: 'EIA à Mi-Parcours',
            startDate: this.form.value.startDate,
            endDate: this.form.value.endDate,
            year: this.form.value.year,
            status: Status.PENDING
          },
          {
            name: 'API à Mi-Parcours',
            startDate: this.form.value.startDate,
            endDate: this.form.value.endDate,
            year: this.form.value.year,
            status: Status.PENDING
          },
          {
            name: 'EIA Finale',
            startDate: this.form.value.startDate,
            endDate: this.form.value.endDate,
            year: this.form.value.year,
            status: Status.PENDING
          },
          {
            name: 'API Finale',
            startDate: this.form.value.startDate,
            endDate: this.form.value.endDate,
            year: this.form.value.year,
            status: Status.PENDING
          }
        ]
      };
      
      setTimeout(() => {
        this.isSaving = false;
        this.activeModal.close({ success: true, data: exerciseData });
      }, 1000);
    } else {
      // Marquer tous les champs comme touchés pour afficher les erreurs
      Object.keys(this.form.controls).forEach(key => {
        const control = this.form.get(key);
        control?.markAsTouched();
      });
    }
  }

  onCancel(): void {
    this.activeModal.dismiss();
  }
} 