import { Component, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-bulk-evaluation-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-overlay" (click)="onCancel()">
      <div class="modal-container" (click)="$event.stopPropagation()">
        <!-- Header -->
        <div class="modal-header">
          <div class="header-content">
            <div class="header-icon">
              <i class="pi pi-check-circle"></i>
            </div>
            <div class="header-text">
              <h3 class="modal-title">Évaluer tous les objectifs</h3>
              <p class="modal-subtitle">Saisissez les informations nécessaires pour l'évaluation</p>
            </div>
          </div>
          <button type="button" class="close-btn" (click)="onCancel()">
            <i class="pi pi-times"></i>
          </button>
        </div>
        
        <!-- Body -->
        <div class="modal-body">
          <div class="form-section">
            <!-- Commentaire de completion -->
            <div class="form-group">
              <label for="completedComment" class="form-label">
                <i class="pi pi-comment"></i>
                Commentaire
              </label>
              <textarea 
                id="completedComment"
                class="form-control textarea-no-resize" 
                [(ngModel)]="completedComment"
                rows="3"
                placeholder="Saisir le commentaire..."
                maxlength="500">
              </textarea>
              <div class="form-footer">
                <small class="form-text">{{ completedComment.length }}/500 caractères</small>
              </div>
            </div>
            
            <!-- Document de justification -->
            <div class="form-group">
              <label for="completedJustificationDocument" class="form-label">
                <i class="pi pi-file"></i>
                Document de justification
              </label>
              <div class="file-upload-container">
                <input 
                  type="file" 
                  id="completedJustificationDocument"
                  class="file-input" 
                  (change)="onFileChange($event)"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png">
                <div *ngIf="selectedFile" class="file-selected">
                  <div class="file-info">
                    <i class="pi pi-file"></i>
                    <span class="file-name">{{ selectedFile.name }}</span>
                  </div>
                  <button type="button" class="btn-remove-file" (click)="removeFile()">
                    <i class="pi pi-times"></i>
                  </button>
                </div>
                <div *ngIf="!selectedFile" class="file-placeholder">
                  <i class="pi pi-upload"></i>
                  <span>Cliquez pour choisir un fichier</span>
                </div>
              </div>
              <div class="form-footer">
                <small class="form-text">Formats acceptés: PDF, DOC, DOCX, JPG, JPEG, PNG (max 10MB)</small>
              </div>
            </div>
            
            <!-- Commentaire de justification -->
            <div class="form-group">
              <label for="completedJustificationComment" class="form-label">
                <i class="pi pi-info-circle"></i>
                Commentaire de justification
                <span *ngIf="selectedFile" class="required-indicator">*</span>
              </label>
              <textarea 
                id="completedJustificationComment"
                class="form-control textarea-no-resize" 
                [(ngModel)]="completedJustificationComment"
                rows="3"
                placeholder="Saisir le commentaire de justification..."
                maxlength="500"
                [class.error]="hasJustificationError()">
              </textarea>
              <div class="form-footer">
                <small class="form-text">{{ completedJustificationComment.length }}/500 caractères</small>
                <small *ngIf="hasJustificationError()" class="error-text">
                  Le commentaire de justification est requis quand un document est uploadé
                </small>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Footer -->
        <div class="modal-footer">
          <button type="button" class="btn btn-cancel" (click)="onCancel()">
            <i class="pi pi-times"></i>
            Annuler
          </button>
          <button type="button" class="btn btn-confirm" (click)="onConfirm()" [disabled]="isLoading || !isFormValid()">
            <span *ngIf="isLoading" class="spinner"></span>
            <i *ngIf="!isLoading" class="pi pi-check"></i>
            {{ isLoading ? 'Évaluation en cours...' : 'Évaluer tous les objectifs' }}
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
      background: rgba(0, 0, 0, 0.6);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1050;
      animation: fadeIn 0.3s ease-out;
    }
    
    .modal-container {
      background: white;
      border-radius: 16px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      max-width: 600px;
      width: 90%;
      max-height: 90vh;
      overflow: hidden;
      animation: slideIn 0.3s ease-out;
    }
    
    .modal-header {
      background-color: #28a745;
      color: white;
      padding: 2rem;
      position: relative;
    }
    
    .header-content {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    
    .header-icon {
      width: 48px;
      height: 48px;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
    }
    
    .header-text {
      flex: 1;
    }
    
    .modal-title {
      margin: 0;
      font-size: 1.5rem;
      font-weight: 700;
      line-height: 1.2;
      color: white;
    }
    
    .modal-subtitle {
      margin: 0.5rem 0 0 0;
      font-size: 0.95rem;
      opacity: 0.9;
      font-weight: 400;
    }
    
    .close-btn {
      position: absolute;
      top: 1rem;
      right: 1rem;
      background: rgba(255, 255, 255, 0.2);
      border: none;
      color: white;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s;
      font-size: 1.1rem;
    }
    
    .close-btn:hover {
      background: rgba(255, 255, 255, 0.3);
      transform: scale(1.1);
    }
    
    .modal-body {
      padding: 2rem;
      max-height: 60vh;
      overflow-y: auto;
    }
    
    .form-section {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    
    .form-label {
      font-weight: 600;
      color: #2c3e50;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.95rem;
    }
    
    .form-label i {
      color: #28a745;
      font-size: 1.1rem;
    }
    
    .required-indicator {
      color: #e74c3c;
      font-weight: bold;
    }
    
    .form-control {
      border: 2px solid #e1e8ed;
      border-radius: 12px;
      padding: 1rem;
      font-size: 0.95rem;
      transition: all 0.3s ease;
      background: #fafbfc;
      font-family: inherit;
    }
    
    .form-control:focus {
      outline: none;
      border-color: #28a745;
      background: white;
      box-shadow: 0 0 0 4px rgba(40, 167, 69, 0.1);
    }
    
    .form-control.error {
      border-color: #e74c3c;
      background: #fdf2f2;
    }
    
    .textarea-no-resize {
      resize: none !important;
      min-height: 100px;
      line-height: 1.5;
    }
    
    .form-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 0.5rem;
    }
    
    .form-text {
      color: #6c757d;
      font-size: 0.85rem;
    }
    
    .error-text {
      color: #e74c3c;
      font-size: 0.85rem;
      font-weight: 500;
    }
    
    .file-upload-container {
      position: relative;
      border: 2px dashed #e1e8ed;
      border-radius: 12px;
      padding: 1.5rem;
      text-align: center;
      transition: all 0.3s ease;
      background: #fafbfc;
    }
    
    .file-upload-container:hover {
      border-color: #28a745;
      background: #f8fff9;
    }
    
    .file-input {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
      cursor: pointer;
    }
    
    .file-selected {
      background: #d4edda;
      border: 2px solid #28a745;
      border-radius: 12px;
      padding: 1rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }
    
    .file-info {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      flex: 1;
    }
    
    .file-info i {
      color: #28a745;
      font-size: 1.2rem;
    }
    
    .file-name {
      font-weight: 600;
      color: #28a745;
      font-size: 0.95rem;
    }
    
    .btn-remove-file {
      background: #e74c3c;
      border: none;
      color: white;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s;
      font-size: 0.9rem;
    }
    
    .btn-remove-file:hover {
      background: #c0392b;
      transform: scale(1.1);
    }
    
    .file-placeholder {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
      color: #6c757d;
      cursor: pointer;
    }
    
    .file-placeholder i {
      font-size: 2rem;
      color: #28a745;
    }
    
    .file-placeholder span {
      font-weight: 500;
    }
    
    .modal-footer {
      background: #f8f9fa;
      padding: 1.5rem 2rem;
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      border-top: 1px solid #e1e8ed;
    }
    
    .btn {
      padding: 0.875rem 1.5rem;
      border-radius: 12px;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      transition: all 0.3s ease;
      font-size: 0.95rem;
      border: none;
      cursor: pointer;
      min-width: 140px;
      justify-content: center;
    }
    
    .btn-cancel {
      background: #6c757d;
      color: white;
    }
    
    .btn-cancel:hover {
      background: #5a6268;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(108, 117, 125, 0.3);
    }
    
    .btn-confirm {
      background-color: #28a745;
      color: white;
    }
    
    .btn-confirm:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(40, 167, 69, 0.4);
    }
    
    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none !important;
      box-shadow: none !important;
    }
    
    .spinner {
      width: 16px;
      height: 16px;
      border: 2px solid transparent;
      border-top: 2px solid currentColor;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }
    
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    
    @keyframes slideIn {
      from { 
        opacity: 0;
        transform: translateY(-50px) scale(0.95);
      }
      to { 
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }
    
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    
    /* Responsive */
    @media (max-width: 768px) {
      .modal-container {
        width: 95%;
        margin: 1rem;
      }
      
      .modal-header {
        padding: 1.5rem;
      }
      
      .modal-body {
        padding: 1.5rem;
      }
      
      .modal-footer {
        padding: 1rem 1.5rem;
        flex-direction: column;
      }
      
      .btn {
        width: 100%;
      }
    }
  `]
})
export class BulkEvaluationModalComponent {
  @Input() isLoading = false;
  @Output() confirm = new EventEmitter<{
    completedComment: string;
    completedJustificationComment: string;
    completedJustificationDocument: File | null;
  }>();
  @Output() cancel = new EventEmitter<void>();

  completedComment = '';
  completedJustificationComment = '';
  selectedFile: File | null = null;

  constructor() {}

  onFileChange(event: any): void {
    const file = event.target.files[0];
    this.selectedFile = file || null;
  }

  removeFile(): void {
    this.selectedFile = null;
    // Reset the file input
    const fileInput = document.getElementById('completedJustificationDocument') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  onConfirm(): void {
    this.confirm.emit({
      completedComment: this.completedComment,
      completedJustificationComment: this.completedJustificationComment,
      completedJustificationDocument: this.selectedFile
    });
  }

  onCancel(): void {
    this.cancel.emit();
  }

  hasJustificationError(): boolean {
    return !!(this.selectedFile && !this.completedJustificationComment.trim());
  }

  isFormValid(): boolean {
    return !this.hasJustificationError();
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscapeKey(event: KeyboardEvent): void {
    if (!this.isLoading) {
      this.onCancel();
    }
  }
}
