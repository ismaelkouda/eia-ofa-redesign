import { Component, Input, OnInit, Injector, OnChanges, SimpleChanges } from '@angular/core';
import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
import { SearchComponent } from '@components/table/search/search.component';
import { TableComponent } from '@components/table/table.component';
import { TranslateModule } from '@ngx-translate/core';
import { ActionButton, ColumnDefinition } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';
import { ExportService } from '@core/services/export.service';
import { Status } from '@core/constants/status.enum';
import { ActionResolverService } from '@core/resolvers/action-resolver.service';
import { DialogModule } from 'primeng/dialog';
import { ObjectiveDetailModalComponent } from '@components/objective-detail/objective-detail-modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { StorageService } from '@core/services/storage.service';
import { PdfFicheService } from 'src/app/shared/services/pdf-fiche.service';
import { NotificationService } from '@core/services/notification.service';
import { ModalConfirmComponent } from '@components/modals/confirm/modal-confirm.component';

export interface Objectif {
  id: number;
  reference: string;
  description: string;
  cible: string;
  indicateur: string;
  date: string;
  statut: Status;
}

@Component({
  selector: 'app-objectives-table',
  standalone: true,
  imports: [
    ActionButtonsComponent, 
    SearchComponent, 
    TableComponent, 
    TranslateModule, 
    DialogModule,
    ModalConfirmComponent
  ],
  providers: [
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
  ],
  templateUrl: './objectives-table.component.html',
  styleUrl: './objectives-table.component.scss',
})
export class ObjectivesTableComponent implements OnInit, OnChanges  {
  @Input() title: string = 'Liste de mes objectifs';
  @Input() employee: any;
  @Input() tab: string;
  @Input() selectedCategory: any;
  @Input() hidePlannedLegend: boolean = false;
  @Input() currentStatus: string = '';
  objectives: any[] = [];
  pdfObjectives: any[] = [];
  columns: ColumnDefinition[] = [];
  globalFilterFields = ['objectiveCode', 'description', 'deadline', 'target', 'indicator', 'created_at', 'updated_at', 'status'];
  categories: any;
  searchTerm: string = '';
  data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };
  actionButtons: ActionButton[];

  selectedObjective: Objectif | null = null;
  showJournalModal: boolean = false;
  isLoadingObjectives = false;
  loadingObjectiveCode: string | null = null;
  loadingJournalCode: string | null = null;
  isLoadingCategories = false;
  initialCategorySet = false;

  connectedAgent: any = null;

  isExportingPdf = false;

  selectedObjectiveForAction: any = null;

  constructor(
    private exportService: ExportService,
    private modalService: NgbModal,
    private apiVariations: ApiVariationsUseCases,
    private actionResolver: ActionResolverService,
    private storageService: StorageService,
    private pdfFicheService: PdfFicheService,
    private notificationService: NotificationService
  ) {
  }

  async ngOnInit(): Promise<void> {
    await this.loadConnectedAgent();
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.loadCategories();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['tab'] && !changes['tab'].firstChange) {
      console.debug("Changement d'onglet détecté →", this.tab);
      this.loadObjectivesByTab();
      this.updateTitle();
    }
  
    if (changes['selectedCategory'] && !changes['selectedCategory'].firstChange) {
      console.debug('Changement de catégorie détecté →', this.selectedCategory);
      this.loadObjectivesByTab();
    }
  }
  

  private updateTitle(): void {
    const titles: Record<string, string> = {
      direction: 'Objectifs de la Direction',
      structure: 'Objectifs de la Structure',
      me: 'Mes Objectifs',
      api: 'Objectifs API',
    };
    this.title = titles[this.tab] || 'Liste de mes objectifs';
  }
  
  private async loadConnectedAgent(): Promise<void> {
    try {
      const user = await this.storageService.getData('user');
      if (user) {
        this.connectedAgent = {
          fullName: `${user.firstName} ${user.lastName}`,
          matricule: user.matricule || user.employeeId || 'Non spécifié',
          poste: user.poste || user.position || user.role || 'Non spécifié',
          orgEntity: user.orgEntity || null,
          structureCode: user?.orgEntity?.code || user.structureCode || null,
          organizationnalEntityCode: user?.orgEntity?.code || null,
        };
      }
    } catch (error) {
      console.error('Erreur lors du chargement des informations de l\'agent connecté:', error);
      this.connectedAgent = {
        fullName: 'Agent non identifié',
        matricule: 'Non spécifié',
        poste: 'Non spécifié',
        structureCode: null,
        organizationnalEntityCode: null,
      };
    }
  }
  

  private initColumns(): ColumnDefinition[] {
    return [
      { field: 'objectiveCode', header: 'Réference', centerAlign: true, width: '120' },
      { field: 'description', width: '380', header: 'Description objectif' },
      { field: 'target', header: 'Cibles' },
      { field: 'deadline', header: 'Délais' },
      { field: 'indicator', header: 'Indicateurs de mesure' },
      { field: 'updatedAt', header: 'Date MAJ', centerAlign: true, width: '180' },
      { field: 'status', header: 'Statut', isBadge: true, centerAlign: true, width: '120' },
    ];
  }

  onSearch(term: string) {
    this.searchTerm = term;
  }

  selectCategory(category: any): void {
    this.selectedCategory = category;
    this.loadObjectivesByTab(); 
    this.updateTitle();         
  }
  

  loadCategories(): void {
    this.isLoadingCategories = true;
    this.apiVariations.getAllStrategicAxis().subscribe({
      next: (response) => {
        this.categories = response.data;
        this.isLoadingCategories = false;
        if (this.categories.length > 0) {
          this.selectedCategory = this.categories[0];
          this.updateTitle();              
          this.loadObjectivesByTab();   
        }      
      },
      error: () => {
        this.categories = [];
        this.isLoadingCategories = false;
      },
    });
  }

  onCurrentPageChanged(page: number): void {
    this.data.currentPage = page;
    this.loadObjectivesByTab();
  }
  

  loadObjectivesByTab(): void {
    if (!this.selectedCategory || !this.tab) {
      console.warn('loadObjectivesByTab() bloqué : category ou tab non défini');
      return;
    }
    this.isLoadingObjectives = true;
    const employeeCode = 
    this.employee?.employeeId ||
    this.connectedAgent?.matricule || null;
    const strategicAxisUniqId = this.selectedCategory?.uniqId
    const organizationnalEntityCode =
    this.employee?.orgEntity?.code ||
    this.connectedAgent?.orgEntity?.code ||
    this.connectedAgent?.structureCode ||
    this.connectedAgent?.organizationnalEntityCode ||
    null;
    const payload = { strategicAxisUniqId, organizationnalEntityCode };
    const handleApiResponse = (data: any) => {
      const response = data;
      const stats = response?.data || {};
      const pagination = stats.data || {};
      const objectives = pagination.data || [];
      this.objectives = objectives.map((item: any) => ({
        ...item,
        actions: this.actionResolver.getObjectiveActions(item, this),
      }));
      this.data.currentPage = pagination.currentPage ?? 1;
      this.data.lastPage = pagination.lastPage ?? 1;
      this.data.total = pagination.total ?? this.objectives.length;
      this.convertObjectivesForPdf();
      this.updateActionButtons();
      this.isLoadingObjectives = false;
    };
    if (this.tab === 'direction') {
      this.apiVariations.getMyDirection(payload).subscribe(handleApiResponse);
    } else if (this.tab === 'structure') {
      this.apiVariations.getMyStructure(payload).subscribe(handleApiResponse);
    } else if (this.tab === 'me' || this.tab === 'api') {
      this.apiVariations.getMyObjectives(strategicAxisUniqId, employeeCode).subscribe(handleApiResponse);
    }  else if (this.tab === 'sir') {
      this.apiVariations.getAll(strategicAxisUniqId).subscribe(handleApiResponse);
    } else {
      console.warn('Aucune API appelée : valeur inattendue pour tab =', this.tab);
      this.isLoadingObjectives = false;
    }
  }

  // Convert objectives to PDF format
  private convertObjectivesForPdf(): void {
    this.pdfObjectives = this.objectives.map((obj: any) => ({
      code: obj.objectiveCode || obj.reference || '',
      objectif: obj.description || '',
      cible: obj.target || obj.cible || '',
      delai: obj.deadline || obj.delais || ''
    }));
  }

  // Generate PDF directly
  async togglePdfGenerator() {
    this.isExportingPdf = true;
    let agentSource = null;
    if (this.employee) {
      agentSource = this.employee;
    } else {
      agentSource = await this.storageService.getData('user');
    }
    const agent = {
      nom: agentSource?.lastName || agentSource?.nom || agentSource?.name || '',
      prenoms: agentSource?.firstName || agentSource?.prenoms || '',
      last_name: agentSource?.lastName || agentSource?.nom || agentSource?.name || '',
      first_name: agentSource?.firstName || agentSource?.prenoms || '',
      matricule: agentSource?.matricule || agentSource?.employeeId || '',
      dateEmbauche: agentSource?.hireDate || agentSource?.dateEmbauche || '',
      poste: agentSource?.poste || agentSource?.profile || agentSource?.jobTitle || '',
      direction: agentSource?.direction || agentSource?.department || '',
      structure: agentSource?.structure || agentSource?.unit || '',
      responsable: agentSource?.responsable || agentSource?.managerName || agentSource?.supervisor || '',
      responsableMatricule: agentSource?.responsableMatricule || agentSource?.managerId || agentSource?.supervisorId || '',
      categorie: this.selectedCategory?.name || this.selectedCategory?.title || '',
    };
    if (this.pdfObjectives.length > 0) {
      try {
        await this.pdfFicheService.generatePdf(agent, this.pdfObjectives);
      } catch (error) {
        console.error('Erreur lors de la génération du PDF:', error);
      }
    } else {
      console.warn('Aucun objectif sélectionné pour la génération PDF');
    }
    this.isExportingPdf = false;
  }

  onViewObjective(row: any): void {
    this.loadingObjectiveCode = row.objectiveCode;

    this.apiVariations.findOne(row.objectiveCode).subscribe({
      next: (response) => {
        const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
          backdrop: 'static',
          fullscreen: true,
          scrollable: true,
        });
        modalRef.componentInstance.mode = 'view';
        modalRef.componentInstance.objective = response['data'];
      },
      error: () => {
      },
      complete: () => {
        this.loadingObjectiveCode = null;
      }
    });
  }

  onViewJournal(row: any): void {
    this.loadingJournalCode = row.objectiveCode;
    
    setTimeout(() => {
      this.selectedObjective = row;
      this.showJournalModal = true;
      this.loadingJournalCode = null;
    }, 100);
  }

  createObjectif(objective?: Objectif): void {
    const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
      backdrop: 'static',
      fullscreen: true,
      scrollable: true,
    });
    modalRef.componentInstance.mode = 'create';
    modalRef.componentInstance.category = this.selectedCategory;
    modalRef.componentInstance.employee = this.employee;
    
    // Gérer le résultat du modal
    modalRef.result.then((result: any) => {
      if (result && result.success) {
        // Afficher le message de succès
        this.notificationService.success('Objectif créé avec succès');
        // Rafraîchir le tableau
        this.loadObjectivesByTab();
      }
    }).catch(() => {
      // Modal fermé sans action
    });
  }

  createNewObjective(): void {
    this.createObjectif();
  }

  private initActionButtons() {
    const baseButtons = [
      {
        label: 'Rafraichir',
        icon: 'pi pi-refresh',
        styleClass: 'p-button-lg p-button-rounded btn-custom-dark mr-10',
        action: 'refresh',
      },
      {
        label: 'Exporter',
        icon: 'pi pi-file-excel',
        styleClass: 'p-button-lg p-button-rounded btn-excel mr-10',
        action: 'export-xls',
        disabled: this.objectives.length === 0,
      }
    ];

    // Ajouter les actions en masse selon le statut et le rôle
    let bulkActions = [];
    // Vérifier si le status est 'reviewed' (anglais) ou 'revu' (français)
    if (this.currentStatus === 'reviewed' || this.currentStatus === 'revu') {
      bulkActions = this.actionResolver.getObjectiveBulkActions(this.objectives, this);
    }
    return [...baseButtons, ...bulkActions];
  }

  private updateActionButtons(): void {
    this.actionButtons = this.initActionButtons();
  }

  onActionTriggered(action: string) {
    switch (action) {
      case 'new-objective':
        this.createNewObjective();
        break;
      case 'create-objective':
        this.createNewObjective();
        break;
      case 'refresh':
        this.loadObjectivesByTab();
        break;
      case 'export-xls':
        this.exportService.exportToExcel(this.objectives, this.columns, 'Liste des objectifs');
        break;
      case 'download-fiche':
        if (this.objectives.length > 0) {
          this.togglePdfGenerator();
        }
        break;
      case 'export':
        break;
    }
  }

  onEditObjective(objective: any): void {
    // Appel de l'API pour récupérer les détails à jour avant d'ouvrir la modale
    this.apiVariations.findOne(objective.objectiveCode).subscribe({
      next: (response) => {
        const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
          backdrop: 'static',
          fullscreen: true,
          scrollable: true,
        });
        const isFix = response['data'].status === Status.INITIALISE;
        modalRef.componentInstance.mode = isFix ? 'fix' : 'edit';
        modalRef.componentInstance.actionTitle = isFix ? "Fixer l'objectif" : "Modification de l'objectif";
        modalRef.componentInstance.objective = response['data'];
        modalRef.componentInstance.category = this.selectedCategory;
        modalRef.componentInstance.employee = this.employee;
        
        // Gérer le résultat du modal
        modalRef.result.then((result: any) => {
          if (result && result.success) {
            // Afficher le message de succès
            const action = isFix ? 'fixé' : 'modifié';
            this.notificationService.success(`L'objectif a été ${action} avec succès`);
            // Rafraîchir le tableau
            this.loadObjectivesByTab();
          }
        }).catch(() => {
          // Modal fermé sans action
        });
      }
    });
  }

  onAddComment(objective: any): void {
    const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
      backdrop: 'static',
      fullscreen: true,
      scrollable: true,
    });
    modalRef.componentInstance.mode = 'comment';
    modalRef.componentInstance.objective = objective;
    modalRef.componentInstance.category = this.selectedCategory;
    modalRef.componentInstance.employee = this.employee;
  }

  onAcceptObjective(objective: any): void {
    this.apiVariations.findOne(objective.objectiveCode).subscribe({
      next: (response) => {
        const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
          backdrop: 'static',
          fullscreen: false,
          scrollable: true,
        });
        modalRef.componentInstance.mode = 'comment';
        modalRef.componentInstance.objective = response['data'];
        modalRef.componentInstance.category = this.selectedCategory;
        modalRef.componentInstance.employee = this.employee;
        modalRef.result.then((result: any) => {
          if (result && result.comment) {
            // Confirmation avant API
            const confirmRef = this.modalService.open(ModalConfirmComponent, {
              backdrop: 'static',
              centered: true,
            });
            confirmRef.componentInstance.title = 'Confirmation';
            confirmRef.componentInstance.message = 'Êtes-vous sûr de vouloir accepter cet objectif ?';
            confirmRef.componentInstance.confirmText = 'Oui, accepter';
            confirmRef.componentInstance.cancelText = 'Annuler';
            confirmRef.componentInstance.icon = 'pi pi-check';
            confirmRef.result.then(() => {
              const payload = {
                apiNumber: objective.objectiveCode,
                employeeId: this.employee?.employeeId || this.connectedAgent?.matricule,
                year: objective.year,
                acceptedComment: result.comment
              };
              this.apiVariations.acceptObjective(objective.objectiveCode, payload).subscribe({
                next: () => {
                  this.notificationService.success('Objectif accepté avec succès');
                  modalRef.close(); // Fermer le modal principal uniquement en succès
                  this.loadObjectivesByTab();
                },
                error: (error: any) => {
                  console.error('Erreur lors de l\'acceptation:', error);
                  // this.notificationService.error('Erreur lors de l\'acceptation');
                  // NE PAS fermer le modal principal
                }
              });
            }).catch(() => {});
          }
        }).catch(() => {});
      }
    });
  }

  onValidateObjective(objective: any): void {
    this.apiVariations.findOne(objective.objectiveCode).subscribe({
      next: (response) => {
        this.selectedObjectiveForAction = response['data'];
        // Ici, si tu veux ouvrir un modal, tu peux le faire comme pour les autres actions
      }
    });
  }

  onApproveObjective(objective: any): void {
    this.apiVariations.findOne(objective.objectiveCode).subscribe({
      next: (response) => {
        const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
          backdrop: 'static',
          fullscreen: false,
          scrollable: true,
        });
        modalRef.componentInstance.mode = 'comment';
        modalRef.componentInstance.objective = response['data'];
        modalRef.componentInstance.category = this.selectedCategory;
        modalRef.componentInstance.employee = this.employee;
        modalRef.result.then((result: any) => {
          if (result && result.comment) {
            // Confirmation avant API
            const confirmRef = this.modalService.open(ModalConfirmComponent, {
              backdrop: 'static',
              centered: true,
            });
            confirmRef.componentInstance.title = 'Confirmation';
            confirmRef.componentInstance.message = 'Êtes-vous sûr de vouloir approuver cet objectif ?';
            confirmRef.componentInstance.confirmText = 'Oui, approuver';
            confirmRef.componentInstance.cancelText = 'Annuler';
            confirmRef.componentInstance.icon = 'pi pi-check-circle';
            confirmRef.result.then(() => {
              const payload = {
                apiNumber: objective.objectiveCode,
                employeeId: this.employee?.employeeId || this.connectedAgent?.matricule,
                year: objective.year,
                approvedComment: result.comment
              };
              this.apiVariations.approveObjective(objective.objectiveCode, payload).subscribe({
                next: () => {
                  this.notificationService.success('Objectif approuvé avec succès');
                  modalRef.close(); // Fermer le modal principal uniquement en succès
                  this.loadObjectivesByTab();
                },
                error: (error: any) => {
                  console.error('Erreur lors de l\'approbation:', error);
                  // this.notificationService.error('Erreur lors de l\'approbation');
                  // NE PAS fermer le modal principal
                }
              });
            }).catch(() => {});
          }
        }).catch(() => {});
      }
    });
  }


  // Ajout : Validation de la revue (N+1) - objectif individuel
  onValidateReviewObjective(objective: any): void {
    this.selectedObjectiveForAction = objective;
  }

  // Ajout : Validation de la revue en masse (N+1)
  onValidateReviewObjectives(): void {
  }

  // Ajout : Fixer tous les objectifs (N+1)
  onFixAllObjectives(): void {
    const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
      backdrop: 'static',
      fullscreen: true,
      scrollable: true,
    });
    modalRef.componentInstance.mode = 'fix-all';
    modalRef.componentInstance.category = this.selectedCategory;
    modalRef.componentInstance.employee = this.employee;
    
    modalRef.result.then((result: any) => {
      if (result && result.success) {
        this.notificationService.success('Tous les objectifs ont été fixés avec succès');
        this.loadObjectivesByTab();
      }
    }).catch(() => {
      // Modal fermé sans action
    });
  }

  // Méthodes de confirmation pour les actions individuelles
  onConfirmValidate(): void {
    if (this.selectedObjectiveForAction) {
      const payload = {
        apiNumber: this.selectedObjectiveForAction.objectiveCode,
        employeeId: this.employee?.employeeId || this.connectedAgent?.matricule,
        year: this.selectedObjectiveForAction.year
      };
      
      this.apiVariations.validateObjective(this.selectedObjectiveForAction.objectiveCode, payload).subscribe({
        next: () => {
          this.notificationService.success('Objectif validé avec succès');
          this.loadObjectivesByTab();
        },
        error: (error: any) => {
          console.error('Erreur lors de la validation:', error);
        }
      });
    }
    this.selectedObjectiveForAction = null;
  }

  onConfirmValidateReview(): void {
    if (this.selectedObjectiveForAction) {
      const payload = {
        apiNumber: this.selectedObjectiveForAction.objectiveCode,
        employeeId: this.employee?.employeeId || this.connectedAgent?.matricule,
        year: this.selectedObjectiveForAction.year
      };
      
      this.apiVariations.validateObjective(this.selectedObjectiveForAction.objectiveCode, payload).subscribe({
        next: () => {
          this.notificationService.success('Revue de l\'objectif validée avec succès');
          this.loadObjectivesByTab();
        },
        error: (error: any) => {
          console.error('Erreur lors de la validation de la revue:', error);
        }
      });
    }
    this.selectedObjectiveForAction = null;
  }

  // Ajout : Validation de la revue en masse (N+1) avec commentaire
  onConfirmValidateReviewBulk(): void {
    const modalRef = this.modalService.open(ModalConfirmComponent, {
      backdrop: 'static',
      centered: true,
    });
    modalRef.componentInstance.title = 'Validation de la revue en masse';
    modalRef.componentInstance.message = 'Merci de saisir un commentaire pour la validation en masse :';
    modalRef.componentInstance.confirmText = 'Valider';
    modalRef.componentInstance.cancelText = 'Annuler';
    modalRef.componentInstance.icon = 'pi pi-check-circle';
    modalRef.componentInstance.showCommentInput = true;

    modalRef.result.then((comment: string) => {
      if (comment) {
        const first = this.objectives[0];
        const payload = {
          apiNumber: first?.objectiveCode,
          employeeId: this.employee?.employeeId || this.connectedAgent?.matricule,
          year: first?.year,
          validatedComment: comment
        };
        this.apiVariations.bulkValidateObjectives(payload).subscribe({
          next: () => {
            this.notificationService.success('Revue de tous les objectifs validée avec succès');
            this.loadObjectivesByTab();
          },
          error: (error: any) => {
            console.error('Erreur lors de la validation de la revue en masse:', error);
          }
        });
      }
    }).catch(() => {});
  }

  // Ajout : Approbation en masse avec commentaire (N+2)
  onApproveAllObjectivesWithComment(): void {
    const modalRef = this.modalService.open(ModalConfirmComponent, {
      backdrop: 'static',
      fullscreen: false,
      scrollable: true,
    });
    modalRef.componentInstance.title = 'Approbation en masse';
    modalRef.componentInstance.message = 'Merci de saisir un commentaire pour l\'approbation en masse :';
    modalRef.componentInstance.confirmText = 'Approuver';
    modalRef.componentInstance.cancelText = 'Annuler';
    modalRef.componentInstance.icon = 'pi pi-check-circle';
    modalRef.componentInstance.showCommentInput = true;
    modalRef.componentInstance.mode = 'comment';
    modalRef.componentInstance.objective = null;
    modalRef.componentInstance.category = this.selectedCategory;
    modalRef.componentInstance.employee = this.employee;
    modalRef.result.then((comment: string) => {
      if (comment) {
        // Confirmation avant API
        const confirmRef = this.modalService.open(ModalConfirmComponent, {
          backdrop: 'static',
          centered: true,
        });
        confirmRef.componentInstance.title = 'Confirmation';
        confirmRef.componentInstance.message = 'Êtes-vous sûr de vouloir approuver tous les objectifs ?';
        confirmRef.componentInstance.confirmText = 'Oui, approuver';
        confirmRef.componentInstance.cancelText = 'Annuler';
        confirmRef.componentInstance.icon = 'pi pi-check-circle';
        confirmRef.result.then(() => {
          const first = this.objectives[0];
          const payload = {
            apiNumber: first?.objectiveCode,
            employeeId: this.employee?.employeeId || this.connectedAgent?.matricule,
            year: first?.year,
            approvedComment: comment
          };
          this.apiVariations.bulkApproveObjectives(payload).subscribe({
            next: () => {
              this.notificationService.success('Tous les objectifs ont été approuvés avec succès');
              modalRef.close(); // Fermer le modal principal uniquement en succès
              this.loadObjectivesByTab();
            },
            error: (error: any) => {
              // this.notificationService.error('Erreur lors de l\'approbation en masse');
              // NE PAS fermer le modal principal
            }
          });
        }).catch(() => {});
      }
    }).catch(() => {});
  }

  get bulkActionButtons() {
    return this.actionButtons?.filter(btn => btn.action && !['create-objective', 'refresh', 'export-xls'].includes(btn.action)) || [];
  }

  get mainActionButtons() {
    const path = window.location.pathname;
    const isN1 = path.includes('/employee/n1');
    const isApiTab = this.tab === 'api';
    const isInitialized = this.employee?.status === Status.INITIALISE;
    const isFixed = this.employee?.status === Status.FIXE;
    const buttons = [
      {
        label: 'Ajouter un objectif',
        icon: 'pi pi-plus',
        styleClass: 'btn btn-success text-white',
        action: 'create-objective',
        show: isN1 && isApiTab && (isInitialized || isFixed),
      },
      {
        label: 'Rafraîchir',
        icon: 'pi pi-refresh',
        styleClass: 'btn btn-custom-dark text-white',
        action: 'refresh',
        show: true,
      },
      {
        label: 'Exporter',
        icon: 'pi pi-file-excel',
        styleClass: 'btn btn-success text-white',
        action: 'export-xls',
        show: true,
      }
    ];
    return buttons.filter(btn => btn.show);
  }

  openConfirmValidate() {
    const modalRef = this.modalService.open(ModalConfirmComponent, {
      backdrop: 'static',
      centered: true,
    });
    modalRef.componentInstance.title = 'Confirmation de validation';
    modalRef.componentInstance.message = 'Êtes-vous sûr de vouloir valider cet objectif ?';
    modalRef.componentInstance.confirmText = 'Oui, valider';
    modalRef.componentInstance.cancelText = 'Annuler';
    modalRef.componentInstance.icon = 'pi pi-check';
    modalRef.result.then(() => {
      this.onConfirmValidate();
    }).catch(() => {});
  }

  openConfirmValidateReview() {
    const modalRef = this.modalService.open(ModalConfirmComponent, {
      backdrop: 'static',
      centered: true,
    });
    modalRef.componentInstance.title = 'Confirmation de validation de revue';
    modalRef.componentInstance.message = 'Êtes-vous sûr de vouloir valider la revue de cet objectif ?';
    modalRef.componentInstance.confirmText = 'Oui, valider';
    modalRef.componentInstance.cancelText = 'Annuler';
    modalRef.componentInstance.icon = 'pi pi-check';
    modalRef.result.then(() => {
      this.onConfirmValidateReview();
    }).catch(() => {});
  }

  openConfirmValidateReviewBulk() {
    const modalRef = this.modalService.open(ModalConfirmComponent, {
      backdrop: 'static',
      centered: true,
    });
    modalRef.componentInstance.title = 'Confirmation de validation de revue en masse';
    modalRef.componentInstance.message = 'Êtes-vous sûr de vouloir valider la revue de tous les objectifs ?';
    modalRef.componentInstance.confirmText = 'Oui, valider';
    modalRef.componentInstance.cancelText = 'Annuler';
    modalRef.componentInstance.icon = 'pi pi-check-circle';
    modalRef.result.then(() => {
      this.onConfirmValidateReviewBulk();
    }).catch(() => {});
  }
}
