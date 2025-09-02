import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ConfirmationService } from 'primeng/api';
import { NotificationService } from '@core/services/notification.service';

// PrimeNG Components
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { DropdownModule } from 'primeng/dropdown';
import { DialogModule } from 'primeng/dialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';
import { InputSwitchModule } from 'primeng/inputswitch';

// Shared Components
import { SearchComponent } from '@presenter/components/table/search/search.component';
import { FilterComponent } from '@components/filter/filter.component';

// Models
interface Position {
  id: string;
  code: string;
  label: string;
  description: string;
  category: string;
  level: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface PositionCategory {
  code: string;
  label: string;
}

interface PositionLevel {
  code: string;
  label: string;
}

@Component({
  selector: 'app-create-position',
  templateUrl: './create-position.component.html',
  styleUrls: ['./create-position.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    InputTextareaModule,
    DropdownModule,
    DialogModule,
    ConfirmDialogModule,

    TooltipModule,
    InputSwitchModule,
    FilterComponent,
    SearchComponent
  ],
  providers: [ConfirmationService]
})
export class CreatePositionComponent implements OnInit {
  // Data
  positions: Position[] = [];
  categories: PositionCategory[] = [];
  levels: PositionLevel[] = [];
  
  // UI State
  isLoading = false;
  showCreateModal = false;
  showEditModal = false;
  showDeleteModal = false;
  selectedPosition: Position | null = null;
  
  // Forms
  createForm: FormGroup;
  editForm: FormGroup;
  
  // Pagination
  currentPage = 1;
  itemsPerPage = 10;
  totalItems = 0;
  
  // Search & Filter
  searchTerm = '';
  selectedCategory = '';
  selectedLevel = '';
  
  // Filter criteria for the filter component
  filterItems: any[] = [];

  getTotalPages(): number {
    return Math.ceil(this.totalItems / this.itemsPerPage);
  }

  onFilterChange(filters: any): void {
    // Handle filter changes from the filter component
    this.filterItems = filters;
    this.applyFilters();
  }

  private applyFilters(): void {
    // Apply search and filters to positions
    // This is a simplified implementation
    // In a real application, you would filter the positions based on filterItems
  }

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private notificationService: NotificationService
  ) {
    this.createForm = this.fb.group({
      code: ['', [Validators.required, Validators.minLength(3)]],
      label: ['', [Validators.required, Validators.minLength(5)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      category: ['', Validators.required],
      level: ['', Validators.required],
      isActive: [true]
    });

    this.editForm = this.fb.group({
      id: [''],
      code: ['', [Validators.required, Validators.minLength(3)]],
      label: ['', [Validators.required, Validators.minLength(5)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      category: ['', Validators.required],
      level: ['', Validators.required],
      isActive: [true]
    });
  }

  ngOnInit(): void {
    this.loadInitialData();
    this.loadPositions();
  }

  loadInitialData(): void {
    // Mock data - replace with actual API calls
    this.categories = [
      { code: 'MANAGEMENT', label: 'Management' },
      { code: 'TECHNICAL', label: 'Technique' },
      { code: 'BUSINESS', label: 'Métier' },
      { code: 'SUPPORT', label: 'Support' }
    ];

    this.levels = [
      { code: 'JUNIOR', label: 'Junior' },
      { code: 'INTERMEDIATE', label: 'Intermédiaire' },
      { code: 'SENIOR', label: 'Senior' },
      { code: 'EXPERT', label: 'Expert' }
    ];

    // Initialize filter options
    this.filterItems = [
      {
        col: 2,
        data: [
          { label: 'Toutes', value: '' },
          { label: 'Management', value: 'MANAGEMENT' },
          { label: 'Technique', value: 'TECHNICAL' },
          { label: 'Métier', value: 'BUSINESS' },
          { label: 'Support', value: 'SUPPORT' }
        ],
        type: 'dropdown',
        placeholder: 'Sélectionner',
        labelText: 'Catégorie'
      },
      {
        col: 2,
        data: [
          { label: 'Tous', value: '' },
          { label: 'Junior', value: 'JUNIOR' },
          { label: 'Intermédiaire', value: 'INTERMEDIATE' },
          { label: 'Senior', value: 'SENIOR' },
          { label: 'Expert', value: 'EXPERT' }
        ],
        type: 'dropdown',
        placeholder: 'Sélectionner',
        labelText: 'Niveau'
      }
    ];
  }

  loadPositions(): void {
    this.isLoading = true;
    
    // Mock data - replace with actual API call
    setTimeout(() => {
      this.positions = [
        {
          id: '1',
          code: 'P001',
          label: 'Directeur Général',
          description: 'Responsable de la direction générale de l\'organisation',
          category: 'MANAGEMENT',
          level: 'EXPERT',
          isActive: true,
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01')
        },
        {
          id: '2',
          code: 'P002',
          label: 'Responsable RH',
          description: 'Gestion des ressources humaines et du développement des compétences',
          category: 'MANAGEMENT',
          level: 'SENIOR',
          isActive: true,
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01')
        },
        {
          id: '3',
          code: 'P003',
          label: 'Ingénieur Qualité',
          description: 'Gestion de la qualité et des processus',
          category: 'TECHNICAL',
          level: 'SENIOR',
          isActive: true,
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01')
        }
      ];
      
      this.totalItems = this.positions.length;
      this.isLoading = false;
    }, 1000);
  }

  // Create Position
  openCreateModal(): void {
    this.createForm.reset({ isActive: true });
    this.showCreateModal = true;
  }

  createPosition(): void {
    if (this.createForm.valid) {
      const newPosition: Position = {
        id: Date.now().toString(),
        ...this.createForm.value,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      this.positions.unshift(newPosition);
      this.totalItems = this.positions.length;
      this.showCreateModal = false;
      this.createForm.reset();
      
      // Show success message
      this.notificationService.success('Position créée avec succès');
    }
  }

  // Edit Position
  openEditModal(position: Position): void {
    this.selectedPosition = position;
    this.editForm.patchValue(position);
    this.showEditModal = true;
  }

  updatePosition(): void {
    if (this.editForm.valid && this.selectedPosition) {
      const index = this.positions.findIndex(p => p.id === this.selectedPosition?.id);
      if (index !== -1) {
        this.positions[index] = {
          ...this.positions[index],
          ...this.editForm.value,
          updatedAt: new Date()
        };
        this.showEditModal = false;
        this.selectedPosition = null;
        
        // Show success message
        this.notificationService.success('Position mise à jour avec succès');
      }
    }
  }

  // Delete Position
  openDeleteModal(position: Position): void {
    this.selectedPosition = position;
    this.showDeleteModal = true;
  }

  deletePosition(): void {
    if (this.selectedPosition) {
      this.positions = this.positions.filter(p => p.id !== this.selectedPosition?.id);
      this.totalItems = this.positions.length;
      this.showDeleteModal = false;
      this.selectedPosition = null;
      
      // Show success message
      this.notificationService.success('Position supprimée avec succès');
    }
  }

  // Search & Filter
  onSearch(term: string): void {
    this.searchTerm = term;
    this.currentPage = 1;
    // Implement search logic here
  }

  onFilter(): void {
    this.currentPage = 1;
    // Implement filter logic here
  }

  // Navigation
  goToSkillsAssignment(): void {
    this.router.navigate(['/positions/skills-assignment']);
  }

  goToEntityAssignment(): void {
    this.router.navigate(['/positions/entity-assignment']);
  }

  // Utility methods
  getCategoryLabel(code: string): string {
    return this.categories.find(cat => cat.code === code)?.label || code;
  }

  getLevelLabel(code: string): string {
    return this.levels.find(level => level.code === code)?.label || code;
  }

  getStatusBadgeClass(isActive: boolean): string {
    return isActive ? 'badge bg-success' : 'badge bg-secondary';
  }

  getStatusLabel(isActive: boolean): string {
    return isActive ? 'Actif' : 'Inactif';
  }
}
