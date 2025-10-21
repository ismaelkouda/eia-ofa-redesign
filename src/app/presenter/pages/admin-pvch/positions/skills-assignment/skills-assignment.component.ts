import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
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
import { SkillsAffectedService } from '@core/services/skills-affected.service';
import { Pagination } from '@core/interfaces/pagination';
import { ActionButton, ColumnDefinition, TableActionButton } from '@core/interfaces/table';
import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
import { TableComponent } from '@components/table/table.component';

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
    ActionButtonsComponent,
    TableComponent,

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
  data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };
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

  loading = false;
  positionCode = '';
  columns: ColumnDefinition[] = [];
  actionButtons: ActionButton[];
  actionButtonsTable: TableActionButton[];

  globalFilterFields = [
    'positionCode',
    'positionName',
    'skills_count',
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private notificationService: NotificationService,
    private skillsAffectedService: SkillsAffectedService,
    private activatedRoute: ActivatedRoute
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
    this.loadCompetencesListData(this.data.currentPage);
    this.loadPositionSkills();
    this.initFilterItems();
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.actionButtonsTable = this.initActionButtonsTable();
  }

  private initFilterItems() {
    this.filterItems = [
      {
        col: 3,
        data: '',
        type: 'input',
        value: this.positionCode,
        placeholder: 'Ex: 1493',
        labelText: 'Code',
        callbackFunction: this.callbackFunctionCode.bind(this),
      }
    ];
  }

  callbackFunctionCode(value: any) {
    this.positionCode = value;
  }

  private initColumns(): ColumnDefinition[] {
    return [
      { field: 'positionCode', header: 'CODE POSTE', width: '400' },
      {
        field: 'positionName',
        header: 'NOM DU POSTE',
        width: '500'
      },
      {
        field: 'skills_count',
        header: '# COMPETENCES',
        centerAlign: true,
        isButton: true,
        width: '200'
      },
    ];
  }

  private initActionButtons() {
    return [
      {
        label: 'Rafraîchir',
        icon: 'pi pi-refresh',
        styleClass: 'p-button-lg p-button-rounded btn-custom-dark mr-10',
        action: 'refresh',
      },
      {
        label: 'Exporter',
        icon: 'pi pi-file-excel',
        styleClass: 'p-button-lg p-button-rounded btn-excel mr-10',
        action: 'export-xls',
      },
    ];
  }

  private initActionButtonsTable(): TableActionButton[] {
    return [
      {
        label: 'Affecter',
        icon: 'pi pi-arrow-right-arrow-left',
        styleClass: 'btn btn-info btn-sm action-btn',
        callback: (rowData: any) => this.navigateByUrl(rowData, 'assignment'),
      },
    ];
  }


  navigateByUrl(data: any, action: 'edit' | 'view' | 'assignment' | 'view-post' = 'view-post'): void {

    const routePath =
      action === 'edit'
        ? `${data?.positionCode}/edit`
        : action === 'view-post'
          ? `${data?.positionCode}/${data?.positionName}/posts`
          : action === 'assignment'
            ? `${data?.positionCode}/${data?.positionName}/posts/assignment`
            : `${data?.positionCode}/details`;
    this.router.navigate([routePath], { relativeTo: this.activatedRoute });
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

  loadCompetencesListData(currentPage: number): void {
    this.loading = true;
    this.skillsAffectedService.getCompetences(currentPage, this.positionCode)
      .subscribe({
        next: (result) => {
          if (!result.error && result.data) {
            this.data = result.data;
            this.positionSkills = result.data.data;
          }
          this.loading = false;
        },
        error: (err) => {
          console.error('Erreur de requête', err);
          this.loading = false;
        },
      });
  }

  onActionTriggered(action: string) {

  }

  loadPositionSkills(): void {
    this.isLoading = true;

    this.skillsAffectedService.getSkillsAffected().subscribe({

      next: (response) => {
        this.isLoading = false;

        if (!response.error) {
          // this.skills = response.data;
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
