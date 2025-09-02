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
import { DropdownModule } from 'primeng/dropdown';
import { DialogModule } from 'primeng/dialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';
import { InputNumberModule } from 'primeng/inputnumber';
import { MultiSelectModule } from 'primeng/multiselect';
import { CheckboxModule } from 'primeng/checkbox';
import { FilterComponent } from '@components/filter/filter.component';

// Shared Components
import { SearchComponent } from '@presenter/components/table/search/search.component';

// Models
interface Position {
  id: string;
  code: string;
  label: string;
  category: string;
  level: string;
  isActive: boolean;
}

interface Entity {
  id: string;
  code: string;
  label: string;
  type: string;
  parentId?: string;
  isActive: boolean;
}

interface PositionEntity {
  id: string;
  positionId: string;
  positionCode: string;
  positionLabel: string;
  entityId: string;
  entityCode: string;
  entityLabel: string;
  headcount: number;
  isActive: boolean;
}

@Component({
  selector: 'app-entity-assignment',
  templateUrl: './entity-assignment.component.html',
  styleUrls: ['./entity-assignment.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    DropdownModule,
    DialogModule,
    ConfirmDialogModule,

    TooltipModule,
    InputNumberModule,
    MultiSelectModule,
    CheckboxModule,
          FilterComponent,
    SearchComponent
  ],
  providers: [ConfirmationService]
})
export class EntityAssignmentComponent implements OnInit {
  // Data
  positions: Position[] = [];
  entities: Entity[] = [];
  positionEntities: PositionEntity[] = [];
  
  // UI State
  isLoading = false;
  showAssignmentModal = false;
  showBulkAssignmentModal = false;
  showDeleteModal = false;
  selectedPositionEntity: PositionEntity | null = null;
  
  // Forms
  assignmentForm: FormGroup;
  bulkAssignmentForm: FormGroup;
  
  // Pagination
  currentPage: number = 1;
  itemsPerPage: number = 10;
  totalItems = 0;
  
  // Search & Filter
  searchTerm = '';
  selectedPosition = '';
  selectedEntity = '';
  
  // Filter criteria for the filter component
  filterItems: any[] = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private notificationService: NotificationService
  ) {
    this.assignmentForm = this.fb.group({
      positionId: ['', Validators.required],
      entityId: ['', Validators.required],
      headcount: [1, [Validators.required, Validators.min(1)]],
      isActive: [true]
    });

    this.bulkAssignmentForm = this.fb.group({
      positionId: ['', Validators.required],
      entityIds: [[], Validators.required],
      defaultHeadcount: [1, [Validators.required, Validators.min(1)]],
      isActive: [true]
    });
  }

  ngOnInit(): void {
    this.loadInitialData();
    this.loadPositionEntities();
  }

  onSearch(searchTerm: string): void {
    this.searchTerm = searchTerm;
    this.applyFilters();
  }

  onFilterChange(filters: any): void {
    // Handle filter changes from the filter component
    this.filterItems = filters;
    this.applyFilters();
  }

  private applyFilters(): void {
    // Apply search and filters to assignments
    // This is a simplified implementation
    // In a real application, you would filter the assignments based on filterItems
  }

  loadInitialData(): void {
    // Mock data - replace with actual API calls
    this.positions = [
      { id: '1', code: 'P001', label: 'Directeur Général', category: 'MANAGEMENT', level: 'EXPERT', isActive: true },
      { id: '2', code: 'P002', label: 'Responsable RH', category: 'MANAGEMENT', level: 'SENIOR', isActive: true },
      { id: '3', code: 'P003', label: 'Ingénieur Qualité', category: 'TECHNICAL', level: 'SENIOR', isActive: true }
    ];

    this.entities = [
      { id: '1', code: 'E001', label: 'Direction Générale', type: 'DIRECTION', isActive: true },
      { id: '2', code: 'E002', label: 'Ressources Humaines', type: 'DEPARTMENT', parentId: '1', isActive: true },
      { id: '3', code: 'E003', label: 'Qualité & Sécurité', type: 'DEPARTMENT', parentId: '1', isActive: true },
      { id: '4', code: 'E004', label: 'Production', type: 'DEPARTMENT', parentId: '1', isActive: true }
    ];

    // Initialize filter options
    this.filterItems = [
      {
        col: 2,
        data: [
          { label: 'Tous', value: '' },
          { label: 'Management', value: 'MANAGEMENT' },
          { label: 'Technique', value: 'TECHNICAL' },
          { label: 'Métier', value: 'BUSINESS' },
          { label: 'Support', value: 'SUPPORT' }
        ],
        type: 'dropdown',
        placeholder: 'Sélectionner',
        labelText: 'Catégorie de poste'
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
        labelText: 'Niveau de poste'
      },
      {
        col: 2,
        data: [
          { label: 'Toutes', value: '' },
          { label: 'Direction', value: 'DIRECTION' },
          { label: 'Département', value: 'DEPARTMENT' },
          { label: 'Service', value: 'SERVICE' },
          { label: 'Unité', value: 'UNIT' }
        ],
        type: 'dropdown',
        placeholder: 'Sélectionner',
        labelText: 'Type d\'entité'
      },
      {
        col: 2,
        data: [
          { label: 'Tous', value: '' },
          { label: 'Actif', value: 'true' },
          { label: 'Inactif', value: 'false' }
        ],
        type: 'dropdown',
        placeholder: 'Sélectionner',
        labelText: 'Statut'
      }
    ];
  }

  loadPositionEntities(): void {
    this.isLoading = true;
    
    // Mock data - replace with actual API call
    setTimeout(() => {
      this.positionEntities = [
        {
          id: '1',
          positionId: '1',
          positionCode: 'P001',
          positionLabel: 'Directeur Général',
          entityId: '1',
          entityCode: 'E001',
          entityLabel: 'Direction Générale',
          headcount: 1,
          isActive: true
        },
        {
          id: '2',
          positionId: '2',
          positionCode: 'P002',
          positionLabel: 'Responsable RH',
          entityId: '2',
          entityCode: 'E002',
          entityLabel: 'Ressources Humaines',
          headcount: 1,
          isActive: true
        },
        {
          id: '3',
          positionId: '3',
          positionCode: 'P003',
          positionLabel: 'Ingénieur Qualité',
          entityId: '3',
          entityCode: 'E003',
          entityLabel: 'Qualité & Sécurité',
          headcount: 2,
          isActive: true
        }
      ];
      
      this.totalItems = this.positionEntities.length;
      this.isLoading = false;
    }, 1000);
  }

  getTotalPages(): number {
    return Math.ceil(this.positionEntities.length / this.itemsPerPage);
  }

  // Create Assignment
  openAssignmentModal(): void {
    this.assignmentForm.reset({ headcount: 1, isActive: true });
    this.showAssignmentModal = true;
  }

  createAssignment(): void {
    if (this.assignmentForm.valid) {
      const formValue = this.assignmentForm.value;
      const position = this.positions.find(p => p.id === formValue.positionId);
      const entity = this.entities.find(e => e.id === formValue.entityId);
      
      if (position && entity) {
        const newAssignment: PositionEntity = {
          id: Date.now().toString(),
          positionId: formValue.positionId,
          positionCode: position.code,
          positionLabel: position.label,
          entityId: formValue.entityId,
          entityCode: entity.code,
          entityLabel: entity.label,
          headcount: formValue.headcount,
          isActive: formValue.isActive
        };

        this.positionEntities.unshift(newAssignment);
        this.totalItems = this.positionEntities.length;
        this.showAssignmentModal = false;
        this.assignmentForm.reset();
        
        this.notificationService.success('Affectation créée avec succès');
      }
    }
  }

  // Bulk Assignment
  openBulkAssignmentModal(): void {
    this.bulkAssignmentForm.reset({ defaultHeadcount: 1, isActive: true });
    this.showBulkAssignmentModal = true;
  }

  createBulkAssignment(): void {
    if (this.bulkAssignmentForm.valid) {
      const formValue = this.bulkAssignmentForm.value;
      const position = this.positions.find(p => p.id === formValue.positionId);
      
      if (position) {
        formValue.entityIds.forEach((entityId: string) => {
          const entity = this.entities.find(e => e.id === entityId);
          if (entity) {
            const newAssignment: PositionEntity = {
              id: Date.now().toString() + Math.random(),
              positionId: formValue.positionId,
              positionCode: position.code,
              positionLabel: position.label,
              entityId: entityId,
              entityCode: entity.code,
              entityLabel: entity.label,
              headcount: formValue.defaultHeadcount,
              isActive: formValue.isActive
            };

            this.positionEntities.unshift(newAssignment);
          }
        });
        
        this.totalItems = this.positionEntities.length;
        this.showBulkAssignmentModal = false;
        this.bulkAssignmentForm.reset();
        
        this.notificationService.success('Affectations en masse créées avec succès');
      }
    }
  }

  // Edit Assignment
  openEditModal(assignment: PositionEntity): void {
    this.selectedPositionEntity = assignment;
    this.assignmentForm.patchValue({
      positionId: assignment.positionId,
      entityId: assignment.entityId,
      headcount: assignment.headcount,
      isActive: assignment.isActive
    });
    this.showAssignmentModal = true;
  }

  updateAssignment(): void {
    if (this.assignmentForm.valid && this.selectedPositionEntity) {
      const formValue = this.assignmentForm.value;
      const position = this.positions.find(p => p.id === formValue.positionId);
      const entity = this.entities.find(e => e.id === formValue.entityId);
      
      if (position && entity) {
        const index = this.positionEntities.findIndex(pe => pe.id === this.selectedPositionEntity?.id);
        if (index !== -1) {
          this.positionEntities[index] = {
            ...this.positionEntities[index],
            positionCode: position.code,
            positionLabel: position.label,
            entityCode: entity.code,
            entityLabel: entity.label,
            headcount: formValue.headcount,
            isActive: formValue.isActive
          };
          
          this.showAssignmentModal = false;
          this.selectedPositionEntity = null;
          
          this.notificationService.success('Affectation mise à jour avec succès');
        }
      }
    }
  }

  // Delete Assignment
  openDeleteModal(assignment: PositionEntity): void {
    this.selectedPositionEntity = assignment;
    this.showDeleteModal = true;
  }

  deleteAssignment(): void {
    if (this.selectedPositionEntity) {
      this.positionEntities = this.positionEntities.filter(pe => pe.id !== this.selectedPositionEntity?.id);
      this.totalItems = this.positionEntities.length;
      this.showDeleteModal = false;
      this.selectedPositionEntity = null;
      
      this.notificationService.success('Affectation supprimée avec succès');
    }
  }

  // Search & Filter
  onFilter(): void {
    this.currentPage = 1;
  }

  // Navigation
  goToCreatePosition(): void {
    this.router.navigate(['/positions/create']);
  }

  goToCreateEntity(): void {
    this.router.navigate(['/entities/create']);
  }

  // Utility methods
  getPositionLabel(id: string): string {
    return this.positions.find(p => p.id === id)?.label || id;
  }

  getEntityLabel(id: string): string {
    return this.entities.find(e => e.id === id)?.label || id;
  }

  getStatusBadgeClass(isActive: boolean): string {
    return isActive ? 'badge bg-success' : 'badge bg-secondary';
  }

  getStatusLabel(isActive: boolean): string {
    return isActive ? 'Actif' : 'Inactif';
  }

  // Check if assignment already exists
  assignmentExists(positionId: string, entityId: string): boolean {
    return this.positionEntities.some(pe => pe.positionId === positionId && pe.entityId === entityId);
  }
}
