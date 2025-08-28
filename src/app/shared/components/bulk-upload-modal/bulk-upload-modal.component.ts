import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';

export interface BulkUploadConfig {
  title: string;
  fileTypes: string[];
  templateUrl?: string;
  instructions?: string;
  acceptExtensions?: string;
}

@Component({
  selector: 'app-bulk-upload-modal',
  standalone: true,
  imports: [CommonModule, DialogModule, ButtonModule],
  template: `
    <p-dialog
      [(visible)]="visible"
      [modal]="true"
      [draggable]="false"
      [resizable]="false"
      [style]="{width: '650px'}"
      [breakpoints]="{ '960px': '75vw', '641px': '90vw', '400px': '95vw' }"
      [header]="config.title"
      (onHide)="onClose()"
    >
      <!-- Section Fichier -->
      <div class="file-section mb-3">
        <div class="section-header mb-3 p-3 bg-light rounded border">
          <div class="d-flex align-items-center">
            <i class="pi pi-file-excel text-success me-3" style="font-size: 1.5rem;"></i>
            <div>
              <h5 class="mb-1 fw-bold text-dark">Fichier à importer</h5>
              <small class="text-muted">Sélectionnez le fichier Excel ou CSV à importer</small>
            </div>
          </div>
        </div>
        
        <div class="template-download mb-3 p-3 bg-primary bg-opacity-10 rounded border border-primary" *ngIf="config.templateUrl">
          <div class="d-flex align-items-center justify-content-between">
            <div>
              <h6 class="mb-1 fw-bold text-primary">Télécharger le modèle</h6>
              <small class="text-muted">Format Excel (.xlsx) ou CSV (.csv)</small>
            </div>
            <a [href]="config.templateUrl" class="btn btn-primary btn-sm" download>
              <i class="pi pi-download me-2"></i>
              Télécharger
            </a>
          </div>
        </div>

        <div class="file-upload-area p-3 border-2 border-dashed rounded-3 text-center" 
             [class.border-success]="selectedFile"
             [class.border-primary]="!selectedFile"
             [class.bg-success]="selectedFile"
             [class.bg-light]="!selectedFile"
             (click)="fileInput.click()"
             style="cursor: pointer; min-height: 120px; display: flex; align-items: center; justify-content: center;">
          <div class="upload-content">
            <i class="pi pi-cloud-upload mb-2" 
               [class.text-success]="selectedFile"
               [class.text-primary]="!selectedFile"
               style="font-size: 2.5rem; display: block;"></i>
            
            <div class="mb-2">
              <div class="fw-bold fs-6" *ngIf="selectedFile" style="color: #198754;">{{ fileName }}</div>
              <div class="text-muted small" *ngIf="!selectedFile">
                Cliquez pour sélectionner un fichier
              </div>
            </div>
            
            <button class="btn btn-outline-primary">
              <i class="pi pi-folder-open me-2"></i>
              Parcourir les fichiers
            </button>
          </div>
        </div>
        
        <input 
          #fileInput
          type="file" 
          class="d-none" 
          (change)="onFileSelect($event)"
          [accept]="config.acceptExtensions || '.xlsx,.xls,.csv'">
      </div>

      <!-- Section Informations -->
      <div class="info-section p-3 bg-info bg-opacity-10 rounded-3 border border-info" *ngIf="config.instructions">
        <div class="d-flex align-items-start">
          <i class="pi pi-info-circle text-info me-3 mt-1" style="font-size: 1.3rem;"></i>
          <div>
            <h6 class="mb-2 fw-bold text-info">Instructions importantes :</h6>
            <p class="mb-0 text-dark small" style="line-height: 1.5;" [innerHTML]="config.instructions"></p>
          </div>
        </div>
      </div>

      <ng-template pTemplate="footer">
        <div class="d-flex justify-content-end gap-3">
          <button class="btn btn-outline-secondary" (click)="onClose()">
            <i class="pi pi-times me-2"></i>
            Annuler
          </button>
          <button class="btn btn-success" 
                  [disabled]="!selectedFile"
                  (click)="onUpload()">
            <i class="pi pi-check me-2"></i>
            Importer
          </button>
        </div>
      </ng-template>
    </p-dialog>
  `,
  styleUrls: ['./bulk-upload-modal.component.scss']
})
export class BulkUploadModalComponent {
  @Input() visible = false;
  @Input() config: BulkUploadConfig = {
    title: 'Importer en masse',
    fileTypes: ['.xlsx', '.xls', '.csv'],
    instructions: 'Assurez-vous que votre fichier respecte le format du modèle téléchargé. <strong>Les colonnes doivent être dans l\'ordre exact</strong> et contenir toutes les informations requises.'
  };

  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() fileSelected = new EventEmitter<File>();
  @Output() upload = new EventEmitter<File>();

  selectedFile: File | null = null;
  fileName = 'Aucun fichier choisi';

  onClose(): void {
    this.visible = false;
    this.visibleChange.emit(false);
    this.selectedFile = null;
    this.fileName = 'Aucun fichier choisi';
  }

  onFileSelect(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      this.fileName = file.name;
      this.fileSelected.emit(file);
    }
  }

  onUpload(): void {
    if (this.selectedFile) {
      this.upload.emit(this.selectedFile);
    }
  }
}
