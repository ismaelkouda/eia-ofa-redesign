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
import { MultiSelectModule } from 'primeng/multiselect';

// Shared Components
import { FilterComponent } from '@components/filter/filter.component';
import { SearchComponent } from '@presenter/components/table/search/search.component';

// Models
interface Skill {
  id: string;
  code: string;
  label: string;
  description: string;
  category: string;
  subcategory: string;
  difficulty: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface SkillCategory {
  code: string;
  label: string;
}

interface SkillSubcategory {
  code: string;
  label: string;
  categoryCode: string;
}

interface SkillDifficulty {
  code: string;
  label: string;
  level: number;
}

@Component({
  selector: 'app-create-skill',
  templateUrl: './create-skill.component.html',
  styleUrls: ['./create-skill.component.scss'],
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
    MultiSelectModule,
          FilterComponent,
    SearchComponent
  ],
  providers: [ConfirmationService]
})
export class CreateSkillComponent implements OnInit {
  // Data
  skills: Skill[] = [];
  categories: SkillCategory[] = [];
  subcategories: SkillSubcategory[] = [];
  difficulties: SkillDifficulty[] = [];
  
  // UI State
  isLoading = false;
  showCreateModal = false;
  showEditModal = false;
  showDeleteModal = false;
  selectedSkill: Skill | null = null;
  
  // Forms
  createForm: FormGroup;
  editForm: FormGroup;
  
  // Pagination
  currentPage: number = 1;
  itemsPerPage: number = 10;
  totalItems = 0;
  
  // Search & Filter
  searchTerm = '';
  selectedCategory = '';
  selectedDifficulty = '';
  
  // Filter criteria for the filter component
  filterItems: any[] = [];
  
  // Filtered subcategories for dynamic filtering
  filteredSubcategories: any[] = [];
  filteredEditSubcategories: any[] = [];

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
      subcategory: ['', Validators.required],
      difficulty: ['', Validators.required],
      isActive: [true]
    });

    this.editForm = this.fb.group({
      id: [''],
      code: ['', [Validators.required, Validators.minLength(3)]],
      label: ['', [Validators.required, Validators.minLength(5)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      category: ['', Validators.required],
      subcategory: ['', Validators.required],
      difficulty: ['', Validators.required],
      isActive: [true]
    });
  }

  ngOnInit(): void {
    this.loadInitialData();
    this.loadSkills();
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
    // Apply search and filters to skills
    // This is a simplified implementation
    // In a real application, you would filter the skills based on filterItems
  }

  // Handle category change to filter subcategories
  onCategoryChange(event: any): void {
    const selectedCategory = event.value;
    if (selectedCategory) {
      this.filteredSubcategories = this.subcategories.filter(
        sub => sub.categoryCode === selectedCategory
      );
      // Reset subcategory selection when category changes
      this.createForm.patchValue({ subcategory: '' });
    } else {
      this.filteredSubcategories = [];
    }
  }

  // Handle edit category change to filter subcategories
  onEditCategoryChange(event: any): void {
    const selectedCategory = event.value;
    if (selectedCategory) {
      this.filteredEditSubcategories = this.subcategories.filter(
        sub => sub.categoryCode === selectedCategory
      );
      // Reset subcategory selection when category changes
      this.editForm.patchValue({ subcategory: '' });
    } else {
      this.filteredEditSubcategories = [];
    }
  }

  loadInitialData(): void {
    // Mock data - replace with actual API calls
    this.categories = [
      { code: 'TECHNICAL', label: 'Compétences Techniques' },
      { code: 'SOFT_SKILLS', label: 'Compétences Comportementales' },
      { code: 'MANAGEMENT', label: 'Compétences Managériales' },
      { code: 'LANGUAGES', label: 'Langues' },
      { code: 'CERTIFICATIONS', label: 'Certifications' }
    ];

    this.subcategories = [
      { code: 'PROGRAMMING', label: 'Programmation', categoryCode: 'TECHNICAL' },
      { code: 'DATABASE', label: 'Bases de données', categoryCode: 'TECHNICAL' },
      { code: 'NETWORKING', label: 'Réseaux', categoryCode: 'TECHNICAL' },
      { code: 'COMMUNICATION', label: 'Communication', categoryCode: 'SOFT_SKILLS' },
      { code: 'LEADERSHIP', label: 'Leadership', categoryCode: 'SOFT_SKILLS' },
      { code: 'TEAM_MANAGEMENT', label: 'Gestion d\'équipe', categoryCode: 'MANAGEMENT' },
      { code: 'PROJECT_MANAGEMENT', label: 'Gestion de projet', categoryCode: 'MANAGEMENT' },
      { code: 'ENGLISH', label: 'Anglais', categoryCode: 'LANGUAGES' },
      { code: 'FRENCH', label: 'Français', categoryCode: 'LANGUAGES' },
      { code: 'ITIL', label: 'ITIL', categoryCode: 'CERTIFICATIONS' },
      { code: 'AGILE', label: 'Agile/Scrum', categoryCode: 'CERTIFICATIONS' }
    ];

    this.difficulties = [
      { code: 'BASIC', label: 'Basique', level: 1 },
      { code: 'INTERMEDIATE', label: 'Intermédiaire', level: 2 },
      { code: 'ADVANCED', label: 'Avancé', level: 3 },
      { code: 'EXPERT', label: 'Expert', level: 4 }
    ];

    // Initialize filter options
    this.filterItems = [
      {
        col: 2,
        data: [
          { label: 'Toutes', value: '' },
          { label: 'Compétences Techniques', value: 'TECHNICAL' },
          { label: 'Compétences Comportementales', value: 'SOFT_SKILLS' },
          { label: 'Compétences Managériales', value: 'MANAGEMENT' },
          { label: 'Langues', value: 'LANGUAGES' },
          { label: 'Certifications', value: 'CERTIFICATIONS' }
        ],
        type: 'dropdown',
        placeholder: 'Sélectionner',
        labelText: 'Catégorie'
      },
      {
        col: 2,
        data: [
          { label: 'Toutes', value: '' },
          { label: 'Programmation', value: 'PROGRAMMING' },
          { label: 'Bases de données', value: 'DATABASE' },
          { label: 'Réseaux', value: 'NETWORKING' },
          { label: 'Communication', value: 'COMMUNICATION' },
          { label: 'Leadership', value: 'LEADERSHIP' },
          { label: 'Gestion d\'équipe', value: 'TEAM_MANAGEMENT' },
          { label: 'Gestion de projet', value: 'PROJECT_MANAGEMENT' },
          { label: 'Anglais', value: 'ENGLISH' },
          { label: 'Français', value: 'FRENCH' }
        ],
        type: 'dropdown',
        placeholder: 'Sélectionner',
        labelText: 'Sous-catégorie'
      },
      {
        col: 2,
        data: [
          { label: 'Tous', value: '' },
          { label: 'Basique', value: 'BASIC' },
          { label: 'Intermédiaire', value: 'INTERMEDIATE' },
          { label: 'Avancé', value: 'ADVANCED' },
          { label: 'Expert', value: 'EXPERT' }
        ],
        type: 'dropdown',
        placeholder: 'Sélectionner',
        labelText: 'Niveau de difficulté'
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

  loadSkills(): void {
    this.isLoading = true;
    
    // Mock data - replace with actual API call
    setTimeout(() => {
      this.skills = [
        {
          id: '1',
          code: 'C001',
          label: 'Leadership',
          description: 'Capacité à diriger une équipe et à prendre des décisions stratégiques',
          category: 'SOFT_SKILLS',
          subcategory: 'LEADERSHIP',
          difficulty: 'ADVANCED',
          isActive: true,
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01')
        },
        {
          id: '2',
          code: 'C002',
          label: 'Communication',
          description: 'Capacité à communiquer efficacement à l\'oral et à l\'écrit',
          category: 'SOFT_SKILLS',
          subcategory: 'COMMUNICATION',
          difficulty: 'INTERMEDIATE',
          isActive: true,
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01')
        },
        {
          id: '3',
          code: 'C003',
          label: 'Gestion de projet',
          description: 'Planification, organisation et suivi de projets complexes',
          category: 'MANAGEMENT',
          subcategory: 'PROJECT_MANAGEMENT',
          difficulty: 'ADVANCED',
          isActive: true,
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01')
        },
        {
          id: '4',
          code: 'C004',
          label: 'Anglais',
          description: 'Maîtrise de l\'anglais technique et commercial',
          category: 'LANGUAGES',
          subcategory: 'ENGLISH',
          difficulty: 'INTERMEDIATE',
          isActive: true,
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01')
        }
      ];
      
      this.totalItems = this.skills.length;
      this.isLoading = false;
    }, 1000);
  }

  getTotalPages(): number {
    return Math.ceil(this.skills.length / this.itemsPerPage);
  }

  // Get subcategories for a specific category
  getSubcategoriesForCategory(categoryCode: string): SkillSubcategory[] {
    return this.subcategories.filter(sub => sub.categoryCode === categoryCode);
  }

  // Create Skill
  openCreateModal(): void {
    this.createForm.reset({ isActive: true });
    this.showCreateModal = true;
  }

  createSkill(): void {
    if (this.createForm.valid) {
      const newSkill: Skill = {
        id: Date.now().toString(),
        ...this.createForm.value,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      this.skills.unshift(newSkill);
      this.totalItems = this.skills.length;
      this.showCreateModal = false;
      this.createForm.reset();
      
      this.notificationService.success('Compétence créée avec succès');
    }
  }

  // Edit Skill
  openEditModal(skill: Skill): void {
    this.selectedSkill = skill;
    this.editForm.patchValue(skill);
    this.showEditModal = true;
  }

  updateSkill(): void {
    if (this.editForm.valid && this.selectedSkill) {
      const index = this.skills.findIndex(s => s.id === this.selectedSkill?.id);
      if (index !== -1) {
        this.skills[index] = {
          ...this.skills[index],
          ...this.editForm.value,
          updatedAt: new Date()
        };
        this.showEditModal = false;
        this.selectedSkill = null;
        
        this.notificationService.success('Compétence mise à jour avec succès');
      }
    }
  }

  // Delete Skill
  openDeleteModal(skill: Skill): void {
    this.selectedSkill = skill;
    this.showDeleteModal = true;
  }

  deleteSkill(): void {
    if (this.selectedSkill) {
      this.skills = this.skills.filter(s => s.id !== this.selectedSkill?.id);
      this.totalItems = this.skills.length;
      this.showDeleteModal = false;
      this.selectedSkill = null;
      
      this.notificationService.success('Compétence supprimée avec succès');
    }
  }

  // Search & Filter
  onFilter(): void {
    this.currentPage = 1;
  }

  // Navigation
  goToSkillsAssignment(): void {
    this.router.navigate(['/positions/skills-assignment']);
  }

  // Utility methods
  getCategoryLabel(code: string): string {
    return this.categories.find(cat => cat.code === code)?.label || code;
  }

  getSubcategoryLabel(code: string): string {
    return this.subcategories.find(sub => sub.code === code)?.label || code;
  }

  getDifficultyLabel(code: string): string {
    return this.difficulties.find(diff => diff.code === code)?.label || code;
  }

  getStatusBadgeClass(isActive: boolean): string {
    return isActive ? 'badge bg-success' : 'badge bg-secondary';
  }

  getStatusLabel(isActive: boolean): string {
    return isActive ? 'Actif' : 'Inactif';
  }

  getDifficultyBadgeClass(code: string): string {
    const difficulty = this.difficulties.find(d => d.code === code);
    if (!difficulty) return 'badge bg-secondary';
    
    switch (difficulty.level) {
      case 1: return 'badge bg-success';
      case 2: return 'badge bg-info';
      case 3: return 'badge bg-warning';
      case 4: return 'badge bg-danger';
      default: return 'badge bg-secondary';
    }
  }
}
