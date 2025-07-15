import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { FilterDataService } from '@shared/services/filter-data.service';

export interface FilterCriteria {
  classification?: string;
  category?: string;
  position?: string;
  structure?: string;
  searchTerm?: string;
}

@Component({
  selector: 'app-filter',
  standalone: true,
  imports: [CommonModule, FormsModule, DropdownModule, ButtonModule, InputTextModule],
  templateUrl: './filter.component.html',
  styleUrls: ['./filter.component.scss']
})
export class FilterComponent implements OnInit {
  @Output() filterChange = new EventEmitter<FilterCriteria>();

  // Options pour les dropdowns
  classificationOptions: { value: string; label: string }[] = [];
  categoryOptions: { value: string; label: string }[] = [];
  positionOptions: { value: string; label: string }[] = [];
  structureOptions: { value: string; label: string }[] = [];

  // Valeurs sélectionnées
  selectedClassification: string | null = null;
  selectedCategory: string | null = null;
  selectedPosition: string | null = null;
  selectedStructure: string | null = null;
  searchTerm: string = '';

  isLoading = true;

  constructor(private filterDataService: FilterDataService) {}

  ngOnInit(): void {
    this.loadFilterData();
  }

  private loadFilterData(): void {
    this.isLoading = true;
    
    this.filterDataService.initFilterItems().subscribe({
      next: () => {
        this.loadClassificationOptions();
        this.loadPositionOptions();
        this.loadStructureOptions();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des données de filtre:', error);
        this.isLoading = false;
      }
    });
  }

  private loadClassificationOptions(): void {
    this.filterDataService.getClassificationOptions().subscribe(options => {
      this.classificationOptions = options;
    });
  }

  private loadCategoryOptions(): void {
    this.filterDataService.getCategoryOptions(this.selectedClassification || undefined).subscribe(options => {
      this.categoryOptions = options;
      // Réinitialiser la catégorie sélectionnée si elle n'est plus valide
      if (this.selectedCategory && !options.find(opt => opt.value === this.selectedCategory)) {
        this.selectedCategory = null;
      }
    });
  }

  private loadPositionOptions(): void {
    this.filterDataService.getPositionOptions().subscribe(options => {
      this.positionOptions = options;
    });
  }

  private loadStructureOptions(): void {
    this.filterDataService.getStructureOptions().subscribe(options => {
      this.structureOptions = options;
    });
  }

  onClassificationChange(): void {
    this.selectedCategory = null; // Réinitialiser la catégorie
    this.loadCategoryOptions();
    this.emitFilterChange();
  }

  onCategoryChange(): void {
    this.emitFilterChange();
  }

  onPositionChange(): void {
    this.emitFilterChange();
  }

  onStructureChange(): void {
    this.emitFilterChange();
  }

  onSearchChange(): void {
    this.emitFilterChange();
  }

  private emitFilterChange(): void {
    const filterCriteria: FilterCriteria = {
      classification: this.selectedClassification || undefined,
      category: this.selectedCategory || undefined,
      position: this.selectedPosition || undefined,
      structure: this.selectedStructure || undefined,
      searchTerm: this.searchTerm || undefined
    };

    this.filterChange.emit(filterCriteria);
  }

  clearFilters(): void {
    this.selectedClassification = null;
    this.selectedCategory = null;
    this.selectedPosition = null;
    this.selectedStructure = null;
    this.searchTerm = '';
    
    this.loadCategoryOptions();
    this.emitFilterChange();
  }

  hasActiveFilters(): boolean {
    return !!(this.selectedClassification || this.selectedCategory || 
              this.selectedPosition || this.selectedStructure || this.searchTerm);
  }
} 