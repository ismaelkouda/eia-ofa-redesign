import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-evaluation-stepper',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './evaluation-stepper.component.html',
  styleUrl: './evaluation-stepper.component.scss',
})
export class EvaluationStepperComponent implements OnInit {
  @Input() activeStep: string;
  @Input() campaignType: 'api-variations' | 'final-campaign' | 'halfway-campaign' = 'api-variations';

  steps: string[] = [];

  ngOnInit() {
    this.initializeSteps();
  }

  private initializeSteps(): void {
    switch (this.campaignType) {
      case 'api-variations':
        this.steps = ['initialisé', 'fixé', 'revu', 'accepté', 'validé', 'approuvé'];
        break;
      case 'final-campaign':
      case 'halfway-campaign':
        this.steps = ['initialisé', 'soumis', 'effectué', 'accepté', 'validé', 'approuvé'];
        break;
      default:
        this.steps = ['initialisé', 'fixé', 'revu', 'accepté', 'validé', 'approuvé'];
    }
  }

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
      'submitted': 'soumis',
      'completed': 'effectué',
      'accepted': 'accepté',
      'validated': 'validé',
      'approved': 'approuvé'
    };
    
    return statusMapping[status] || status;
  }
}
