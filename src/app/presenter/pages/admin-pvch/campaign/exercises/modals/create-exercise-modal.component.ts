import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Status } from '@core/constants/status.enum';

@Component({
  selector: 'app-create-exercise-modal',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputTextModule,
    ButtonModule,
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
              [min]="today.toISOString().split('T')[0]"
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
              [min]="today.toISOString().split('T')[0]"
              (change)="validateDateRange()"
            />
            <div class="invalid-feedback" *ngIf="form.get('endDate')?.invalid && form.get('endDate')?.touched">
              <span *ngIf="form.get('endDate')?.hasError('required')">La date de fin est requise</span>
              <span *ngIf="form.get('endDate')?.hasError('min')">La date ne peut pas être antérieure à aujourd'hui</span>
              <span *ngIf="form.get('endDate')?.hasError('invalidDateRange')">La date de fin doit être postérieure à la date de début</span>
            </div>
          </div>
        </div>

        <div class="alert alert-info">
          <i class="pi pi-info-circle me-2"></i>
          <strong>Information :</strong> Cet exercice sera créé avec les 4 campagnes par défaut :
          <ul class="mb-0 mt-2">
            <li>EIA à Mi-Parcours</li>
            <li>API à Mi-Parcours</li>
            <li>EIA Finale</li>
            <li>API Finale</li>
          </ul>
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
    :host {
      display: block;
    }
    
    .modal-header {
      background-color: #f8f9fa;
      border-bottom: 1px solid #dee2e6;
      padding: 1.5rem 2rem;
    }
    
    .modal-title {
      color: #333;
      font-weight: 600;
      font-size: 1.25rem;
      margin: 0;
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
      border-radius: 6px;
      border: 1px solid #ced4da;
      transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
    }
    
    .form-control:focus {
      border-color: #80bdff;
      outline: 0;
      box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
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
      max-height: 70vh;
      overflow-y: auto;
    }

    .modal-footer {
      padding: 1.5rem 2rem;
      border-top: 1px solid #dee2e6;
      background-color: #f8f9fa;
    }

    .btn {
      font-size: 1rem;
      padding: 0.75rem 1.5rem;
      font-weight: 500;
      border-radius: 6px;
      transition: all 0.2s ease;
    }
    
    .btn-success {
      background-color: #28a745;
      border-color: #28a745;
    }
    
    .btn-success:hover {
      background-color: #218838;
      border-color: #1e7e34;
      transform: translateY(-1px);
    }
    
    .btn-secondary {
      background-color: #6c757d;
      border-color: #6c757d;
    }
    
    .btn-secondary:hover {
      background-color: #5a6268;
      border-color: #545b62;
      transform: translateY(-1px);
    }

    .alert {
      border-radius: 8px;
      border: none;
      margin-top: 1rem;
    }

    .alert-info {
      background-color: #d1ecf1;
      color: #0c5460;
      border-left: 4px solid #17a2b8;
    }

    .pi-info-circle {
      color: #17a2b8;
    }

    ul {
      padding-left: 1.5rem;
      margin-bottom: 0;
    }

    li {
      margin-bottom: 0.25rem;
    }
  `]
})
export class CreateExerciseModalComponent implements OnInit {
  @Input() form!: FormGroup;
  
  today = new Date();
  isSaving = false;

  constructor(
    private activeModal: NgbActiveModal,
    private formBuilder: FormBuilder
  ) {}

  ngOnInit(): void {
    // Initialiser l'année courante
    this.form.patchValue({
      year: new Date().getFullYear()
    });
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
