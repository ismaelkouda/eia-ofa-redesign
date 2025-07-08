import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { ReportingUseCases } from '@application/use-cases/modules/reporting/reporting.usecases';
import { REPORTING_PROVIDERS } from '@domain/services/reporting/reporting.provider';
import { ObjectivesGroupComponent } from '@pages/admin/agent/api-variations/sir-objectives/ui/objectives-groups/objectives-group.component';

@Component({
  selector: 'app-sir-objectives',
  templateUrl: './sir-objectives.component.html',
  standalone: true,
  imports: [ObjectivesGroupComponent],
  providers:[
    ReportingUseCases,
    ...REPORTING_PROVIDERS
  ],
  styleUrls: ['./sir-objectives.component.scss'],
})
export class SirObjectivesComponent implements OnInit {
  constructor(
    private title: Title,
    private route: ActivatedRoute,
  ) {}

  ngOnInit() {
    this.route.data.subscribe((data) => {
      const dynamicTitle = data['dynamicTitle'];
      this.title.setTitle(dynamicTitle);
    });
  }
}
