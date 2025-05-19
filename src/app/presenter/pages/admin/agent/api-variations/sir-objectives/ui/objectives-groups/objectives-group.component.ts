import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EmptyDataComponent } from '@components/empty-data/empty-data.component';
import { ObjectiveCardComponent } from '@components/objectives-card/objectives-card.component';

@Component({
  selector: 'app-objectives-group',
  standalone: true,
  imports: [CommonModule, FormsModule, ObjectiveCardComponent, EmptyDataComponent],
  templateUrl: './objectives-group.component.html',
})
export class ObjectivesGroupComponent implements OnInit {
  tabs = [
    { key: 'sir', label: 'Objectifs SIR 2025' },
    { key: 'structure', label: 'Objectifs de la structure' },
  ];

  selectedTab = 'sir';
  searchTerm = '';
  filteredData: any[] = [];

  sirObjectives = [
    {
      id: 1,
      name: 'Optimiser la logistique',
      description: 'Réduire les coûts',
      deadline: '2025-10-01',
      status: 'En cours',
    },
    {
      id: 2,
      name: 'Améliorer la qualité',
      description: 'Nouveau système qualité',
      deadline: '2025-12-31',
      status: 'Terminé',
    },
  ];

  structureObjectives = [
    {
      id: 3,
      name: 'Renforcer le support RH',
      description: 'Former les managers',
      deadline: '2025-09-15',
      status: 'En cours',
    },
    {
      id: 4,
      name: 'Digitalisation',
      description: 'Mise en place d’un SIRH',
      deadline: '2025-11-30',
      status: 'Terminé',
    },
  ];

  ngOnInit(): void {
    this.filterData();
  }

  selectTab(tab: string): void {
    this.selectedTab = tab;
    this.searchTerm = '';
    this.filterData();
  }

  getSelectedTabLabel(): string {
    return this.tabs.find((t) => t.key === this.selectedTab)?.label.toLowerCase() || 'objectifs';
  }

  filterData(): void {
    const data = this.selectedTab === 'sir' ? this.sirObjectives : this.structureObjectives;
    this.filteredData = data.filter(
      (obj) =>
        obj.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        obj.description.toLowerCase().includes(this.searchTerm.toLowerCase()),
    );
  }

  getStatusClass(status: string): string {
    if (status === 'En cours') {
      return 'badge bg-warning text-dark';
    }
    if (status === 'Terminé') {
      return 'badge bg-success';
    }
    return 'badge bg-secondary';
  }
}
