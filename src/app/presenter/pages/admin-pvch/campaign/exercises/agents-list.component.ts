import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { SearchComponent } from '@components/table/search/search.component';
import { FilterComponent } from '@components/filter/filter.component';
import { FilterItem } from '@core/interfaces/filter';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { Status } from '@core/constants/status.enum';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NotificationService } from '@core/services/notification.service';
import { TranslateModule } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { Pagination } from '@core/interfaces/pagination';
import { ActionButton, ColumnDefinition, TableActionButton } from '@core/interfaces/table';
import { ExercisesService } from './services/exercises.service';
import { ExportService } from '@core/services/export.service';
import { TableComponent } from '@components/table/table.component';
import { Employee } from '@pages/admin-pvch/agent-repository/agents/interfaces/agents';
import { TabViewModule } from 'primeng/tabview';
import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
import { EditAgentModalComponent } from './modals/edit-agent-modal.component';
import { MenuItem } from 'primeng/api';
import { AgentsService } from '@pages/admin-pvch/agent-repository/agents/services/agents.service';

@Component({
    selector: 'app-agents-list',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        SearchComponent,
        TableComponent,
        FilterComponent,
        TableModule,
        InputTextModule,
        ButtonModule,
        ActionButtonsComponent,
        TranslateModule,
        TabViewModule,
        RouterModule
    ],
    templateUrl: './agents-list.component.html',
    styleUrls: ['./agents-list.component.scss'],
})

export class AgentsListComponent implements OnInit {
    agents: Employee[] = [];
    campaignId: string;
    exerciseYear: string;
    agentSearchTerm: string = '';
    agentData = {
        count: 10,
        currentPage: 1,
        lastPage: 1,
        perPage: 10,
        total: 0,
    };

    filterItems: FilterItem[] = [];
    isLoadingAgents = false;

    campagne: any;

    requetsAM: any = [];
    requetsIC: any = [];
    requetsOE: any = [];
    public requestsAMPagination: any;
    public requestsICPagination: any;
    public requestsOEPagination: any;
    data: Pagination = {
        count: 50,
        currentPage: 1,
        lastPage: 0,
        perPage: 0,
        total: 0,
    };
    actionButtons: ActionButton[];
    columns: ColumnDefinition[] = [];
    actionButtonsTable: TableActionButton[];
    globalFilterFields = ['employeeId', 'fullName', 'organizationalEntityName', 'gender', 'contractType', 'organizationalEntityName', 'direction'];
    loading = false;
    searchTerm: string = '';
    private agentsService = inject(AgentsService);
    private exercisesService = inject(ExercisesService);

    generalDirections: any[] = [];
    structures: any[] = [];
    directionCode: string;
    organizationalEntityCode: string;
    classificationCode: string;
    employeeId: string;
    fullName: string

    constructor(
        private modalService: NgbModal,
        private notificationService: NotificationService,
        private titleService: Title,
        private router: Router,
        private route: ActivatedRoute,
        private exportService: ExportService
    ) { }

    ngOnInit(): void {

        this.columns = this.initColumns();
        this.actionButtons = this.initActionButtons();
        this.initFilterItems();
        this.loadExerciseAndAgents();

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

    loadExerciseAndAgents(): void {
        this.campaignId = this.route.snapshot.paramMap.get('campaignId') as string;
        console.log("campaignId", this.campaignId);
        this.exerciseYear = this.route.snapshot.paramMap.get('exerciseYear') as string;
        console.log("exerciseYear", this.exerciseYear);

        if (!this.campaignId) {
            this.notificationService.error('ID de l\'exercice manquant');
            this.router.navigate(['/admin-pvch/campaign/exercises']);
            return;
        }

        this.loadAgentsData(this.data.currentPage);
    }

    loadAgentsData(currentPage: any): void {
        this.loading = true;
        this.exercisesService.getAgents(currentPage, this.campaignId ?? '', this.directionCode ?? '', this.organizationalEntityCode ?? '', this.classificationCode ?? '', this.employeeId ?? '', this.fullName ?? '')
            .subscribe({
                next: (result) => {
                    if (!result.error && result.data) {
                        this.data = result.data;
                        this.campagne = result.data.campaign;
                        this.requetsAM = result.data.data.AM.data.map((user: any) => {
                            return {
                                ...user,
                                fullName: `${user.employee.firstName} ${user.employee.lastName}`,
                                splitActions: result.data.campaign?.status === Status.CLOSED ? [] : this.getSplitActionButtonsForUserProfile(user)
                            };
                        });
                        this.requetsIC = result.data.data.IC.data.map((user: any) => {
                            return {
                                ...user,
                                fullName: `${user.employee.firstName} ${user.employee.lastName}`,
                                splitActions: result.data.campaign?.status === Status.CLOSED ? [] : this.getSplitActionButtonsForUserProfile(user)
                            };
                        });
                        this.requetsOE = result.data.data.OE.data.map((user: any) => {
                            return {
                                ...user,
                                fullName: `${user.employee.firstName} ${user.employee.lastName}`,
                                splitActions: result.data.campaign?.status === Status.CLOSED ? [] : this.getSplitActionButtonsForUserProfile(user)
                            };
                        });
                        this.requestsAMPagination = result.data.data.AM;
                        this.requestsICPagination = result.data.data.IC;
                        this.requestsOEPagination = result.data.data.OE;

                        this.actionButtonsTable = this.initActionButtonsTable(result.data.campaign);
                    }

                    this.loading = false;
                },
                error: (err) => {
                    console.error('Erreur de requête', err);
                    this.loading = false;
                },
            });
    }

    public getActionButtonsForUserProfile(r: any): TableActionButton[] {
        const commonButtons: TableActionButton[] = [
            {
                label: '',
                icon: 'pi pi-pencil',
                styleClass: 'btn btn-warning btn-sm action-btn',
                callback: (rowData: any) => this.editAgent(rowData)
            },
        ];
        return [...commonButtons];
    }

    public getSplitActionButtonsForUserProfile(r: any): TableActionButton[] {
        return [
            {
                label: 'Initialiser',
                icon: 'pi pi-plus',
                tooltipLabel: 'Initialiser',
                callback: (rowData: any) => {
                    rowData.status = Status.INITIALISE;
                    this.updateAgentStatus(rowData);
                }
            },
            {
                label: 'Soumettre',
                icon: 'pi pi-send',
                tooltipLabel: 'Soumettre',
                callback: (rowData: any) => {
                    rowData.status = Status.SOUMIS;
                    this.updateAgentStatus(rowData);
                }
            },
            {
                label: 'Effectuer',
                icon: 'pi pi-flag',
                tooltipLabel: 'Effectuer',
                callback: (rowData: any) => {
                    rowData.status = Status.TERMINE;
                    this.updateAgentStatus(rowData);
                }
            },
            {
                label: 'Accepter',
                icon: 'pi pi-bullseye',
                tooltipLabel: 'Accepter',
                callback: (rowData: any) => {
                    rowData.status = Status.ACCEPTE_OBJECTIF;
                    this.updateAgentStatus(rowData);
                }
            },
            {
                label: 'Valider',
                icon: 'pi pi-check',
                tooltipLabel: 'Valider',
                callback: (rowData: any) => {
                    rowData.status = Status.VALIDE;
                    this.updateAgentStatus(rowData);
                }
            },
            {
                label: 'Approuver',
                icon: 'pi pi-thumbs-up',
                tooltipLabel: 'Approuver',
                callback: (rowData: any) => {
                    rowData.status = Status.APPROUVE;
                    this.updateAgentStatus(rowData);
                }
            }
        ];
    }


    refreshData(): void {
        this.loadAgentsData(this.data.currentPage);
    }

    private initColumns(): ColumnDefinition[] {
        return [
            { field: 'employeeId', header: 'MATRICULE', centerAlign: true, width: '120' },
            { field: 'fullName', header: 'NOM & PRENOMS', width: '350' },
            { field: 'category', header: 'CATEGORIE', centerAlign: true, width: '100' },
            { field: 'directionCode', header: 'DIRECTION', width: '150' },
            { field: 'organizationalEntityCode', header: 'STRUCTURE', width: '350' },
            {
                field: 'status',
                header: 'STATUT',
                centerAlign: true,
                isBadge: true,
                width: '150'
            }
        ];
    }

    private initFilterItems() {
        this.filterItems = [
            {
                col: 2,
                data: this.generalDirections,
                type: 'dropdown',
                value: this.directionCode,
                placeholder: 'Sélectionner',
                labelText: 'Direction',
                optionFilterLabel: 'name',
                callbackFunction: (value: any) => this.onDirectionValueChange(value)
            },
            {
                col: 2,
                data: this.structures,
                type: 'dropdown',
                value: this.organizationalEntityCode,
                placeholder: 'Sélectionner',
                labelText: 'Structure',
                optionFilterLabel: 'name',
                callbackFunction: (value: any) => this.onStructureValueChange(value),
            },
            {
                col: 2,
                data: '',
                type: 'input',
                value: this.employeeId,
                placeholder: 'Ex: 1493',
                labelText: 'Matricule',
                callbackFunction: (value: any) => this.onMatriculeValueChange(value),
            },
            {
                col: 2,
                data: '',
                type: 'input',
                value: this.fullName,
                placeholder: 'Nom ou Prénoms',
                labelText: 'Nom ou Prénoms',
                callbackFunction: (value: any) => this.onFullNameValueChange(value),
            },
        ];
    }

    onDirectionValueChange(value: any) {
        this.directionCode = value?.code;
        if (!this.directionCode) {
            this.directionCode = '';
            this.structures = [];
            this.initFilterItems();
            return
        };
        this.loadStructuresDatas(this.directionCode);
    }
    onStructureValueChange(value: any) {
        this.organizationalEntityCode = value?.code
    }
    onClassificationValueChange(value: any) {
        this.classificationCode = value?.code;
    }
    onMatriculeValueChange(value: any) {
        this.employeeId = value;
    }
    onFullNameValueChange(value: any) {
        this.fullName = value;
    }

    private initActionButtonsTable(campaign: any): TableActionButton[] {
        if (campaign?.status === Status.CLOSED) {
            return [
                {
                    label: '',
                    icon: 'pi pi-eye',
                    styleClass: 'btn btn-info btn-sm action-btn',
                    callback: (rowData: any) => this.viewAgent(rowData)
                },
            ];
        } else {
            return [
                {
                    label: '',
                    icon: 'pi pi-pencil',
                    styleClass: 'btn btn-warning btn-sm action-btn',
                    callback: (rowData: any) => this.editAgent(rowData)
                },
            ];
        }
    }

    onActionTriggered(action: string) {
        switch (action) {
            case 'add-agent':
                this.createAgent();
                break;
            case 'refresh':
                this.loadAgentsData(this.data.currentPage);
                break;
            case 'export-xls':
                this.exportService.exportToExcel(this.agents, this.columns, 'Liste des campagnes');
                break;
            case 'export':
                this.exportAgents();
                break;
        }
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

    createAgent(): void {
        if (!this.campaignId) {
            this.notificationService.error('Aucun exercice sélectionné');
            return;
        }

        // const modalRef = this.modalService.open(CreateAgentModalComponent, {
        //     size: 'lg',
        //     centered: true,
        //     backdrop: 'static',
        //     keyboard: false
        // });

        // modalRef.componentInstance.campaignId = this.campaignId;

        // modalRef.result.then((result) => {
        //     if (result.success) {
        //         this.notificationService.success('Campagne créée avec succès');
        //         this.loadAgentsData(this.data.currentPage);
        //     }
        // }).catch(() => {
        //     // Modal fermé sans action
        // });
    }

    editAgent(agent: any): void {

        this.router.navigate([agent.employee.employeeId, 'edit'], { relativeTo: this.route });
        // const modalRef = this.modalService.open(EditAgentModalComponent, {
        //     size: 'lg',
        //     centered: true,
        //     backdrop: 'static',
        //     keyboard: false
        // });

        // modalRef.componentInstance.agentId = agent.id;
        // modalRef.componentInstance.agentName = agent.fullName;

        // modalRef.result.then((result) => {
        //     if (result.success) {
        //         this.notificationService.success('Date de fin de l\'agent modifiée avec succès');
        //         this.loadAgentsData(this.data.currentPage);
        //     }
        // }).catch(() => {
        //     // Modal fermé sans action
        // });
    }

    viewAgent(agent: any): void {

        this.router.navigate([agent.employee.employeeId, 'view'], { relativeTo: this.route });
    }

    exportAgents(): void {
        this.exportService.exportToExcel(this.agents, this.columns, 'Liste des campagnes');
    }

    updateAgentStatus(agent: any): void {
        console.log("Agent before status change:", agent);

        let message: string;
        let confirmTitle: string;
        let confirmText: string;

        switch (agent.status) {
            case Status.INITIALISE:
                message = 'Agent désactivé et fermé';
                confirmTitle = 'Désactiver l\'agent';
                confirmText = `Êtes-vous sûr de vouloir désactiver et fermer l'agent "<b>${agent?.employee?.firstName} ${agent?.employee?.lastName}</b>" ?`;
                break;

            case Status.SOUMIS:
                message = 'Agent soumis';
                confirmTitle = 'Soumettre l\'agent';
                confirmText = `Confirmez-vous la soumission de l'agent "<b>${agent?.employee?.firstName} ${agent?.employee?.lastName}</b>" ?`;
                break;

            case Status.TERMINE:
                message = 'Agent marqué comme terminé';
                confirmTitle = 'Terminer l\'agent';
                confirmText = `Êtes-vous sûr de vouloir marquer l'agent "<b>${agent?.employee?.firstName} ${agent?.employee?.lastName}</b>" comme terminé ?`;
                break;

            case Status.COMPLETE:
                message = 'Agent complété';
                confirmTitle = 'Compléter l\'agent';
                confirmText = `Voulez-vous marquer l'agent "<b>${agent?.employee?.firstName} ${agent?.employee?.lastName}</b>" comme complété ?`;
                break;

            case Status.REVU:
                message = 'Agent revu';
                confirmTitle = 'Revoir l\'agent';
                confirmText = `Confirmez-vous la révision de l'agent "<b>${agent?.employee?.firstName} ${agent?.employee?.lastName}</b>" ?`;
                break;

            case Status.ACCEPTE_OBJECTIF:
                message = 'Objectif de l\'agent accepté';
                confirmTitle = 'Accepter l\'objectif';
                confirmText = `Êtes-vous sûr de vouloir accepter l'objectif de l'agent "<b>${agent?.employee?.firstName} ${agent?.employee?.lastName}</b>" ?`;
                break;

            case Status.VALIDE:
                message = 'Agent validé';
                confirmTitle = 'Valider l\'agent';
                confirmText = `Voulez-vous valider l'agent "<b>${agent?.employee?.firstName} ${agent?.employee?.lastName}</b>" ?`;
                break;

            case Status.APPROUVE:
                message = 'Agent approuvé';
                confirmTitle = 'Approuver l\'agent';
                confirmText = `Confirmez-vous l'approbation de l'agent "<b>${agent?.employee?.firstName} ${agent?.employee?.lastName}</b>" ?`;
                break;

            default:
                message = 'Statut de l\'agent modifié';
                confirmTitle = 'Modifier le statut';
                confirmText = `Êtes-vous sûr de vouloir modifier le statut de l'agent "<b>${agent?.employee?.firstName} ${agent?.employee?.lastName}</b>" ?`;
                break;
        }

        Swal.fire({
            title: confirmTitle,
            html: confirmText,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#28a745',
            cancelButtonColor: '#6c757d',
            confirmButtonText: 'Oui, confirmer',
            cancelButtonText: 'Annuler',
            reverseButtons: true
        }).then((result) => {
            if (result.isConfirmed) {
                const payload = {
                    status: agent.status,
                    employeeId: agent.employee.employeeId,
                    campaignId: this.campaignId
                };
                this.exercisesService.UpdateAgentStatus(payload).subscribe({
                    next: (result: any) => {
                        if (result.error === false) {
                            this.notificationService.success(result.message ?? message);
                            this.loadAgentsData(this.data.currentPage);
                        }
                    },
                    error: (err: any) => {
                        console.error('Erreur de requête', err);
                    }
                });
            }
        });
    }


    backToExercises(): void {
        this.router.navigate([`/campaign/exercises/${this.exerciseYear}`]);
    }

    onSearch(term: string): void {
        this.agentSearchTerm = term;
        // TODO: Implémenter la recherche
    }

    onFilter(): void {
        this.loadAgentsData(this.data.currentPage);
    }

    getStatusBadgeClass(status: string): string {
        switch (status) {
            case Status.ACTIVE:
                return 'badge bg-success';
            case Status.CLOSED:
                return 'badge bg-secondary';
            case Status.PENDING:
                return 'badge bg-warning';
            default:
                return 'badge bg-secondary';
        }
    }

    getStatusLabel(status: string): string {
        switch (status) {
            case Status.ACTIVE:
                return 'Actif';
            case Status.CLOSED:
                return 'Fermé';
            case Status.PENDING:
                return 'En attente';
            default:
                return 'Inconnu';
        }
    }

}
