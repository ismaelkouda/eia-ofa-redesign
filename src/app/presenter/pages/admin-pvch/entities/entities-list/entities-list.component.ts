import { ChangeDetectorRef, Component, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { Router, ActivatedRoute } from '@angular/router';
import { SearchComponent } from '@components/table/search/search.component';
import { TableComponent } from '@components/table/table.component';
import { TranslateModule } from '@ngx-translate/core';
import { ActionButton, ColumnDefinition, TableActionButton } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';
import { ExportService } from '@core/services/export.service';
import { FilterItem } from '@core/interfaces/filter';
import { TabViewModule } from 'primeng/tabview';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { FileUploadModule } from 'primeng/fileupload';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';

import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NotificationService } from '@core/services/notification.service';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';


import Swal from 'sweetalert2';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { FinalCampaignUseCases } from '@application/use-cases/modules/final-campaign/final-campaign.usecases';
import { FINAL_CAMPAIGN_REPOSITORY } from '@core/tokens/modules/final-campaign/final-campaign-repository.token';
import { HalfwayCampaignUseCases } from '@application/use-cases/modules/halfway-campaign/halfway-campaign.usecases';
import { HALFWAY_CAMPAIGN_REPOSITORY } from '@core/tokens/modules/halfway-campaign/halfway-campaign-repository.token';
import { HalfwayCampaignRepositoryImpl } from '@data/repositories/modules/halfway-campaign/halfway-campaign.repository.impl';
import { REPORTING_REPOSITORY } from '@core/tokens/reporting-base-url.token';
import { ReportingRepositoryImpl } from '@data/repositories/modules/reporting/reporting.repository.impl';
import { FinalCampaignRepositoryImpl } from '@data/repositories/modules/final-campaign/final-campaign.repository.impl';
import { CampaignSettingsRepositoryImpl } from '@data/repositories/modules/campaign-settings/campaign-settings.repository.impl';
import { CAMPAIGN_SETTINGS_REPOSITORY } from '@core/tokens/modules/campaign-settings/campaign-settings-repository.token';
import { FilterDataService } from '@shared/services/filter-data.service';
import { ReportingUseCases } from '@application/use-cases/modules/reporting/reporting.usecases';
import { CampaignSettingsUseCases } from '@application/use-cases/modules/campaign-settings/campaign-settings.usecases';
import { EntitiesListService } from './services/entities-list.service';
import { EntitiesList } from './interfaces/entities-list';
import { ConfirmDialogComponent } from '@shared/component/confirm-dialog/confirm-dialog.component';
import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
import { CreateEntitiesListModalComponent } from './modals/create-entities-list-modal.component';
import { EditEntitiesListModalComponent } from './modals/edit-entities-list-modal.component';
import { AgentsService } from '@pages/admin-pvch/agent-repository/agents/services/agents.service';
import { FilterComponent } from '@components/filter/filter.component';


@Component({
  selector: 'app-entities-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    SearchComponent,
    TableComponent,
    TranslateModule,
    ActionButtonsComponent,
    FilterComponent,
    TabViewModule,
    DialogModule,
    ButtonModule,
    FileUploadModule,
    TableModule,
    InputTextModule,
    TooltipModule,
    ReactiveFormsModule,
    ConfirmDialogComponent,
  ],
  templateUrl: './entities-list.component.html',
  styleUrls: ['./entities-list.component.scss'],
  providers: [
    // Default providers for API variations
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
    // Campaign providers
    FinalCampaignUseCases,
    { provide: FINAL_CAMPAIGN_REPOSITORY, useClass: FinalCampaignRepositoryImpl },
    HalfwayCampaignUseCases,
    { provide: HALFWAY_CAMPAIGN_REPOSITORY, useClass: HalfwayCampaignRepositoryImpl },
    ReportingUseCases,
    { provide: REPORTING_REPOSITORY, useClass: ReportingRepositoryImpl },
    CampaignSettingsUseCases,
    { provide: CAMPAIGN_SETTINGS_REPOSITORY, useClass: CampaignSettingsRepositoryImpl },
    FilterDataService,
  ],
})

export class EntitiesListComponent implements OnInit {
  data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };
  private status: boolean | null = null;
  private listStatus = [
    { label: 'Actif', value: true },
    { label: 'Inactif', value: false }
  ];
  dialogTitle: string;
  text: string;
  userProfileSelected: EntitiesList;
  form!: FormGroup;
  entitiesList: EntitiesList[] = [];
  filterItems: FilterItem[] = [];
  actionButtons: ActionButton[];
  columns: ColumnDefinition[] = [];
  actionButtonsTable: TableActionButton[];
  globalFilterFields = ['code', 'name', 'description', 'direction', 'manager', 'createdAt', 'updatedAt'];
  loading = false;
  searchTerm: string = '';
  filteredEntitiesList: any[] = [];
  @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;
  generalDirections: any[] = [];
  structures: any[] = [];
  directionCode: string;
  organizationalEntityCode: string;
  name: string;
  code: string
  private entitiesListService = inject(EntitiesListService);
  private agentsService = inject(AgentsService);

  constructor(
    private fb: FormBuilder,
    private modalService: NgbModal,
    private notificationService: NotificationService,
    private titleService: Title,
    private router: Router,
    private route: ActivatedRoute,
    private exportService: ExportService,
    private cdr: ChangeDetectorRef,
  ) { }

  ngOnInit(): void {
    this.titleService.setTitle('Entités Organisationnelles - HrValue');
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.actionButtonsTable = this.initActionButtonsTable();
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.actionButtonsTable = this.initActionButtonsTable();
    this.initFilterItems();
    this.loadEntitiesListData(this.data.currentPage);
    this.loadGeneralDirectionsDatas();
  }

  private loadGeneralDirectionsDatas(): void {
    this.agentsService.loadCategories().subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.generalDirections = result.data;
          this.initFilterItems();
        }
      },
      error: (err) => {
        console.error('Erreur de requête', err);
      },
    });
  }

  private loadStructuresDatas(directionCode: any): void {

    this.agentsService.loadStructures(directionCode).subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.structures = result.data;
          this.initFilterItems();
        }
      },
      error: (err) => {
        console.error('Erreur de requête', err);
      },
    });
  }

  loadEntitiesListData(currentPage: number): void {
    this.loading = true;
    this.entitiesListService.getEntitiesList(
      currentPage,
      this.directionCode,
      this.organizationalEntityCode,
      this.code,
      this.name,
      this.status
    )
      .subscribe({
        next: (result) => {
          if (!result.error && result.data) {
            this.data = result.data;
            this.entitiesList = result.data.data.map((entity: any) => {
              return {
                ...entity,
                isActive: entity.isActive ? 'Actif' : 'Inactif',
                actions: this.getActionButtonsForUserProfile(entity),
              };
            });
          }
          this.loading = false;
        },
        error: (err) => {
          console.error('Erreur de requête', err);
          this.loading = false;
        },
      });
  }

  refreshData(): void {
    this.loadEntitiesListData(this.data.currentPage);
  }

  private initColumns(): ColumnDefinition[] {
    return [
      { field: 'createdAt', header: 'DATE CREATION', centerAlign: true, width: '150' },
      { field: 'code', header: 'CODE', centerAlign: true, width: '200' },
      // { field: 'name', header: 'NOM', width: '350' },
      { field: 'description', header: 'Description', width: '300' },
      { field: 'direction', header: 'DIRECTION', width: '150' },
      { field: 'manager', header: 'MANAGER', width: '350' },
      { field: 'isActive', header: 'STATUT', centerAlign: true, isBadge: true, width: '150' },
      { field: 'updatedAt', header: 'DATE MODIFICATION', centerAlign: true, width: '150' }
    ];
  }

  private initFilterItems() {
    this.filterItems = [
      {
        col: 2,
        data: '',
        type: 'input',
        value: this.code,
        placeholder: 'Ex: 1493',
        labelText: 'Code',
        callbackFunction: this.callbackFunctionCode.bind(this),
      },
      {
        col: 2,
        data: '',
        type: 'input',
        value: this.name,
        placeholder: 'Nom',
        labelText: 'Nom',
        callbackFunction: this.callbackFunctionName.bind(this),
      },
      {
        col: 3,
        data: this.generalDirections,
        type: 'dropdown',
        value: this.directionCode,
        placeholder: 'Sélectionner',
        labelText: 'Direction',
        optionFilterLabel: 'name',
        callbackFunction: this.callbackFunctionDirection.bind(this),
      },
      {
        col: 2,
        data: this.structures,
        type: 'dropdown',
        value: this.organizationalEntityCode,
        placeholder: 'Sélectionner',
        labelText: 'Structure',
        optionFilterLabel: 'name',
        callbackFunction: this.callbackFunctionStructure.bind(this),
      },
      {
        col: 2,
        data: this.listStatus,
        value: this.status,
        optionFilterLabel: 'label',
        type: 'dropdown',
        callbackFunction: this.callbackFunctionStatus.bind(this),
        placeholder: 'Sélectionner',
        labelText: 'Statut',
      }
    ];
  }

  callbackFunctionDirection(value: any) {
    this.directionCode = value?.code;
    if (!this.directionCode) {
      this.directionCode = '';
      this.structures = [];
      this.initFilterItems();
      return
    };
    this.loadStructuresDatas(this.directionCode);
  }
  callbackFunctionStructure(value: any) {
    this.organizationalEntityCode = value?.code
  }
  callbackFunctionCode(value: any) {
    this.code = value;
  }
  callbackFunctionName(value: any) {
    console.log("name", value);

    this.name = value;
  }

  callbackFunctionStatus(value: any) {
    console.log("code", value);

    this.status = value ? value.value : null;
  }

  private initActionButtonsTable() {
    return [

    ];
  }

  public getActionButtonsForUserProfile(r: any): TableActionButton[] {
    const commonButtons: TableActionButton[] = [

      {
        label: '',
        icon: 'pi pi-eye',
        tooltipLabel: 'Visualiser',
        styleClass: 'btn btn-info btn-sm action-btn',
        callback: (rowData: any) => this.navigateByUrl(rowData, 'view')
      },
      {
        label: '',
        icon: 'pi pi-pencil',
        tooltipLabel: 'Editer',
        styleClass: 'btn btn-warning btn-sm action-btn',
        callback: (rowData: any) => this.navigateByUrl(rowData, 'edit')
      },
    ];

    const statusButton: TableActionButton =
      r.isActive
        ? {
          label: '',
          icon: 'pi pi-lock',
          tooltipLabel: 'Désactiver',
          styleClass: 'btn btn-danger btn-sm action-btn',
          callback: () => this.confirm(r),
        }
        : {
          label: '',
          icon: 'pi pi-unlock',
          tooltipLabel: 'Activer',
          styleClass: 'btn btn-success btn-sm action-btn',
          callback: () => this.confirm(r),
        };

    return [...commonButtons, statusButton];
  }

  confirm(data: EntitiesList) {
    this.userProfileSelected = data;

    if (!this.userProfileSelected.statut) {
      this.dialogTitle = "Confirmation d'activation";
      this.text =
        'Êtes vous sûr(e) de vouloir activer l\'entité ' + this.userProfileSelected.name + ' ?';
    } else {
      this.dialogTitle = 'Confirmation de désactivation';
      this.text =
        'Êtes vous sûr(e) de vouloir désactiver l\'entité ' +
        this.userProfileSelected.name +
        ' ?';
    }
    this.cdr.detectChanges();

    this.confirmDialog.showAlert();
  }

  public navigateByUrl(data: any, action?: 'agents' | 'view' | 'edit' | 'delete'): void {
    switch (action) {
      case 'view':
        this.viewCampaigns(data);
        break;
      case 'edit':
        this.editEntity(data);
        break;
      case 'delete':
        this.deleteEntity(data);
        break;
    }
  }

  private initActionButtons() {
    return [
      {
        label: 'Ajouter une entité',
        icon: 'pi pi-plus',
        styleClass: 'p-button-lg p-button-rounded btn-success mr-10',
        action: 'add-entity',
      },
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


  onActionTriggered(action: string) {
    switch (action) {
      case 'add-entity':
        this.router.navigate(['add'], { relativeTo: this.route });
        break;
      case 'refresh':
        this.loadEntitiesListData(this.data.currentPage);
        break;
      case 'export-xls':
        this.exportService.exportToExcel(this.entitiesList, this.columns, 'Liste des execises');
        break;
      case 'export':
        this.exportEntitiesList();
        break;
    }
  }

  onTableActionTriggered(action: string, data: any): void {
    switch (action) {
      case 'view-campaigns':
        this.viewCampaigns(data);
        break;
      case 'edit':
        this.editEntity(data);
        break;
      case 'delete':
        this.deleteEntity(data);
        break;
    }
  }

  createEntitiesList(): void {
    const modalRef = this.modalService.open(CreateEntitiesListModalComponent, {
      size: 'lg',
      centered: true,
      backdrop: 'static',
      keyboard: false
    });

    modalRef.result.then((result) => {
      if (result.success) {
        this.loadEntitiesListData(this.data.currentPage);
      }
    }).catch(() => {
      // Modal fermé sans action
    });
  }

  editEntity(entity: EntitiesList): void {
    this.router.navigate(['/entities/list/edit', entity.id]);
    // const modalRef = this.modalService.open(EditEntitiesListModalComponent, {
    //   size: 'lg',
    //   centered: true,
    //   backdrop: 'static',
    //   keyboard: false
    // });


    // modalRef.componentInstance.entityId = entity.id;
    // modalRef.componentInstance.entityManagerId = entity.managerId;
    // modalRef.componentInstance.entityName = entity.name;
    // modalRef.componentInstance.entityDescription = entity.description;
    // modalRef.componentInstance.entityCode = entity.code;
    // modalRef.componentInstance.entityDirection = entity.direction;


    // modalRef.result.then((result) => {
    //   if (result.success) {
    //     this.notificationService.success('Date de fin de l\'exercice modifiée avec succès');
    //     this.loadEntitiesListData(this.data.currentPage);
    //   }
    // }).catch(() => {
    //   // Modal fermé sans action
    // });
  }

  deleteEntity(entity: EntitiesList): void {
    Swal.fire({
      title: 'Confirmer la suppression',
      text: `Êtes-vous sûr de vouloir supprimer l'entité "${entity.name}" ?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, supprimer',
      cancelButtonText: 'Annuler',
      reverseButtons: true
    }).then((result) => {
      if (result.isConfirmed) {
        this.notificationService.success('Entité supprimé avec succès');
        this.loadEntitiesListData(this.data.currentPage);
      }
    });
  }

  enableDisableEntitiesList() {
    if (!this.userProfileSelected.isActive) {
      this.enableEntity(this.userProfileSelected.id);
    } else {
      this.disableEntity(this.userProfileSelected.id);
    }
  }

  enableEntity(matricule: string) {
    this.entitiesListService.enableEntitiesList(matricule).subscribe({
      next: (result) => {
        if (!result.error) {
          this.notificationService.success(result.message as string);
          this.loadEntitiesListData(this.data.currentPage);
        }
      },
      error: (err) => {
        console.error('Erreur de requête', err);
      },
    });
  }

  disableEntity(matricule: string) {
    this.entitiesListService.disableEntitiesList(matricule).subscribe({
      next: (result) => {
        if (!result.error) {
          this.notificationService.success(result.message as string);
          this.loadEntitiesListData(this.data.currentPage);
        }
      },
      error: (err) => {
        console.error('Erreur de requête', err);
      },
    });
  }

  viewCampaigns(entity: EntitiesList): void {
    this.router.navigate(['/entities/list/view', entity.id]);
  }

  importEntitiesList(): void {
    // TODO: Implémenter l'import
    this.notificationService.warning('Fonctionnalité en cours de développement');
  }

  exportEntitiesList(): void {
    // TODO: Implémenter l'export
    this.notificationService.warning('Fonctionnalité en cours de développement');
  }

  onSearch(term: string): void {
    this.searchTerm = term;
  }

  onFilter(): void {
    this.loadEntitiesListData(this.data.currentPage);
  }


}
