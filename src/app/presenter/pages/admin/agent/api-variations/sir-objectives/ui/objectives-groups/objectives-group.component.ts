import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ObjectivesTableComponent } from '@pages/admin/agent/api-variations/sir-objectives/ui/objectives-table/objectives-table.component';
import { ReportingRepository } from 'src/app/domain/services/reporting/reporting.service';
import { ReportingRepositoryImpl } from 'src/app/data/repositories/modules/reporting/reporting.repository.impl';

@Component({
  selector: 'app-objectives-group',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    ObjectivesTableComponent, 
    TranslateModule
  ],
  providers: [
    { provide: ReportingRepository, useClass: ReportingRepositoryImpl }
  ],
  templateUrl: './objectives-group.component.html',
})
export class ObjectivesGroupComponent {
  tabs = [
    { key: 'sir', label: 'OBJECTIFS SIR 2025' },
    { key: 'structure', label: 'OBJECTIFS STRUCTURE' },
  ];
  selectedTab = 'sir';

  selectTab(tab: string): void {
    this.selectedTab = tab;
  }

  getSelectedTabLabel(): string {
    const label = this.tabs.find((t) => t.key === this.selectedTab)?.label || 'objectifs';
    return label.toLowerCase().replace(/\bsir\b/gi, 'SIR');
  }
}
