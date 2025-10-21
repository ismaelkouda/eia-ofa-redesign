
import { Component, Input, OnInit } from '@angular/core';
import { Status, StatusInfo, CourseStatus, CourseStatusInfo, CompetenceFormationStatus, CompetenceFormationStatusInfo } from '@core/constants/status.enum';

@Component({
  selector: 'app-badge',
  standalone: true,
  templateUrl: './badge.component.html',
  styleUrls: ['./badge.component.scss']
})
export class BadgeComponent implements OnInit {
  @Input() status!: Status | CourseStatus | CompetenceFormationStatus | string | undefined;

  color: string = '';
  label: string = '';

  ngOnInit() {
    console.log("status", this.status);
    
    // Essayer d'abord les statuts de formation de compétences
    const competenceFormationStatusEnumValue = this.getCompetenceFormationStatusEnumValue(this.status!);
    
    if (competenceFormationStatusEnumValue) {
      const competenceFormationStatusInfo = CompetenceFormationStatusInfo[competenceFormationStatusEnumValue];
      this.color = competenceFormationStatusInfo.color;
      this.label = competenceFormationStatusInfo.label;
      return;
    }
    
    // Essayer ensuite les statuts de formation
    const courseStatusEnumValue = this.getCourseStatusEnumValue(this.status!);
    
    if (courseStatusEnumValue) {
      const courseStatusInfo = CourseStatusInfo[courseStatusEnumValue];
      this.color = courseStatusInfo.color;
      this.label = courseStatusInfo.label;
      return;
    }

    // Sinon, essayer les statuts génériques
    const statusEnumValue = this.getStatusEnumValue(this.status!);
    const statusInfo = StatusInfo[statusEnumValue];
    console.log("statusInfo", statusInfo);
    
    if (statusInfo) {
      this.color = statusInfo.color;
      this.label = statusInfo.label;
    } else {
      this.color = '#E67E22';
      this.label = 'Inconnu';
    }
  }

  private getCompetenceFormationStatusEnumValue(status: Status | CourseStatus | CompetenceFormationStatus | string): CompetenceFormationStatus | null {
    const normalizedStatus = (status || '').toLowerCase();

    const matchedKey = Object.entries(CompetenceFormationStatus).find(
      ([, value]) => value.toLowerCase() === normalizedStatus
    );

    return matchedKey ? (matchedKey[1] as CompetenceFormationStatus) : null;
  }

  private getCourseStatusEnumValue(status: Status | CourseStatus | CompetenceFormationStatus | string): CourseStatus | null {
    const normalizedStatus = (status || '').toLowerCase();

    const matchedKey = Object.entries(CourseStatus).find(
      ([, value]) => value.toLowerCase() === normalizedStatus
    );

    return matchedKey ? (matchedKey[1] as CourseStatus) : null;
  }

  private getStatusEnumValue(status: Status | CourseStatus | CompetenceFormationStatus | string): Status {
    const normalizedStatus = (status || '').toLowerCase();

    const matchedKey = Object.entries(Status).find(
      ([, value]) => value.toLowerCase() === normalizedStatus
    );

    return matchedKey ? (matchedKey[1] as Status) : Status.INCONNU;
  }
}
