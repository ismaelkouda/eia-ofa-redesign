import { Component, OnInit, Input } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ObjectivesTableComponent } from '@pages/admin/agent/api-variations/sir-objectives/ui/objectives-table/objectives-table.component';

@Component({
  selector: 'app-employee-me',
  standalone: true,
  imports: [ObjectivesTableComponent],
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
    // API call moved to parent component
  }

  selectMainTab(key: string): void {
    this.selectedMainTab = key;
  }

}
