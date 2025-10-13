import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-objective-definition',
  standalone: true,
  imports: [CommonModule, TooltipModule],
  templateUrl: './objective-definition.component.html',
  styleUrl: './objective-definition.component.scss',
})
export class ObjectiveDefinitionComponent {
  @Input() mode: 'view' | 'create' | 'edit' | 'comment' | 'fixAll' | 'fix' | 'accept' | 'approve' | 'validateReview' | 'validate' = 'view';
  @Input() smartDefinition: any = {};
  @Input() objective: any = null;
  @Output() smartDefinitionChange = new EventEmitter<any>();
  isDescriptionView: boolean = true;
  today: string = new Date().toISOString().split('T')[0];
  supportingDocument: File | null = null;

  get isViewMode(): boolean {
    return this.mode === 'view';
  }

  get isAcceptMode(): boolean {
    return this.mode === 'accept';
  }

  get isValidateMode(): boolean {
    return this.mode === 'validate';
  }

  get isDisabledMode(): boolean {
    return this.isViewMode || this.isAcceptMode || this.isValidateMode;
  }

  onUpdate(field: string, value: any) {
    this.smartDefinition[field] = value;
    this.smartDefinitionChange.emit(this.smartDefinition);
  }

  onFileChange(event: any) {
    const file = event.target.files && event.target.files.length > 0 ? event.target.files[0] : null;
    this.supportingDocument = file;
  }

  removeExistingDocument() {
    // Marquer le document existant comme supprimé en définissant supportingDocument à null
    this.supportingDocument = null;
    // Optionnel: ajouter une logique pour marquer que le document doit être supprimé
    // this.objective.supportingDocument = null;
  }

  removeNewDocument() {
    this.supportingDocument = null;
    // Réinitialiser l'input file
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  // Méthodes pour la troncature et le tooltip
  truncateText(text: string, maxLength: number): string {
    if (!text || text === '—') return text;
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }

  isTextTruncated(text: string, maxLength: number): boolean {
    if (!text || text === '—') return false;
    return text.length > maxLength;
  }
}
