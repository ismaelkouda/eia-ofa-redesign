import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ExercisesService } from '../services/exercises.service';
import { NotificationService } from '@core/services/notification.service';

@Component({
  selector: 'app-create-campaign-modal',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputTextModule,
    ButtonModule,
    DropdownModule,
  ],
  template: `
    <div class="modal-header">
      <h4 class="modal-title">Créer une nouvelle campagne [{{exerciseYear}}]</h4>
      <button type="button" class="btn-close" aria-label="Close" (click)="onCancel()"></button>
    </div>
    
    <div class="modal-body">
      <form [formGroup]="form">
                 <div class="row">
           <div class="col-md-6 mb-3">
             <label for="name" class="form-label">Nom de la campagne *</label>
             <input
               type="text"
               class="form-control form-control-lg"
               id="name"
               formControlName="name"
               placeholder="Ex: EIA à Mi-Parcours 2024"
             />
             <div class="invalid-feedback" *ngIf="form.get('name')?.invalid && form.get('name')?.touched">
               Le nom de la campagne est requis
             </div>
           </div>
           
           <div class="col-md-6 mb-3">
             <label for="year" class="form-label">Année *</label>
             <input
               type="number"
               class="form-control form-control-lg"
               id="performanceYear"
               formControlName="performanceYear"
               readonly
               [style.background-color]="'#f8f9fa'"
             />
           </div>
         </div>

         

        <div class="row mb-3">

          <div class="col-md-6">
            <label for="category" class="form-label">Categorie *</label>
            <p-dropdown id="category" formControlName="category"
                [options]="categories" optionLabel="label" optionValue="code"
                placeholder="Choisir une catégorie" class="w-100"
                [class.is-invalid]="form.get('category')?.invalid && form.get('category')?.touched">
            </p-dropdown>
            <div class="invalid-feedback" *ngIf="form.get('category')?.invalid && form.get('category')?.touched">
              <span *ngIf="form.get('category')?.errors?.['required']">Le categorie est obligatoire</span>
            </div>
          </div>

          <div class="col-md-6">
            <label for="type" class="form-label">Type *</label>
            <p-dropdown id="type" formControlName="type"
                [options]="types" optionLabel="label" optionValue="code"
                placeholder="Choisir une catégorie" class="w-100"
                [class.is-invalid]="form.get('type')?.invalid && form.get('type')?.touched">
            </p-dropdown>
            <div class="invalid-feedback" *ngIf="form.get('type')?.invalid && form.get('type')?.touched">
              <span *ngIf="form.get('type')?.errors?.['required']">Le type est obligatoire</span>
            </div>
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

         <div class="row">
          <div class="col-12 mb-3">
            <label for="description" class="form-label">Description *</label>
            <input
              type="text"
              class="form-control form-control-lg"
              id="description"
              formControlName="description"
              placeholder="Ex: Exercice EIA 2024"
            />
            <div class="invalid-feedback" *ngIf="form.get('description')?.invalid && form.get('description')?.touched">
              Description est requis
            </div>
          </div>
        </div>

        <div class="alert alert-info">
          <i class="pi pi-info-circle me-2"></i>
          <strong>Information :</strong> Cette campagne sera créée pour l'exercice : <strong>{{ exerciseYear }}</strong> avec le statut <strong>En attente</strong> par défaut.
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
        Créer la campagne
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

    ::ng-deep .p-dropdown {
      width: 100%;
    }

    ::ng-deep .p-dropdown .p-inputtext {
      width: 100%;
      font-size: 1rem;
      padding: 0.75rem 1rem;
      border-radius: 6px;
      border: 1px solid #ced4da;
      transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
    }
  `]
})
export class CreateCampaignModalComponent implements OnInit {
  @Input() exerciseYear!: number;

  form!: FormGroup;
  isSaving = false;
  today = new Date();

  categories: any[] = [{ code : 'api', label: 'API' }, { code : 'eia', label: 'EIA' }];
  types: any[] = [
    {
      code: 'declinaison-api',
      label: 'Declinaison API'
    },
    {
      code: 'mi-parcours',
      label: 'EIA Mi-Parcours'
    },
    {
      code: 'finale',
      label: 'Finale'
    }
  ];

  constructor(
    private formBuilder: FormBuilder,
    public activeModal: NgbActiveModal,
    private exercisesService: ExercisesService,
    private notificationService: NotificationService,
  ) { }

  ngOnInit(): void {
    this.initForm();
  }

  initForm(): void {
    this.form = this.formBuilder.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      category: ['', Validators.required],
      type: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      performanceYear: [this.exerciseYear, Validators.required]
    });
  }

  validateDateRange(): void {
    const startDate = this.form.get('startDate')?.value;
    const endDate = this.form.get('endDate')?.value;

    if (startDate && endDate && startDate > endDate) {
      this.form.get('endDate')?.setErrors({ invalidDateRange: true });
    } else {
      this.form.get('endDate')?.setErrors(null);
    }
  }

  onSave(): void {
    if (this.form.valid) {
      this.isSaving = true;
      const payload = { ...this.form.value }
      this.exercisesService.storeCampaign(payload).subscribe({
        next: (result: any) => {
          if (result.error === false) {
            this.notificationService.success(result.message);
            this.form.reset();
            this.activeModal.close({ success: true, data: payload });
            this.isSaving = false;

          }
        },
        error: (err: any) => {
          console.error('Erreur de requête', err);
        }
      });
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
