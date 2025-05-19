import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-employee-statistics',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './employee-statistics.component.html',
  styleUrl: './employee-statistics.component.scss',
})
export class EmployeeStatisticsComponent {
  @Input() showSlash: boolean = false;
  @Input() hideDigit: boolean = false;
  @Input() hidePercent: boolean = false;
  @Input() cardBorderColor: any;
  @Input() cardBgColor: any;
  @Input() legendColor: any;
  @Input() countColor: any;
  @Input() legend: string;
  @Input() count: any;
  @Input() taux: any;
  @Input() icon: any;

  pipeValue(number: any) {
    return new Intl.NumberFormat('fr-FR').format(number);
  }
}
