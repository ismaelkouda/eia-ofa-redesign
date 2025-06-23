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
  @Input() mode: 'view' | 'create' = 'view';
  @Input() smartDefinition: any = {};
  @Input() objective: any = null;
  @Output() smartDefinitionChange = new EventEmitter<any>();
  isDescriptionView: boolean = true;

  get isViewMode(): boolean {
    return this.mode === 'view';
  }

  onUpdate(field: string, value: any) {
    this.smartDefinition[field] = value;
    this.smartDefinitionChange.emit(this.smartDefinition);
  }
}
