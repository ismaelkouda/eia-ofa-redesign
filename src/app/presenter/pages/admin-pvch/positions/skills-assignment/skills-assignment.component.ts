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

// Shared Components
import { FilterComponent } from '@components/filter/filter.component';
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

interface Skill {
  id: string;
  code: string;
  label: string;
  category: string;
  description: string;
  isActive: boolean;
}

interface PositionSkill {
  id: string;
  positionId: string;
  positionCode: string;
  positionLabel: string;
  skillId: string;
  skillCode: string;
  skillLabel: string;
  requiredLevel: string;
  isRequired: boolean;
  isActive: boolean;
}

interface SkillLevel {
  code: string;
  label: string;
}

@Component({
  selector: 'app-skills-assignment',
  templateUrl: './skills-assignment.component.html',
  styleUrls: ['./skills-assignment.component.scss'],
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
export class SkillsAssignmentComponent implements OnInit {
  // Data
  positions: Position[] = [];
  skills: Skill[] = [];
  positionSkills: PositionSkill[] = [];
  skillLevels: SkillLevel[] = [];
  
  // UI State
  isLoading = false;
  showAssignmentModal = false;
  showBulkAssignmentModal = false;
  showDeleteModal = false;
  selectedPositionSkill: PositionSkill | null = null;
  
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
  selectedSkill = '';
  selectedLevel = '';
  
  // Filter criteria for the filter component
  filterItems: any[] = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private notificationService: NotificationService
  ) {
    this.assignmentForm = this.fb.group({
      positionId: ['', Validators.required],
      skillId: ['', Validators.required],
      requiredLevel: ['', Validators.required],
      isRequired: [true],
      isActive: [true]
    });

    this.bulkAssignmentForm = this.fb.group({
      positionId: ['', Validators.required],
      skillIds: [[], Validators.required],
      defaultLevel: ['', Validators.required],
      isRequired: [true],
      isActive: [true]
    });
  }

  ngOnInit(): void {
    this.loadInitialData();
    this.loadPositionSkills();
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

    this.skills = [
      { id: '1', code: 'C001', label: 'Leadership', category: 'SOFT_SKILLS', description: 'Capacité à diriger une équipe', isActive: true },
      { id: '2', code: 'C002', label: 'Communication', category: 'SOFT_SKILLS', description: 'Capacité à communiquer efficacement', isActive: true },
      { id: '3', code: 'C003', label: 'Gestion de projet', category: 'MANAGEMENT', description: 'Planification et suivi de projets', isActive: true },
      { id: '4', code: 'C004', label: 'Analyse financière', category: 'TECHNICAL', description: 'Analyse des données financières', isActive: true },
      { id: '5', code: 'C005', label: 'Développement d\'équipe', category: 'MANAGEMENT', description: 'Formation et développement des collaborateurs', isActive: true }
    ];

    this.skillLevels = [
      { code: 'BASIC', label: 'Notions de base' },
      { code: 'INTERMEDIATE', label: 'Niveau intermédiaire' },
      { code: 'ADVANCED', label: 'Niveau avancé' },
      { code: 'EXPERT', label: 'Niveau expert' }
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
        labelText: 'Poste'
      },
      {
        col: 2,
        data: [
          { label: 'Toutes', value: '' },
          { label: 'Soft Skills', value: 'SOFT_SKILLS' },
          { label: 'Management', value: 'MANAGEMENT' },
          { label: 'Technique', value: 'TECHNICAL' },
          { label: 'Langues', value: 'LANGUAGES' }
        ],
        type: 'dropdown',
        placeholder: 'Sélectionner',
        labelText: 'Compétence'
      },
      {
        col: 2,
        data: [
          { label: 'Tous', value: '' },
          { label: 'Notions de base', value: 'BASIC' },
          { label: 'Niveau intermédiaire', value: 'INTERMEDIATE' },
          { label: 'Niveau avancé', value: 'ADVANCED' },
          { label: 'Niveau expert', value: 'EXPERT' }
        ],
        type: 'dropdown',
        placeholder: 'Sélectionner',
        labelText: 'Niveau requis'
      },
      {
        col: 2,
        data: [
          { label: 'Tous', value: '' },
          { label: 'Obligatoire', value: 'true' },
          { label: 'Optionnel', value: 'false' }
        ],
        type: 'dropdown',
        placeholder: 'Sélectionner',
        labelText: 'Type de compétence'
      }
    ];
  }

  loadPositionSkills(): void {
    this.isLoading = true;
    
    // Mock data - replace with actual API call
    setTimeout(() => {
      this.positionSkills = [
        {
          id: '1',
          positionId: '1',
          positionCode: 'P001',
          positionLabel: 'Directeur Général',
          skillId: '1',
          skillCode: 'C001',
          skillLabel: 'Leadership',
          requiredLevel: 'EXPERT',
          isRequired: true,
          isActive: true
        },
        {
          id: '2',
          positionId: '1',
          positionCode: 'P001',
          positionLabel: 'Directeur Général',
          skillId: '2',
          skillCode: 'C002',
          skillLabel: 'Communication',
          requiredLevel: 'EXPERT',
          isRequired: true,
          isActive: true
        },
        {
          id: '3',
          positionId: '2',
          positionCode: 'P002',
          positionLabel: 'Responsable RH',
          skillId: '2',
          skillCode: 'C002',
          skillLabel: 'Communication',
          requiredLevel: 'ADVANCED',
          isRequired: true,
          isActive: true
        },
        {
          id: '4',
          positionId: '2',
          positionCode: 'P002',
          positionLabel: 'Responsable RH',
          skillId: '5',
          skillCode: 'C005',
          skillLabel: 'Développement d\'équipe',
          requiredLevel: 'ADVANCED',
          isRequired: true,
          isActive: true
        }
      ];
      
      this.totalItems = this.positionSkills.length;
      this.isLoading = false;
    }, 1000);
  }

  getTotalPages(): number {
    return Math.ceil(this.positionSkills.length / this.itemsPerPage);
  }

  // Create Assignment
  openAssignmentModal(): void {
    this.assignmentForm.reset({ isRequired: true, isActive: true });
    this.showAssignmentModal = true;
  }

  createAssignment(): void {
    if (this.assignmentForm.valid) {
      const formValue = this.assignmentForm.value;
      const position = this.positions.find(p => p.id === formValue.positionId);
      const skill = this.skills.find(s => s.id === formValue.skillId);
      
      if (position && skill) {
        const newAssignment: PositionSkill = {
          id: Date.now().toString(),
          positionId: formValue.positionId,
          positionCode: position.code,
          positionLabel: position.label,
          skillId: formValue.skillId,
          skillCode: skill.code,
          skillLabel: skill.label,
          requiredLevel: formValue.requiredLevel,
          isRequired: formValue.isRequired,
          isActive: formValue.isActive
        };

        this.positionSkills.unshift(newAssignment);
        this.totalItems = this.positionSkills.length;
        this.showAssignmentModal = false;
        this.assignmentForm.reset();
        
        this.notificationService.success('Affectation créée avec succès');
      }
    }
  }

  // Bulk Assignment
  openBulkAssignmentModal(): void {
    this.bulkAssignmentForm.reset({ isRequired: true, isActive: true });
    this.showBulkAssignmentModal = true;
  }

  createBulkAssignment(): void {
    if (this.bulkAssignmentForm.valid) {
      const formValue = this.bulkAssignmentForm.value;
      const position = this.positions.find(p => p.id === formValue.positionId);
      
      if (position) {
        formValue.skillIds.forEach((skillId: string) => {
          const skill = this.skills.find(s => s.id === skillId);
          if (skill) {
            const newAssignment: PositionSkill = {
              id: Date.now().toString() + Math.random(),
              positionId: formValue.positionId,
              positionCode: position.code,
              positionLabel: position.label,
              skillId: skillId,
              skillCode: skill.code,
              skillLabel: skill.label,
              requiredLevel: formValue.defaultLevel,
              isRequired: formValue.isRequired,
              isActive: formValue.isActive
            };

            this.positionSkills.unshift(newAssignment);
          }
        });
        
        this.totalItems = this.positionSkills.length;
        this.showBulkAssignmentModal = false;
        this.bulkAssignmentForm.reset();
        
        this.notificationService.success('Affectations en masse créées avec succès');
      }
    }
  }

  // Edit Assignment
  openEditModal(assignment: PositionSkill): void {
    this.selectedPositionSkill = assignment;
    this.assignmentForm.patchValue({
      positionId: assignment.positionId,
      skillId: assignment.skillId,
      requiredLevel: assignment.requiredLevel,
      isRequired: assignment.isRequired,
      isActive: assignment.isActive
    });
    this.showAssignmentModal = true;
  }

  updateAssignment(): void {
    if (this.assignmentForm.valid && this.selectedPositionSkill) {
      const formValue = this.assignmentForm.value;
      const position = this.positions.find(p => p.id === formValue.positionId);
      const skill = this.skills.find(s => s.id === formValue.skillId);
      
      if (position && skill) {
        const index = this.positionSkills.findIndex(ps => ps.id === this.selectedPositionSkill?.id);
        if (index !== -1) {
          this.positionSkills[index] = {
            ...this.positionSkills[index],
            positionCode: position.code,
            positionLabel: position.label,
            skillCode: skill.code,
            skillLabel: skill.label,
            requiredLevel: formValue.requiredLevel,
            isRequired: formValue.isRequired,
            isActive: formValue.isActive
          };
          
          this.showAssignmentModal = false;
          this.selectedPositionSkill = null;
          
          this.notificationService.success('Affectation mise à jour avec succès');
        }
      }
    }
  }

  // Delete Assignment
  openDeleteModal(assignment: PositionSkill): void {
    this.selectedPositionSkill = assignment;
    this.showDeleteModal = true;
  }

  deleteAssignment(): void {
    if (this.selectedPositionSkill) {
      this.positionSkills = this.positionSkills.filter(ps => ps.id !== this.selectedPositionSkill?.id);
      this.totalItems = this.positionSkills.length;
      this.showDeleteModal = false;
      this.selectedPositionSkill = null;
      
      this.notificationService.success('Affectation supprimée avec succès');
    }
  }

  // Search & Filter
  onFilter(): void {
    this.currentPage = 1;
    // Implement filter logic here
  }

  // Navigation
  goToCreatePosition(): void {
    this.router.navigate(['/positions/create']);
  }

  goToCreateSkill(): void {
    this.router.navigate(['/skills/create']);
  }

  // Utility methods
  getPositionLabel(id: string): string {
    return this.positions.find(p => p.id === id)?.label || id;
  }

  getSkillLabel(id: string): string {
    return this.skills.find(s => s.id === id)?.label || id;
  }

  getLevelLabel(code: string): string {
    return this.skillLevels.find(level => level.code === code)?.label || code;
  }

  getStatusBadgeClass(isActive: boolean): string {
    return isActive ? 'badge bg-success' : 'badge bg-secondary';
  }

  getStatusLabel(isActive: boolean): string {
    return isActive ? 'Actif' : 'Inactif';
  }

  getRequiredBadgeClass(isRequired: boolean): string {
    return isRequired ? 'badge bg-warning' : 'badge bg-info';
  }

  getRequiredLabel(isRequired: boolean): string {
    return isRequired ? 'Obligatoire' : 'Optionnel';
  }

  // Check if assignment already exists
  assignmentExists(positionId: string, skillId: string): boolean {
    return this.positionSkills.some(ps => ps.positionId === positionId && ps.skillId === skillId);
  }
}
