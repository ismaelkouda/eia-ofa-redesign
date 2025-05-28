import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-objective-definition',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './objective-definition.component.html',
  styleUrl: './objective-definition.component.scss',
})
export class ObjectiveDefinitionComponent {
  isDescriptionView: boolean = false;
}
