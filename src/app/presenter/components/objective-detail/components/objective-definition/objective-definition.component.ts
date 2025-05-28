import { Component, Input } from '@angular/core';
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
  isDescriptionView: boolean = true;

  get isViewMode(): boolean {
    return this.mode === 'view';
  }
}
