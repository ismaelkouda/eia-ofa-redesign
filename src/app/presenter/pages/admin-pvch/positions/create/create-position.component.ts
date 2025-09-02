import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ConfirmationService } from 'primeng/api';
import { NotificationService } from '@core/services/notification.service';
import { PositionService, CreatePositionRequest, UpdatePositionRequest, Position } from '@core/services/position.service';

// PrimeNG Components
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';

// Shared Components
import { SearchComponent } from '@presenter/components/table/search/search.component';
import { FilterComponent } from '@components/filter/filter.component';

// Models - Interface Position importée du service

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
    DialogModule,
    ConfirmDialogModule,
    TooltipModule,
    FilterComponent,
    SearchComponent
  ],
  providers: [ConfirmationService]
})
export class CreatePositionComponent implements OnInit {
  // Data
  positions: Position[] = [];
  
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
    private notificationService: NotificationService,
    private positionService: PositionService
  ) {
    this.createForm = this.fb.group({
      code: ['', [Validators.required, Validators.minLength(3)]],
      name: ['', [Validators.required, Validators.minLength(3)]]
    });

    this.editForm = this.fb.group({
      id: [''],
      code: ['', [Validators.required, Validators.minLength(3)]],
      name: ['', [Validators.required, Validators.minLength(3)]]
    });
  }

  ngOnInit(): void {
    this.loadInitialData();
    this.loadPositions();
  }

  loadInitialData(): void {
    // Initialize simple filter options
    this.filterItems = [
      {
        col: 2,
        data: [],
        type: 'input',
        placeholder: 'Rechercher par code...',
        labelText: 'Code'
      },
      {
        col: 2,
        data: [],
        type: 'input',
        placeholder: 'Rechercher par nom...',
        labelText: 'Nom'
      }
    ];
  }

  loadPositions(): void {
    this.isLoading = true;
    
    this.positionService.getPositions().subscribe({
      next: (response) => {
        this.isLoading = false;
        
        if (!response.error) {
          this.positions = response.data;
          this.totalItems = this.positions.length;
        } else {
          this.notificationService.error(response.message || 'Erreur lors du chargement des postes');
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Erreur API Get Positions:', error);
        this.notificationService.error('Erreur lors du chargement des postes. Veuillez réessayer.');
      }
    });
  }

  refreshPositions(): void {
    this.loadPositions();
  }

  // Create Position
  openCreateModal(): void {
    this.createForm.reset();
    this.showCreateModal = true;
  }

  createPosition(): void {
    if (this.createForm.valid) {
      this.isLoading = true;
      
      // Préparer les données pour l'API
      const positionData: CreatePositionRequest = {
        code: this.createForm.value.code,
        name: this.createForm.value.name
      };

      this.positionService.createPosition(positionData).subscribe({
        next: (response) => {
          this.isLoading = false;
          
          if (!response.error) {
            this.showCreateModal = false;
            this.createForm.reset();
            
            // Recharger la liste des postes
            this.loadPositions();
            
            // Show success message
            this.notificationService.success(response.message || 'Position créée avec succès');
          } else {
            this.notificationService.error(response.message || 'Erreur lors de la création du poste');
          }
        },
        error: (error) => {
          this.isLoading = false;
          console.error('Erreur API Create Position:', error);
          this.notificationService.error('Erreur lors de la création du poste. Veuillez réessayer.');
        }
      });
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
      this.isLoading = true;
      
      // Préparer les données pour l'API
      const positionData: UpdatePositionRequest = {
        code: this.editForm.value.code,
        name: this.editForm.value.name
      };

      this.positionService.updatePosition(this.selectedPosition.id, positionData).subscribe({
        next: (response) => {
          this.isLoading = false;
          
          if (!response.error) {
            this.showEditModal = false;
            this.selectedPosition = null;
            
            // Recharger la liste des postes
            this.loadPositions();
            
            // Show success message
            this.notificationService.success(response.message || 'Position mise à jour avec succès');
          } else {
            this.notificationService.error(response.message || 'Erreur lors de la mise à jour du poste');
          }
        },
        error: (error) => {
          this.isLoading = false;
          console.error('Erreur API Update Position:', error);
          this.notificationService.error('Erreur lors de la mise à jour du poste. Veuillez réessayer.');
        }
      });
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
  // Supprimées car plus nécessaires avec le payload simplifié
}
