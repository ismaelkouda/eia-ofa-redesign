import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges } from '@angular/core';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faUser, faUserPlus, faChartLine, faUsers, faBuilding, faTasks, faBusinessTime, faChartBar } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-stat-box',
  templateUrl: './stat-box.component.html',
  standalone: true,
  imports: [CommonModule, FontAwesomeModule],
  styleUrls: ['./stat-box.component.scss']
})
export class StatBoxComponent implements OnChanges {

  @Input() cardBgColor: string = '#FFFFFF';
  @Input() cardBorderColor: string = '#000000';
  @Input() legendColor: string = '#333333';
  @Input() countColor: string = '#000000';
  @Input() legend: string = '';
  @Input() count: number = 0;
  @Input() icon: keyof typeof this.icons;


  icons = {
    agents: faUser,
    recruitment: faUserPlus,
    generalTotal: faChartLine,
    hsk3: faUsers,
    hsk2: faBuilding,
    dhc: faChartBar,
    operationMvts: faTasks,
    commercialMvts: faBusinessTime,
  };

  formattedCount: string;

  ngOnChanges(): void {
    this.formattedCount = this.formatNumber(this.count);
  }

  private formatNumber(number: number): string {
    return new Intl.NumberFormat('fr-FR').format(number);
  }

}
