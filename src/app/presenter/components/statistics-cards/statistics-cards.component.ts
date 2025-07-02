import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EmployeeStatisticsComponent } from '@pages/admin/agent/api-variations/employees/ui/employee-statistics/employee-statistics.component';

export interface EmployeeStatisticsCard {
  legend: string;
  count: number;
  taux: number;
  cardBgColor: string;
  cardBorderColor: string;
  legendColor: string;
  countColor: string;
  hideTaux?: boolean;
}

@Component({
  selector: 'app-statistics-cards',
  standalone: true,
  imports: [CommonModule, EmployeeStatisticsComponent],
  templateUrl: './statistics-cards.component.html',
  styleUrls: ['./statistics-cards.component.scss'],
})
export class StatisticsCardsComponent {
  @Input() cards: EmployeeStatisticsCard[] = [];
}
