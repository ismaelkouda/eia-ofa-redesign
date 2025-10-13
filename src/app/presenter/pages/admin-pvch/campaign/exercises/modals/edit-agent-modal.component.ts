import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { NotificationService } from '@core/services/notification.service';
import { ExercisesService } from '../services/exercises.service';
import { AgentsService } from '@pages/admin-pvch/agent-repository/agents/services/agents.service';
import { debounceTime, distinctUntilChanged, Subject, takeUntil } from 'rxjs';
import { DropdownModule } from 'primeng/dropdown';

@Component({
  selector: 'app-edit-agent-modal',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputTextModule,
        DropdownModule,
    ButtonModule,
  ],
  template: `
    <div class="modal-header">
      <h4 class="modal-title">Modifier la date de fin de la campagne</h4>
      <button type="button" class="btn-close" aria-label="Close" (click)="onCancel()"></button>
    </div>
    
    <div class="modal-body">
      <form [formGroup]="form">
        <div class="row mb-3">
          <div class="col-12">
            <label class="form-label">Campagne</label>
            <input
              type="text"
              class="form-control form-control-lg"
              [value]="agentName"
              readonly
              [style.background-color]="'#f8f9fa'"
            />
          </div>
        </div>

        <div class="row mb-3">

          <div class="col-md-6">
            <label for="nPlusOne" class="form-label">N+1 <span class="text-danger">*</span></label>
            <p-dropdown id="nPlusOne" formControlName="nPlusOne" [options]="employees"
              optionLabel="fullName" optionValue="employeeId" placeholder="Sélectionnez N+1" class="w-100"
              [class.is-invalid]="nPlus1Control?.invalid && nPlus1Control?.touched"></p-dropdown>
            <div class="invalid-feedback" *ngIf="nPlus1Control?.invalid && nPlus1Control?.touched">
              <span *ngIf="nPlus1Control?.errors?.['required']">Le N+1 est obligatoire</span>
            </div>
          </div>

          <div class="col-md-6">
            <label for="nPlusTwo" class="form-label">N+2 <span class="text-danger">*</span></label>
            <p-dropdown id="nPlusTwo" formControlName="nPlusTwo" [options]="employees"
              optionLabel="fullName" optionValue="employeeId" placeholder="Sélectionnez N+2" class="w-100"
              [class.is-invalid]="nPlus2Control?.invalid && nPlus2Control?.touched"></p-dropdown>
            <div class="invalid-feedback" *ngIf="nPlus2Control?.invalid && nPlus2Control?.touched">
              <span *ngIf="nPlus2Control?.errors?.['required']">Le N+2 est obligatoire</span>
            </div>
          </div>

        </div>


        <div class="row mb-3">

          <div class="col-md-6">
            <label for="directorId" class="form-label">Directeur <span class="text-danger">*</span></label>
            <p-dropdown id="directorId" formControlName="directorId" [options]="directors"
              optionLabel="fullName" optionValue="employeeId" placeholder="Sélectionnez le directeur"
              class="w-100" [class.is-invalid]="directorId?.invalid && directorId?.touched"></p-dropdown>
            <div class="invalid-feedback" *ngIf="directorId?.invalid && directorId?.touched">
              <span *ngIf="directorId?.errors?.['required']">Le directeur est obligatoire</span>
            </div>
          </div>

          <div class="col-md-6">
            <label for="respoStruct" class="form-label">Respo Structure <span class="text-danger">*</span></label>
            <p-dropdown id="respoStruct" formControlName="respoStruct"
              [options]="structureManagers" optionLabel="fullName" optionValue="employeeId"
              placeholder="Sélectionnez le responsable" class="w-100"
              [class.is-invalid]="respoStruct?.invalid && respoStruct?.touched"></p-dropdown>
            <div class="invalid-feedback" *ngIf="respoStruct?.invalid && respoStruct?.touched">
              <span *ngIf="respoStruct?.errors?.['required']">Le responsable est obligatoire</span>
            </div>
          </div>
        </div>
        
        <div class="row mb-3">
          <div class="col-md-6">
            <label for="startDate" class="form-label">Date début</label>
            <input
              type="date"
              class="form-control form-control-lg"
              [value]="agentStartDate"
              readonly
              [style.background-color]="'#f8f9fa'"
            />
          </div>
          
          <div class="col-md-6">
            <label for="endDate" class="form-label">Date fin *</label>
            <input
              type="date"
              class="form-control form-control-lg"
              id="endDate"
              formControlName="endDate"
              [min]="agentStartDate"
              (change)="validateDateRange()"
            />
            <div class="invalid-feedback" *ngIf="form.get('endDate')?.invalid && form.get('endDate')?.touched">
              <span *ngIf="form.get('endDate')?.hasError('required')">La date de fin est requise</span>
              <span *ngIf="form.get('endDate')?.hasError('min')">La date de fin doit être postérieure à la date de début</span>
            </div>
          </div>
        </div>

        <div class="alert alert-info">
          <i class="pi pi-info-circle me-2"></i>
          <strong>Information :</strong> Seule la date de fin peut être modifiée pour cette campagne.
        </div>
      </form>
    </div>
    
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary" (click)="onCancel()">
        Annuler
      </button>
      <button 
        type="button" 
        class="btn btn-primary" 
        (click)="onSave()"
        [disabled]="form.invalid || isSaving"
      >
        <span *ngIf="isSaving" class="spinner-border spinner-border-sm me-1"></span>
        Modifier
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
    
    .btn-primary {
      background-color: #007bff;
      border-color: #007bff;
    }
    
    .btn-primary:hover {
      background-color: #0056b3;
      border-color: #0056b3;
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
  `]
})
export class EditAgentModalComponent implements OnInit {
  @Input() agentId!: string;
  @Input() agentLabel!: string;
  @Input() agentDescription!: string;
  @Input() agentName!: string;
  @Input() agentStartDate!: string;
  @Input() agentEndDate!: string;
  directors: any[] = [];
  structureManagers: any[] = [];
  employees: any[] = [];
  private readonly destroy$ = new Subject<void>();

  form!: FormGroup;
  isSaving = false;

  constructor(
    private formBuilder: FormBuilder,
    public activeModal: NgbActiveModal,
    private exercisesService: ExercisesService,
    private notificationService: NotificationService,
    private agentsService: AgentsService,
  ) { }

  ngOnInit(): void {
    this.initForm();

    this.agentsService.fetchDirectors();
    this.agentsService.directors$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.directors = data ?? [];
      });
    this.setupStructureManagers();
    this.agentsService.structureManagers$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.structureManagers = data ?? [];
      });
    this.agentsService.fetchEmployees();
    this.agentsService.employees$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.employees = data ?? [];
      });
  }

  initForm(): void {
    this.form = this.formBuilder.group({
      name: [this.agentLabel, Validators.required],
      description: [this.agentDescription, Validators.required],
      endDate: [this.agentEndDate, Validators.required],
      nPlusOne: ['', [Validators.required]],
      nPlusTwo: ['', [Validators.required]],
      employeeId: ['', [Validators.required]],
      directorId: ['', [Validators.required]],
      respoStruct: ['', [Validators.required]],
    });
  }

  private setupStructureManagers(): void {
    this.form.get('directorId')?.valueChanges
      .pipe(
        debounceTime(300),
        takeUntil(this.destroy$),
        distinctUntilChanged((prev, curr) => prev === curr)
      )
      .subscribe((directorId: any) => {
        this.agentsService.fetchStructureManagers(directorId);
      });
  }
  get employeeId() { return this.form.get('employeeId'); }
  get directorId() { return this.form.get('directorId'); }
  get respoStruct() { return this.form.get('respoStruct'); }
  get nPlus1Control() { return this.form.get('nPlusOne'); }
  get nPlus2Control() { return this.form.get('nPlusTwo'); }

  validateDateRange(): void {
    const endDate = this.form.get('endDate')?.value;

    if (endDate && this.agentStartDate && endDate <= this.agentStartDate) {
      this.form.get('endDate')?.setErrors({ min: true });
    } else {
      this.form.get('endDate')?.setErrors(null);
    }
  }

  onSave(): void {
    if (this.form.valid) {
      this.isSaving = true;
      const payload = { ...this.form.value, startDate: this.agentStartDate };
      this.exercisesService.UpdateAgent(payload).subscribe({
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
          this.isSaving = false;
        }
      });
    } else {
      // Marquer le champ comme touché pour afficher les erreurs
      this.form.get('endDate')?.markAsTouched();
    }
  }

  onCancel(): void {
    this.activeModal.dismiss();
  }
}
