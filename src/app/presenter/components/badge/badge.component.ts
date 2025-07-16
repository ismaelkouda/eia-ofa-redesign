
import { Component, Input, OnInit } from '@angular/core';
import { Status, StatusInfo, CourseStatus, CourseStatusInfo } from '@core/constants/status.enum';

@Component({
  selector: 'app-badge',
  standalone: true,
  templateUrl: './badge.component.html',
  styleUrls: ['./badge.component.scss']
})
export class BadgeComponent implements OnInit {
  @Input() status!: Status | CourseStatus | string | undefined;

  color: string = '';
  label: string = '';

  ngOnInit() {
    console.log('BadgeComponent: status reçu:', this.status);
    
    // Essayer d'abord les statuts de formation
    const courseStatusEnumValue = this.getCourseStatusEnumValue(this.status!);
    console.log('BadgeComponent: courseStatusEnumValue:', courseStatusEnumValue);
    
    if (courseStatusEnumValue) {
      const courseStatusInfo = CourseStatusInfo[courseStatusEnumValue];
      console.log('BadgeComponent: courseStatusInfo trouvé:', courseStatusInfo);
      this.color = courseStatusInfo.color;
      this.label = courseStatusInfo.label;
      return;
    }

    // Sinon, essayer les statuts génériques
    const statusEnumValue = this.getStatusEnumValue(this.status!);
    console.log('BadgeComponent: statusEnumValue:', statusEnumValue);
    const statusInfo = StatusInfo[statusEnumValue];

    if (statusInfo) {
      console.log('BadgeComponent: statusInfo trouvé:', statusInfo);
      this.color = statusInfo.color;
      this.label = statusInfo.label;
    } else {
      console.log('BadgeComponent: Aucun statut trouvé, utilisation du statut par défaut');
      this.color = '#E67E22';
      this.label = 'Inconnu';
    }
  }

  private getCourseStatusEnumValue(status: Status | CourseStatus | string): CourseStatus | null {
    const normalizedStatus = (status || '').toLowerCase();

    const matchedKey = Object.entries(CourseStatus).find(
      ([, value]) => value.toLowerCase() === normalizedStatus
    );

    return matchedKey ? (matchedKey[1] as CourseStatus) : null;
  }

  private getStatusEnumValue(status: Status | CourseStatus | string): Status {
    const normalizedStatus = (status || '').toLowerCase();

    const matchedKey = Object.entries(Status).find(
      ([, value]) => value.toLowerCase() === normalizedStatus
    );

    return matchedKey ? (matchedKey[1] as Status) : Status.INCONNU;
  }
}
