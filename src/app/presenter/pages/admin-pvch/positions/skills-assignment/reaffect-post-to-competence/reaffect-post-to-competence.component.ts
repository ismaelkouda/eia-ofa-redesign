import { CommonModule, Location } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Pagination } from '@core/interfaces/pagination';
import { ActionButton, ColumnDefinition, TableActionButton } from '@core/interfaces/table';
import { NotificationService } from '@core/services/notification.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ActionButtonsComponent } from '@presenter/components/action-buttons/action-buttons.component';
import { SearchComponent } from '@presenter/components/table/search/search.component';
import { TableComponent } from '@presenter/components/table/table.component';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ExportService } from '@core/services/export.service';
import { ConfirmDialogComponent } from '@shared/component/confirm-dialog/confirm-dialog.component';
import { TabViewModule } from 'primeng/tabview';
import { HistoryService } from '@core/services/history.service';
import { HistoryComponent } from '@shared/component/history/history.component';
import { History } from '@core/interfaces/history';
import { SkillsAffectedService } from '@core/services/skills-affected.service';
import { AddPostComponent } from '../add-post/add-post.component';

@Component({
  selector: 'app-reaffect-post-to-competence',
  standalone: true,
  imports: [
    ActionButtonsComponent,
    ConfirmDialogComponent,
    SearchComponent,
    TableComponent,
    CommonModule,
    TranslateModule,
    TableModule,
    NgxSkeletonLoaderModule,
    ButtonModule,
    ConfirmDialogComponent,
    AddPostComponent,
    TabViewModule,
    HistoryComponent
  ],
  templateUrl: './reaffect-post-to-competence.component.html',
  styleUrl: './reaffect-post-to-competence.component.scss'
})
export class ReaffectPostToCompetenceComponent implements OnInit {
  globalFilterFields = ['skillCode', 'skillName', 'skillLevelReferenceValue', 'year'];
  columns: ColumnDefinition[] = [];
  actionButtons: ActionButton[];
  actionButtonsTable: TableActionButton[];
  posts: any[] = [];
  searchTerm: string = '';
  items: any[] = [];
  disabled: boolean = true;
  errorMessage: string | null = null;
  data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };
  isLoading: boolean = true;
  isLoadingButton: boolean = true;
  postsSelected: any[] = [];
  positionCode: string = '';
  positionName: string = '';
  skillCodes: Array<string> = [];
  @ViewChild('modal') modal!: AddPostComponent;
  @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;
  private modalService = inject(NgbModal);
  activeIndex: number = 0;
  histories: History[] = [];
  startDate: string;
  endDate: string;
  userValue: string;
  typeAction: string;
  ipAdress: string;

  constructor(private translate: TranslateService, private skillsAffectedService: SkillsAffectedService,
    private exportService: ExportService, private location: Location,
    private route: ActivatedRoute, private notificationService: NotificationService,
    private cdr: ChangeDetectorRef, private historyService: HistoryService) { }

  ngOnInit(): void {
    this.positionCode = this.route.snapshot.paramMap.get('code')!;
    this.positionName = this.route.snapshot.paramMap.get('nom')!;
    this.loadPostAssignedSkills(this.data.currentPage, this.positionCode)

    this.actionButtonsTable = this.initActionButtonsTable();
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
  }

  private initColumns(): ColumnDefinition[] {
    return [
      { field: 'skillCode', header: 'CODE', centerAlign: true, width: '120' },
      { field: 'skillName', header: 'LIBELLE COMPETENCE', width: '400' },
      { field: 'skillLevelReferenceValue', header: 'NIVEAU', centerAlign: true, width: '120' },
      { field: 'year', header: 'ANNEE', width: '150', centerAlign: true },
    ];
  }

  setPosts(data: any[]) {
    this.postsSelected = data;
    this.updateActionButtons();
  }

  updateActionButtons() {
    const reassignButton = this.actionButtons.find(button => button.action === 'reassign');
    const retirerButton = this.actionButtons.find(button => button.action === 'retirer');

    if (reassignButton) {
      reassignButton.disabled = this.postsSelected.length === 0;
    }
    if (retirerButton) {
      retirerButton.disabled = this.postsSelected.length === 0;
    }
  }

  reloadDisable() {
    this.skillCodes = [];
    this.postsSelected = [];

    this.updateActionButtons();
  }

  onClose() {
    this.location.back();
  }

  onSearch(term: string) {
    this.searchTerm = term;
  }

  onActionTriggered(action: string) {
    switch (action) {
      case 'retirer':
        this.confirmDialog.showAlert();
        break;
      case 'reassign':
        this.openFullscreen('custom');
        break;
      case 'ajouter':
        this.openFullscreen('custom');
        break;
      case 'export-xls':
        this.exportService.exportToExcel(this.posts, this.columns,
          this.translate.instant('TRIGGER_ELEMENT.ACTIONS.EXPORT_FILE'));
        break;
      case 'refresh':
        this.loadPostAssignedSkills(this.data.currentPage, this.positionCode);
        break;
      case 'export':
        break;
    }
  }

  private initActionButtonsTable() {
    return [
    ];
  }

  private initActionButtons() {
    return [
      {
        label: this.translate.instant('ASSIGNMENTS.ACTIONS.ADD'),
        icon: 'pi pi-plus',
        disabled: false,
        styleClass: 'p-button-lg p-button-rounded btn-custom-success mr-10',
        action: 'ajouter',
      },
      {
        label: this.translate.instant('ASSIGNMENTS.ACTIONS.REMOVE'),
        icon: 'pi pi-trash',
        disabled: true,
        styleClass: 'p-button-lg p-button-rounded text-white btn-danger mr-10',
        action: 'retirer',
      },
      {
        label: this.translate.instant('GENERAL.ACTIONS.REFRESH'),
        icon: 'pi pi-refresh',
        styleClass: 'p-button-lg p-button-rounded btn-custom-dark mr-10',
        action: 'refresh',
      },
      {
        label: this.translate.instant('GENERAL.ACTIONS.XLS'),
        icon: 'pi pi-file-excel',
        styleClass: 'p-button-lg p-button-rounded btn-excel mr-10',
        action: 'export-xls',
      },
    ];
  }

  openFullscreen(size: 'sm' | 'lg' | 'custom') {
    const modalContent = this.modal.getTemplate();
    console.log('Opening modal with size:', size);
    let modalSize = '';
    if (size === 'custom') {
      modalSize = 'modal-custom-size';
    } else if (size === 'sm') {
      modalSize = 'modal-sm-size';
    } else if (size === 'lg') {
      modalSize = 'modal-lg-size';
    }

    this.modalService.open(modalContent, {
      windowClass: modalSize,
      centered: true
    });
  }

  loadPostAssignedSkills(currentPage: number, positionCode: string): void {
    this.isLoading = true;
    this.skillsAffectedService.getPostAssignedSkills(currentPage, positionCode).subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.data = result.data;
          this.posts = result.data.data;
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoading = false;
      }
    });
  }

  removePosts(): void {
    this.isLoadingButton = true;

    for (let post of this.postsSelected) {
      this.skillCodes.push(post.skillCode)
    }

    this.skillsAffectedService.removePostAssignedSkills(this.skillCodes, this.positionCode).subscribe({
      next: (result) => {
        if (!result.error) {
          this.notificationService.success("Post(s) retiré(s) avec succès!");
          this.skillCodes = [];
          this.postsSelected = [];
          this.updateActionButtons();
          this.loadPostAssignedSkills(1, this.positionCode);
        }
        this.isLoadingButton = false;
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoadingButton = false;
      }
    });
  }

  get affectListTitle(): string {
    return this.translate.instant('SUPERVISION_PROFILES.LIST_AFFECTED', {
      nom: this.positionName
    });
  }

  onTabChange(event: any) {
    this.data.currentPage = 1;
    const activeIndex = event.index;
    if (activeIndex === 0) {
      this.loadPostAssignedSkills(this.data.currentPage, this.positionCode)
    } else if (activeIndex === 1) {
      this.activeIndex = 1;
      this.loadHistoryDatas(this.data.currentPage);
    }
  }

  onSearchHistory(values: any) {
    const [startDate, endDate, userValue, typeAction, ipAdress] = values;
    this.startDate = startDate;
    this.endDate = endDate;
    this.userValue = userValue;
    this.typeAction = typeAction;
    this.ipAdress = ipAdress
  }

  loadHistoryDatas(page: any): void {
    this.isLoading = true;

    this.cdr.detectChanges();

    this.historyService
      .loadHistoryDatas(
        page,
        this.startDate ?? '',
        this.endDate ?? '',
        'employees',
        '',
        'employees',
        this.userValue ?? '',
        this.typeAction ?? '',
        this.ipAdress
      )
      .subscribe({
        next: (result) => {
          if (!result.error && result.data) {
            this.histories = result.data.data;
            this.data = result.data;

            this.isLoading = false;
          }
        },
        error: (err) => {
          console.error('Erreur de requête', err);
          this.isLoading = false;
        },
      });
  }
}