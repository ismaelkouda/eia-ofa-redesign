import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-evaluation-stepper',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './evaluation-stepper.component.html',
  styleUrl: './evaluation-stepper.component.scss',
})
export class EvaluationStepperComponent {
  @Input() activeStep: string;

  steps = ['initialisé', 'fixé', 'revu', 'accepté', 'validé', 'approuvé'];

  isActive(step: string): boolean {
    return this.steps.indexOf(step) <= this.steps.indexOf(this.activeStep);
  }

  isCurrent(step: string): boolean {
    return this.steps.indexOf(step) === this.steps.indexOf(this.activeStep);
  }
}
