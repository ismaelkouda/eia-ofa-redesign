import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-objective-definition',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './objective-definition.component.html',
  styleUrl: './objective-definition.component.scss',
})
export class ObjectiveDefinitionComponent {
  @Input() mode: 'view' | 'create' | 'edit' | 'comment' | 'fixAll' | 'fix' | 'accept' | 'approve' | 'validateReview' = 'view';
  @Input() smartDefinition: any = {};
  @Input() objective: any = null;
  @Output() smartDefinitionChange = new EventEmitter<any>();
  isDescriptionView: boolean = true;
  today: string = new Date().toISOString().split('T')[0];
  supportingDocument: File | null = null;

  get isViewMode(): boolean {
    return this.mode === 'view';
  }

  onUpdate(field: string, value: any) {
    this.smartDefinition[field] = value;
    this.smartDefinitionChange.emit(this.smartDefinition);
  }

  onFileChange(event: any) {
    const file = event.target.files && event.target.files.length > 0 ? event.target.files[0] : null;
    this.supportingDocument = file;
  }
}
