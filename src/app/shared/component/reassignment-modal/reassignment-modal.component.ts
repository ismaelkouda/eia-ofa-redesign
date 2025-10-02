import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { DropdownModule } from 'primeng/dropdown';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { Observable } from 'rxjs';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { NotificationService } from '@core/services/notification.service';
import { ToastManagerService } from '@core/services/toast-manager.service';

@Component({
  selector: 'app-reassignment-modal',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    DropdownModule,
    ButtonModule,
    DialogModule
  ],
  providers: [
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl }
  ],
  template: `
    <p-dialog 
      [(visible)]="visible" 
      [modal]="true" 
      [draggable]="false" 
      [resizable]="false"
      [style]="{width: '500px'}"
      [header]="'Réaffectation des agents' | translate"
      (onHide)="onClose()"
    >
      <div class="reassignment-form">
        <div class="form-group mb-3">
          <label for="nPlusOne" class="form-label">{{ 'Agent N+1' | translate }} *</label>
          <p-dropdown
            id="nPlusOne"
            [(ngModel)]="selectedNPlusOne"
            [options]="nPlusOneOptions || []"
            optionLabel="fullName"
            optionValue="employeeId"
            placeholder="{{ 'Sélectionner un N+1' | translate }}"
            [showClear]="true"
            [loading]="isLoadingNPlusOne"
            [appendTo]="'body'"
            class="w-100"
          >
            <ng-template pTemplate="selectedItem" let-option>
              <div class="flex align-items-center gap-2">
                <div>{{ option.fullName }}</div>
              </div>
            </ng-template>
            <ng-template pTemplate="item" let-option>
              <div class="flex align-items-center gap-2">
                <div>{{ option.fullName }}</div>
              </div>
            </ng-template>
          </p-dropdown>
        </div>

        <div class="form-group mb-3">
          <label for="nPlusTwo" class="form-label">{{ 'Agent N+2' | translate }} *</label>
          <p-dropdown
            id="nPlusTwo"
            [(ngModel)]="selectedNPlusTwo"
            [options]="nPlusTwoOptions || []"
            optionLabel="fullName"
            optionValue="employeeId"
            placeholder="{{ 'Sélectionner un N+2' | translate }}"
            [showClear]="true"
            [loading]="isLoadingNPlusTwo"
            [appendTo]="'body'"
            class="w-100"
          >
            <ng-template pTemplate="selectedItem" let-option>
              <div class="flex align-items-center gap-2">
                <div>{{ option.fullName }}</div>
              </div>
            </ng-template>
            <ng-template pTemplate="item" let-option>
              <div class="flex align-items-center gap-2">
                <div>{{ option.fullName }}</div>
              </div>
            </ng-template>
          </p-dropdown>
        </div>
      </div>

      <ng-template pTemplate="footer">
        <div class="modal-footer-buttons">
          <p-button 
            [label]="'Annuler' | translate" 
            [outlined]="true" 
            (onClick)="onClose()"
            [disabled]="isSubmitting"
          ></p-button>
          <p-button 
            [label]="'Valider' | translate" 
            [styleClass]="'btn-validate'"
            (onClick)="onSubmit()"
            [loading]="isSubmitting"
            [disabled]="!isFormValid()"
          ></p-button>
        </div>
      </ng-template>
    </p-dialog>
  `,
  styles: [`
    .reassignment-form {
      padding: 1rem 0;
    }
    
    .form-label {
      font-weight: 600;
      margin-bottom: 0.5rem;
      color: #495057;
    }
    
    .form-group {
      margin-bottom: 1rem;
    }
    
    .modal-footer-buttons {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
    }
    
    :host ::ng-deep .p-dropdown {
      width: 100%;
    }
    
    :host ::ng-deep .p-dialog .p-dialog-header {
      background: #f8f9fa;
      border-bottom: 1px solid #dee2e6;
    }
    
    :host ::ng-deep .p-dialog .p-dialog-footer {
      background: #f8f9fa;
      border-top: 1px solid #dee2e6;
      padding: 1rem;
    }
    
    :host ::ng-deep .btn-validate {
      background-color: #28a745 !important;
      border-color: #28a745 !important;
      color: white !important;
    }
    
    :host ::ng-deep .btn-validate:hover {
      background-color: #218838 !important;
      border-color: #1e7e34 !important;
    }
    
    :host ::ng-deep .btn-validate:disabled {
      background-color: #6c757d !important;
      border-color: #6c757d !important;
      opacity: 0.65;
    }
  `]
})
export class ReassignmentModalComponent implements OnInit {
  @Input() visible: boolean = false;
  @Input() eiaNumber: string = '';
  @Input() employeeId: string = ''; // Pour le contexte API-variations (contient l'apiNumber)
  @Input() apiEvalNumber: string = ''; // Pour le contexte final-campaign/api et halfway-campaign/api
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() submit = new EventEmitter<any>();
  @Output() close = new EventEmitter<void>();

  selectedNPlusOne: string | null = null;
  selectedNPlusTwo: string | null = null;
  nPlusOneOptions: any[] = [];
  nPlusTwoOptions: any[] = [];
  isLoadingNPlusOne = false;
  isLoadingNPlusTwo = false;
  isSubmitting = false;

  constructor(
    private apiVariations: ApiVariationsUseCases,
    private notificationService: NotificationService,
    private toastManager: ToastManagerService
  ) {}

  ngOnInit() {
    if (this.visible) {
      this.loadCollaborators();
    }
  }

  ngOnChanges() {
    if (this.visible) {
      this.loadCollaborators();
    }
  }

  loadCollaborators() {
    this.isLoadingNPlusOne = true;
    this.isLoadingNPlusTwo = true;

    // Charger les collaborateurs N+1
    this.apiVariations.getMyStructureCollaborators(1).subscribe({
      next: (response: any) => {
        // Extraire les données selon la structure de l'API
        let data = response?.data?.data?.data || response?.data?.data || response?.data || response || [];
        if (!Array.isArray(data)) {
          console.warn('N+1 data is not an array:', data);
          data = [];
        }
        this.nPlusOneOptions = data;
        this.isLoadingNPlusOne = false;
      },
      error: (error: any) => {
        console.error('Error loading N+1 collaborators:', error);
        this.notificationService.error('Erreur lors du chargement des collaborateurs N+1');
        this.nPlusOneOptions = [];
        this.isLoadingNPlusOne = false;
      }
    });

    // Charger les collaborateurs N+2
    this.apiVariations.getMyStructureCollaborators(1).subscribe({
      next: (response: any) => {
        // Extraire les données selon la structure de l'API
        let data = response?.data?.data?.data || response?.data?.data || response?.data || response || [];
        if (!Array.isArray(data)) {
          console.warn('N+2 data is not an array:', data);
          data = [];
        }
        this.nPlusTwoOptions = data;
        this.isLoadingNPlusTwo = false;
      },
      error: (error: any) => {
        console.error('Error loading N+2 collaborators:', error);
        this.notificationService.error('Erreur lors du chargement des collaborateurs N+2');
        this.nPlusTwoOptions = [];
        this.isLoadingNPlusTwo = false;
      }
    });
  }

  isFormValid(): boolean {
    return !!(this.selectedNPlusOne && this.selectedNPlusTwo);
  }

  onSubmit() {
    if (!this.isFormValid()) {
      this.toastManager.showToast({
        message: 'Veuillez sélectionner un N+1 et un N+2',
        type: 'warning',
        context: 'reassignment-validation'
      });
      return;
    }

    this.isSubmitting = true;

    // Déterminer le contexte et construire le payload approprié
    let payload: any;
    let apiCall: Observable<any>;

    if (this.apiEvalNumber) {
      // Contexte final-campaign/api ou halfway-campaign/api
      payload = {
        apiEvalNumber: this.apiEvalNumber,
        nPlusOneId: this.selectedNPlusOne!,
        nPlusTwoId: this.selectedNPlusTwo!
      };
      apiCall = this.apiVariations.updateApiHierarchicalAttachment(payload);
    } else if (this.employeeId) {
      // Contexte API-variations
      payload = {
        apiNumber: this.employeeId,
        nPlusOneId: this.selectedNPlusOne!,
        nPlusTwoId: this.selectedNPlusTwo!
      };
      apiCall = this.apiVariations.updateHierarchicalAttachment(payload);
    } else {
      // Contexte EIA
      payload = {
        eiaNumber: this.eiaNumber,
        nPlusOneId: this.selectedNPlusOne!,
        nPlusTwoId: this.selectedNPlusTwo!
      };
      apiCall = this.apiVariations.hierarchicalAttachment(payload);
    }

    apiCall.subscribe({
      next: (response) => {
        this.toastManager.showToast({
          message: 'Réaffectation effectuée avec succès',
          type: 'success',
          context: 'reassignment-success'
        });
        this.submit.emit(payload);
        this.resetForm();
        this.onClose();
        this.isSubmitting = false;
      },
      error: (error) => {
        console.error('Reassignment error:', error);
        this.toastManager.showToast({
          message: 'Erreur lors de la réaffectation',
          type: 'error',
          context: 'reassignment-error'
        });
        this.isSubmitting = false;
      }
    });
  }

  onClose() {
    this.visible = false;
    this.visibleChange.emit(false);
    this.close.emit();
    this.resetForm();
  }

  private resetForm() {
    this.selectedNPlusOne = null;
    this.selectedNPlusTwo = null;
  }
} 