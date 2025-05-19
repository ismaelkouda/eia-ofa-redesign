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
  @Input() title: string = '';
  @Input() objectives: any[] = [];
  @Input() initialFilter: 'Tous' | 'En cours' | 'Terminé' = 'Tous';

  searchTerm: string = '';
  selectedFilter: string = 'Tous';
  filteredObjectives: any[] = [];
  displayedObjectives: any[] = [];

  ngOnInit(): void {
    this.selectedFilter = this.initialFilter;
    this.applySearchFilter();
  }

  filterObjectives(filter: string) {
    this.selectedFilter = filter;
    this.applySearchFilter();
  }

  applySearchFilter() {
    const search = this.searchTerm.toLowerCase();

    this.filteredObjectives = this.objectives.filter((o) => o.name.toLowerCase().includes(search));

    if (this.selectedFilter === 'Tous') {
      this.displayedObjectives = this.filteredObjectives;
    } else {
      this.displayedObjectives = this.filteredObjectives.filter(
        (o) => o.status === this.selectedFilter,
      );
    }
  }
}
