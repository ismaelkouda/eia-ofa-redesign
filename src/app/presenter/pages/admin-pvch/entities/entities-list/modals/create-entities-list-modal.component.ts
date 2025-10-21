import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { EntitiesListService } from '../services/entities-list.service';
import { NotificationService } from '@core/services/notification.service';
import { AgentsService } from '@pages/admin-pvch/agent-repository/agents/services/agents.service';
import { Subject, takeUntil } from 'rxjs';
import { DropdownModule } from 'primeng/dropdown';

@Component({
  selector: 'app-create-entities-list-modal',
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
      <h4 class="modal-title">Créer un nouvel entité</h4>
      <button type="button" class="btn-close" aria-label="Close" (click)="onCancel()"></button>
    </div>
    
    <div class="modal-body">
      <form [formGroup]="form">
        <div class="row">
          <div class="col-6 mb-3">
            <label for="managerId" class="form-label fw-bold">
                <i class="pi pi-users me-2 text-primary"></i>
                Agents *
              </label>
            <p-dropdown id="managerId" formControlName="managerId" [options]="agents"
              optionLabel="fullName" optionValue="employeeId" placeholder="Sélectionnez l'agent" class="w-100"
              [class.is-invalid]="form.get('managerId')?.invalid && form.get('managerId')?.touched">
            </p-dropdown>
            <div class="invalid-feedback" *ngIf="form.get('managerId')?.invalid">
              <span *ngIf="form.get('managerId')?.errors?.['required']">L'agent est obligatoire</span>
            </div>
          </div>
          <div class="col-6 mb-3">
            <label for="direction" class="form-label">Direction *</label>
            <input
              type="text"
              class="form-control form-control-lg"
              id="direction"
              formControlName="direction"
              placeholder="Ex: Azerty123"
            />
            <div class="invalid-feedback" *ngIf="form.get('direction')?.invalid && form.get('direction')?.touched">
              Code est requis
            </div>
          </div>
        </div>

        <div class="row">
          <div class="col-6 mb-3">
            <label for="code" class="form-label">Code *</label>
            <input
              type="text"
              class="form-control form-control-lg"
              id="code"
              formControlName="code"
              placeholder="Ex: Azerty123"
            />
            <div class="invalid-feedback" *ngIf="form.get('code')?.invalid && form.get('code')?.touched">
              Code est requis
            </div>
          </div>
          <div class="col-6 mb-3">
            <label for="name" class="form-label">Nom *</label>
            <input
              type="text"
              class="form-control form-control-lg"
              id="name"
              formControlName="name"
              placeholder="Ex: Azerty123"
            />
            <div class="invalid-feedback" *ngIf="form.get('name')?.invalid && form.get('name')?.touched">
              Nom est requis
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
export class CreateEntitiesListModalComponent implements OnInit {
  form!: FormGroup;

  today = new Date();
  isSaving = false;

  agents: any[] = [];

  private readonly destroy$ = new Subject<void>();
  constructor(
    private activeModal: NgbActiveModal,
    private formBuilder: FormBuilder,
    private entitiesListService: EntitiesListService,
    private notificationService: NotificationService,
    private agentsService: AgentsService,
  ) { }

  ngOnInit(): void {
    this.initForm();
    this.agentsService.fetchEmployees();
    this.agentsService.employees$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.agents = data ?? [];
      });
  }

  private initForm(): void {
    this.form = this.formBuilder.group({
      managerId: ['', Validators.required],
      name: ['', Validators.required],
      description: ['', Validators.required],
      code: ['', Validators.required],
      direction: ['', Validators.required],
    });
  }

  onSave(): void {
    if (this.form.valid) {
      this.isSaving = true;
      const payload = this.form.value;
      // this.entitiesListService.storeEntitiesList(payload).subscribe({
      //   next: (result: any) => {
      //     if (result.error === false) {
      //       this.notificationService.success(result.message);
      //       this.form.reset();
      //       this.activeModal.close({ success: true, data: payload });
      //       this.isSaving = false;
      //     }
      //   },
      //   error: (err: any) => {
      //     console.error('Erreur de requête', err);
      //     this.isSaving = false;
      //   },
      //   complete: () => {
      //     this.isSaving = false;
      //   }
      // });
    } else {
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
