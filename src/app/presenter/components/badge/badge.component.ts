
import { Component, Input, OnInit } from '@angular/core';
import { Status, StatusInfo } from '@core/constants/status.enum';

@Component({
  selector: 'app-badge',
  standalone: true,
  templateUrl: './badge.component.html',
  styleUrls: ['./badge.component.scss']
})
export class BadgeComponent implements OnInit {
  @Input() status!: Status | string | undefined;

  color: string = '';
  label: string = '';

  ngOnInit() {
    const statusEnumValue = this.getStatusEnumValue(this.status!);
    const statusInfo = StatusInfo[statusEnumValue];

    if (statusInfo) {
      this.color = statusInfo.color;
      this.label = statusInfo.label;
    } else {
      this.color = '#E67E22';
      this.label = 'Inconnu';
    }
  }

  private getStatusEnumValue(status: Status | string): Status {
    const normalizedStatus = (status || '').toLowerCase();

    const matchedKey = Object.entries(Status).find(
      ([, value]) => value.toLowerCase() === normalizedStatus
    );

    return matchedKey ? (matchedKey[1] as Status) : Status.INCONNU;
  }

}
