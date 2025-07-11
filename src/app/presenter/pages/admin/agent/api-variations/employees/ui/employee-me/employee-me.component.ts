import { Component, OnInit, Input } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ReportingUseCases } from '@application/use-cases/modules/reporting/reporting.usecases';
import { REPORTING_PROVIDERS } from '@domain/services/reporting/reporting.provider';
import { ObjectivesTableComponent } from '@pages/admin/agent/api-variations/sir-objectives/ui/objectives-table/objectives-table.component';

@Component({
  selector: 'app-employee-me',
  standalone: true,
  imports: [ObjectivesTableComponent],
  providers: [
    ReportingUseCases,
    ...REPORTING_PROVIDERS
  ],
  templateUrl: './employee-me.component.html',
  styleUrl: './employee-me.component.scss'
})
export class EmployeeMeComponent implements OnInit {
  @Input() currentStatus: string = '';
  
  mainTabs = [
    { key: 'direction', label: 'Objectifs direction' },
    { key: 'structure', label: 'Objectifs structure' },
    { key: 'api', label: 'Mon API' },
  ];
  selectedMainTab = 'api';
  objectifs: any[] = [];

  constructor(
    private title: Title
  ) {
    this.title.setTitle(
      "Moi - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    );
  }

  ngOnInit() {
  }

  selectMainTab(key: string): void {
    this.selectedMainTab = key;
  }

  getTabTitle(tabKey: string): string {
    const titles: { [key: string]: string } = {
      direction: 'Liste des objectifs direction',
      structure: 'Liste des objectifs structure',
      api: 'Liste de mes objectifs'
    };
    return titles[tabKey] || 'Liste de mes objectifs';
  }
}
