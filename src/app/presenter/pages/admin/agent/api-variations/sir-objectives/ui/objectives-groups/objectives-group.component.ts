import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ObjectivesTableComponent } from '@pages/admin/agent/api-variations/sir-objectives/ui/objectives-table/objectives-table.component';

@Component({
  selector: 'app-objectives-group',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    ObjectivesTableComponent, 
    TranslateModule
  ],
  templateUrl: './objectives-group.component.html',
})
export class ObjectivesGroupComponent {
  tabs = [
    { key: 'sir', label: 'OBJECTIFS SIR 2025' },
    { key: 'structure', label: 'OBJECTIFS DE LA STRUCTURE' },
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
