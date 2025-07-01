import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ObjectivesTableComponent } from '@pages/admin/agent/api-variations/sir-objectives/ui/objectives-table/objectives-table.component';
import { CommonModule, Location } from '@angular/common';
import { StatisticsCardsComponent } from '@components/statistics-cards/statistics-cards.component';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { StorageService } from '@core/services/storage.service';
import { ActionResolverService } from 'src/app/core/resolvers/action-resolver.service';
import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
import { ModalConfirmComponent } from '@components/confirm-dialog/modal-confirm.component';

@Component({
  selector: 'app-employee-details',
  standalone: true,
  imports: [
    ObjectivesTableComponent, CommonModule,
    StatisticsCardsComponent, ActionButtonsComponent,
    ModalConfirmComponent
  ],
  providers: [
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
  ],
  templateUrl: './employee-details.component.html',
  styleUrl: './employee-details.component.scss',
})
export class EmployeeDetailsComponent implements OnInit {
  mainTabs = [
    { key: 'direction', label: 'Objectifs direction' },
    { key: 'structure', label: 'Objectifs structure' },
    { key: 'api', label: 'API' },
  ];
  selectedMainTab = 'api';

  public categories: any[] = [];
  selectedCategory: any = null;
  objectifs: any[] = [];
  employee: any;
  connectedUser: any;
  isLoadingCategories = false;
  hidePlannedLegend: boolean = false;
  bulkActionButton: any = null;
  showConfirmFixAll = false;
  isFixingAll = false;
  showConfirmBulkReview = false;
  isBulkReviewing = false;
  showConfirmBulkAccept = false;
  isBulkAccepting = false;
  showConfirmBulkValidate = false;
  isBulkValidating = false;
  showConfirmBulkApprove = false;
  isBulkApproving = false;
  
  bulkStates = {
    fix: { loading: false, show: false },
    review: { loading: false, show: false },
    accept: { loading: false, show: false },
    validate: { loading: false, show: false },
    approve: { loading: false, show: false }
  };

  private bulkActionMap = {
    fix: (payload: any) => this.apiVariations.fixAllObjectives(payload),
    review: (payload: any) => this.apiVariations.bulkReviewObjectives(payload),
    accept: (payload: any) => this.apiVariations.bulkAcceptObjectives(payload),
    validate: (payload: any) => this.apiVariations.bulkValidateObjectives(payload),
    approve: (payload: any) => this.apiVariations.bulkApproveObjectives(payload)
  };
  
  constructor(
    private router: Router,
    private location: Location,
    private apiVariations: ApiVariationsUseCases,
    private storageService: StorageService,
    private actionResolver: ActionResolverService,
  ) {
    const navigation = this.router.getCurrentNavigation();
    this.employee = navigation?.extras?.state?.['employee'] || (localStorage.getItem('employee') && JSON.parse(localStorage.getItem('employee')!));
    if (this.employee) {
      localStorage.setItem('employee', JSON.stringify(this.employee));
    }
    this.hidePlannedLegend = this.router.url.startsWith('/api-variations/employee/n1/details/');
  }

  async ngOnInit(): Promise<void> {
    this.connectedUser = await this.storageService.getData('user');
    if (this.employee) {
      this.loadCategories();
    }
  }

  loadCategories(): void {
    this.isLoadingCategories = true;
    this.apiVariations.getAllStrategicAxis().subscribe({
      next: (response) => {
        this.categories = response.data || [];
        this.isLoadingCategories = false;
        if (this.categories.length > 0) {
          this.selectedCategory = this.categories[0];
          this.loadObjectives();
        }
      },
      error: () => {
        this.categories = [];
        this.isLoadingCategories = false;
      },
    });
  }

  selectMainTab(key: string): void {
    this.selectedMainTab = key;
    this.loadObjectives();
  }

  selectCategory(category: any): void {
    this.selectedCategory = { ...category };
    this.loadObjectives();
  }

  goBack(): void {
    this.location.back();
  }

  loadObjectives(): void {
    if (!this.selectedCategory?.uniqId) return;
    
    const strategicAxisUniqId = this.selectedCategory.uniqId;
    const orgEntityCode = this.getOrgEntityCode();

    if (!strategicAxisUniqId || !orgEntityCode) return;

    const payload = { strategicAxisUniqId, organizationnalEntityCode: orgEntityCode };

    switch (this.selectedMainTab) {
      case 'direction':
        this.apiVariations.getMyDirection(payload).subscribe(data => {
          this.objectifs = data;
          this.updateBulkActions(this.objectifs);
        });
        break;
      case 'structure':
        this.apiVariations.getMyStructure(payload).subscribe(data => {
          this.objectifs = data;
          this.updateBulkActions(this.objectifs);
        });
        break;
      case 'me':
        this.apiVariations.getMyObjectives(strategicAxisUniqId, this.employee.employeeId).subscribe(data => {
          this.objectifs = data;
          this.updateBulkActions(this.objectifs);
        });
        break;
      case 'api':
        this.apiVariations.getMyObjectives(strategicAxisUniqId, this.employee.employeeId).subscribe(data => {
          this.objectifs = data;
          this.updateBulkActions(this.objectifs);
        });
        break;
    }
  }

  updateBulkActions(objectives: any[]) {
    const actions = this.actionResolver.getObjectiveBulkActions(objectives || [], { employeeStatus: this.employee?.status });
    this.bulkActionButton = actions.length > 0 ? actions[0] : null;
  }

  onBulkAction(action: string) {
    if (action === 'fix-all-objectives') {
      this.bulkStates.fix.show = true;
    } else if (action === 'validate-review-bulk') {
      this.bulkStates.review.show = true;
    } else if (action === 'accept-all-objectives') {
      this.bulkStates.accept.show = true;
    } else if (action === 'validate-all-objectives') {
      this.bulkStates.validate.show = true;
    } else if (action === 'approve-all-objectives') {
      this.bulkStates.approve.show = true;
    }
  }

  confirmBulkAction(type: 'fix' | 'review' | 'accept' | 'validate' | 'approve') {
    this.bulkStates[type].loading = true;
    const payload = {
      apiNumber: this.employee?.apiNumber,
      employeeId: this.employee?.employeeId,
      year: this.employee?.year
    };
    this.bulkActionMap[type](payload).subscribe({
      next: () => {
        this.bulkStates[type].loading = false;
        this.bulkStates[type].show = false;
        this.router.navigate(['/api-variations/employee/n1']);
      },
      error: () => {
        this.bulkStates[type].loading = false;
        this.bulkStates[type].show = false;
      }
    });
  }

  onClose() {
    this.location.back();
  }

  private getOrgEntityCode(): string | null {
    if (this.isMeView()) {
      return this.connectedUser?.orgEntity?.code || null;
    }
    return this.employee?.orgEntity?.code || null;
  }

  private isMeView(): boolean {
    return this.employee?.matricule === this.connectedUser?.matricule;
  }
}
