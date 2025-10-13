import { Component, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-bulk-evaluation-compact-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-overlay" (click)="onCancel()">
      <div class="modal-container" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3 class="modal-title">{{ modalTitle }}</h3>
          <button class="close-btn" (click)="onCancel()">
            <i class="pi pi-times"></i>
          </button>
        </div>
        
        <div class="modal-body">
          <div class="form-group">
            <label class="form-label">
              <i class="pi pi-comment"></i>
              Commentaire
            </label>
            <textarea 
              class="form-control textarea-no-resize" 
              [(ngModel)]="completedComment"
              placeholder="Saisir un commentaire..."
              rows="2"
              maxlength="500">
            </textarea>
            <div class="char-counter">{{ completedComment.length }}/500</div>
          </div>

          <div class="form-group">
            <label class="form-label">
              <i class="pi pi-file"></i>
              Pièce jointe
            </label>
            <div class="file-upload-area" (click)="fileInput.click()" [class.has-file]="selectedFile">
              <input #fileInput type="file" (change)="onFileChange($event)" accept=".pdf,.doc,.docx" style="display: none;">
              <div *ngIf="!selectedFile" class="upload-placeholder">
                <i class="pi pi-cloud-upload"></i>
                <span>Cliquer pour sélectionner un fichier</span>
                <small>Formats acceptés: PDF, DOC, DOCX</small>
              </div>
              <div *ngIf="selectedFile" class="file-selected">
                <i class="pi pi-file"></i>
                <span>{{ selectedFile.name }}</span>
                <button type="button" class="remove-file" (click)="removeFile($event)">
                  <i class="pi pi-times"></i>
                </button>
              </div>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">
              <i class="pi pi-info-circle"></i>
              Commentaire pour la pièce jointe
              <span *ngIf="selectedFile" class="required-asterisk">*</span>
            </label>
            <textarea 
              class="form-control textarea-no-resize" 
              [(ngModel)]="completedJustificationComment"
              placeholder="Saisir un commentaire ..."
              rows="2"
              maxlength="500">
            </textarea>
            <div class="char-counter">{{ completedJustificationComment.length }}/500</div>
            <div *ngIf="hasJustificationError()" class="error-message">
              Le commentaire pour la pièce jointe est requis quand un document est fourni
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn btn-cancel" (click)="onCancel()" [disabled]="isLoading">
            Annuler
          </button>
          <button 
            class="btn btn-confirm" 
            (click)="onConfirm()" 
            [disabled]="!isFormValid() || isLoading">
            <span *ngIf="isLoading" class="spinner-border spinner-border-sm me-1"></span>
            {{ isLoading ? 'Évaluation en cours...' : buttonText }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1050;
    }

    .modal-container {
      background: #fff;
      border-radius: 10px;
      padding: 24px;
      min-width: 400px;
      max-width: 90vw;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 8px 32px rgba(0,0,0,0.18);
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      padding-bottom: 12px;
      border-bottom: 1px solid #e5e7eb;
    }

    .modal-title {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 600;
      color: #19915a;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 1.2rem;
      color: #6b7280;
      cursor: pointer;
      padding: 4px;
      border-radius: 4px;
      transition: all 0.2s;
    }

    .close-btn:hover {
      background: #f3f4f6;
      color: #374151;
    }

    .modal-body {
      margin-bottom: 20px;
    }

    .form-group {
      margin-bottom: 16px;
    }

    .form-label {
      display: flex;
      align-items: center;
      gap: 6px;
      font-weight: 500;
      color: #374151;
      margin-bottom: 6px;
      font-size: 0.875rem;
    }

    .required-asterisk {
      color: #ef4444;
      margin-left: 2px;
    }

    .form-control {
      width: 100%;
      padding: 8px 12px;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      font-size: 0.875rem;
      transition: border-color 0.2s;
    }

    .form-control:focus {
      outline: none;
      border-color: #19915a;
      box-shadow: 0 0 0 3px rgba(25, 145, 90, 0.1);
    }

    .textarea-no-resize {
      resize: none !important;
      min-height: 60px;
    }

    .char-counter {
      text-align: right;
      font-size: 0.75rem;
      color: #6b7280;
      margin-top: 4px;
    }

    .file-upload-area {
      border: 2px dashed #d1d5db;
      border-radius: 6px;
      padding: 16px;
      text-align: center;
      cursor: pointer;
      transition: all 0.2s;
    }

    .file-upload-area:hover {
      border-color: #19915a;
      background: #f0fdf4;
    }

    .file-upload-area.has-file {
      border-color: #19915a;
      background: #f0fdf4;
    }

    .upload-placeholder {
      color: #6b7280;
    }

    .upload-placeholder i {
      font-size: 1.5rem;
      margin-bottom: 8px;
      display: block;
    }

    .upload-placeholder small {
      display: block;
      margin-top: 4px;
      font-size: 0.75rem;
    }

    .file-selected {
      display: flex;
      align-items: center;
      justify-content: space-between;
      color: #19915a;
    }

    .file-selected i {
      margin-right: 8px;
    }

    .remove-file {
      background: none;
      border: none;
      color: #ef4444;
      cursor: pointer;
      padding: 4px;
      border-radius: 4px;
    }

    .remove-file:hover {
      background: #fef2f2;
    }

    .error-message {
      color: #ef4444;
      font-size: 0.75rem;
      margin-top: 4px;
    }

    .modal-footer {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      padding-top: 16px;
      border-top: 1px solid #e5e7eb;
    }

    .btn {
      padding: 8px 16px;
      border-radius: 6px;
      border: none;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
      font-size: 0.875rem;
    }

    .btn-cancel {
      background: #f3f4f6;
      color: #374151;
    }

    .btn-cancel:hover:not(:disabled) {
      background: #e5e7eb;
    }

    .btn-confirm {
      background: #19915a;
      color: #fff;
    }

    .btn-confirm:hover:not(:disabled) {
      background: #15803d;
    }

    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .spinner-border-sm {
      width: 1rem;
      height: 1rem;
    }
  `]
})
export class BulkEvaluationCompactModalComponent {
  @Input() isLoading = false;
  @Input() modalTitle = 'Évaluer tous les objectifs';
  @Input() buttonText = 'Évaluer tous les objectifs';
  @Output() confirm = new EventEmitter<any>();
  @Output() cancel = new EventEmitter<void>();

  completedComment = '';
  completedJustificationComment = '';
  selectedFile: File | null = null;

  @HostListener('document:keydown.escape', ['$event'])
  onEscapeKey(event: KeyboardEvent) {
    this.onCancel();
  }

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
    }
  }

  removeFile(event: Event) {
    event.stopPropagation();
    this.selectedFile = null;
  }

  hasJustificationError(): boolean {
    return !!(this.selectedFile && !this.completedJustificationComment.trim());
  }

  isFormValid(): boolean {
    return !this.hasJustificationError();
  }

  onConfirm() {
    if (!this.isFormValid() || this.isLoading) return;
    
    const data = {
      completedComment: this.completedComment,
      completedJustificationComment: this.completedJustificationComment,
      completedJustificationDocument: this.selectedFile
    };
    
    this.confirm.emit(data);
  }

  onCancel() {
    if (this.isLoading) return;
    this.cancel.emit();
  }
}
