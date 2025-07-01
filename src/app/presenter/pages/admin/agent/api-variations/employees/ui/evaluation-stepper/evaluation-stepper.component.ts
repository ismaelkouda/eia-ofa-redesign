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
    const mappedStep = this.mapStatusToStep(this.activeStep);
    return this.steps.indexOf(step) <= this.steps.indexOf(mappedStep);
  }

  isCurrent(step: string): boolean {
    const mappedStep = this.mapStatusToStep(this.activeStep);
    return this.steps.indexOf(step) === this.steps.indexOf(mappedStep);
  }

  private mapStatusToStep(status: string): string {
    const statusMapping: { [key: string]: string } = {
      'initialized': 'initialisé',
      'fixed': 'fixé',
      'reviewed': 'revu',
      'accepted': 'accepté',
      'validated': 'validé',
      'approved': 'approuvé'
    };
    
    return statusMapping[status] || status;
  }
}
