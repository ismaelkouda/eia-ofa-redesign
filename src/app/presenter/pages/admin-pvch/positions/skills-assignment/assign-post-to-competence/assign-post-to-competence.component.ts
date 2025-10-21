// import { Component, OnChanges, OnInit, SimpleChanges, ViewChild } from '@angular/core';
// import { TranslateModule, TranslateService } from '@ngx-translate/core';
// import { ActionButton, ColumnDefinition, TableActionButton } from '@core/interfaces/table';
// import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
// import { SearchComponent } from '@components/table/search/search.component';
// import { TabViewModule } from 'primeng/tabview';
// import { TableComponent } from '@components/table/table.component';
// import { CommonModule, Location } from '@angular/common';
// import { FilterComponent } from '@components/filter/filter.component';
// import { FilterItem } from '@core/interfaces/filter';
// import { ActivatedRoute, Router, RouterModule } from '@angular/router';
// import { Pagination } from '@core/interfaces/pagination';
// import { TableModule } from 'primeng/table';
// import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
// import { ButtonModule } from 'primeng/button';
// import { NotificationService } from '@core/services/notification.service';
// import { ExportService } from '@core/services/export.service';
// import { ConfirmDialogComponent } from '@shared/component/confirm-dialog/confirm-dialog.component';
// import { SkillsAffectedService } from '@core/services/skills-affected.service';
// import { Status } from '@core/constants/status.enum';

// @Component({
//   selector: 'app-assign-post-to-competence',
//   standalone: true,
//   imports: [
//     ConfirmDialogComponent,
//     TranslateModule,
//     ActionButtonsComponent,
//     SearchComponent,
//     TabViewModule,
//     NgxSkeletonLoaderModule,
//     TableComponent,
//     CommonModule,
//     FilterComponent,
//     ButtonModule,
//     RouterModule,
//     TableModule
//   ],
//   templateUrl: './assign-post-to-competence.component.html',
//   styleUrl: './assign-post-to-competence.component.scss'
// })
// export class AssignPostToCompetenceComponent implements OnInit, OnChanges {
//   columns: ColumnDefinition[] = [];
//   actionButtons: ActionButton[];
//   actionButtonsTable: TableActionButton[];
//   postes: any[] = [];
//   postesSelected: any[] = [];
//   globalFilterFields = ['code', 'name', 'status'];
//   searchTerm: string = '';
//   filterItems: FilterItem[] = [];
//   isLoading: boolean = true;
//   data: Pagination = {
//     count: 50,
//     currentPage: 1,
//     lastPage: 0,
//     perPage: 0,
//     total: 0,
//   };
//   skills: Array<{ skillLevelReferenceCode: string; skillCode: string }> = [];
//   isDisabled: boolean = true;
//   positionCode: string = '';
//   positionName: string = '';
//   @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;

//   constructor(
//     private translate: TranslateService,
//     private location: Location,
//     private skillsAffectedService: SkillsAffectedService,
//     private notificationService: NotificationService,
//     private exportService: ExportService,
//     private router: Router,
//     private route: ActivatedRoute
//   ) { }

//   ngOnInit(): void {
//     this.positionCode = this.route.snapshot.paramMap.get('code')!;
//     this.positionName = this.route.snapshot.paramMap.get('nom')!;

//     this.loadPostUnassignedSkills(this.data.currentPage, this.positionCode);
//     this.columns = this.initColumns();
//     this.actionButtons = this.initActionButtons();
//     this.actionButtonsTable = this.initActionButtonsTable();
//   }

//   ngOnChanges(changes: SimpleChanges): void {
//     if (changes['postesSelected']) {
//     }
//   }

//   private initColumns(): ColumnDefinition[] {
//     return [
//       { field: 'code', header: 'CODE', centerAlign: true, width: '120' },
//       { field: 'name', header: 'LIBEELE COMPETENCE', width: '400' },
//       {
//         field: 'status',
//         header: 'STATUT',
//         width: '150',
//         isBadge: true,
//         centerAlign: true,
//       },
//     ];
//   }

//   onClose() {
//     this.location.back();
//   }

//   onSearch(term: string) {
//     this.searchTerm = term;
//   }

//   private initFilterItems() {
//     this.filterItems = [
//       {
//         col: 2,
//         data: '',
//         type: 'input',
//         placeholder: this.translate.instant(
//           'AGENT_OPERATORS.FILTERS.PLACEHOLDERS.EXAMPLE_MATRICULE',
//         ),
//         labelText: this.translate.instant(
//           'AGENT_OPERATORS.FILTERS.LABELS.MATRICULE',
//         ),
//       },
//       {
//         col: 2,
//         data: '',
//         type: 'dropdown',
//         placeholder: this.translate.instant(
//           'AGENT_OPERATORS.FILTERS.PLACEHOLDERS.CHOOSE',
//         ),
//         labelText: this.translate.instant(
//           'AGENT_OPERATORS.FILTERS.LABELS.STATUS',
//         ),
//       },
//     ];
//   }

//   private initActionButtons() {
//     return [
//       {
//         label: this.translate.instant('ASSIGNMENTS.ACTIONS.AFFECT'),
//         icon: '',
//         disabled: this.postesSelected.length <= 0,
//         styleClass: 'p-button-lg p-button-rounded btn-custom-success mr-10',
//         action: 'addPoste',
//       },
//       {
//         label: this.translate.instant('GENERAL.ACTIONS.REFRESH'),
//         icon: 'pi pi-refresh',
//         styleClass: 'p-button-lg p-button-rounded btn-custom-dark mr-10',
//         action: 'refresh',
//       },
//       {
//         label: this.translate.instant('GENERAL.ACTIONS.XLS'),
//         icon: 'pi pi-file-excel',
//         styleClass: 'p-button-lg p-button-rounded btn-excel mr-10',
//         action: 'export-xls',
//       },
//     ];
//   }

//   public getActionButtonsForPoste(poste: any): TableActionButton[] {
//     const commonButtons: TableActionButton[] = [
//     ];

//     return [...commonButtons];
//   }

//   private initActionButtonsTable() {
//     return [
//     ];
//   }

//   onActionTriggered(action: string) {
//     switch (action) {
//       case 'addPoste':
//         this.confirmDialog.showAlert();
//         break;
//       case 'refresh':
//         this.loadPostUnassignedSkills(this.data.currentPage, this.positionCode);
//         break;
//       case 'export-xls':
//         this.exportService.exportToExcel(this.postes, this.columns,
//           this.translate.instant('TRIGGER_ELEMENT.ACTIONS.EXPORT_FILE'));
//         break;
//       case 'close':
//         console.log('closed');
//         break;
//       case 'export':
//         break;
//     }
//   }

//   loadPostUnassignedSkills(currentPage: number, positionCode: string): void {
//     this.skillsAffectedService.getPostUnassignedSkills(currentPage, positionCode).subscribe({
//       next: (result) => {
//         if (!result.error && result.data) {
//           this.data = result.data;
//           this.postes = result.data.map((item: any) => ({ ...item, status: item.isActive ? Status.ACTIF : Status.INACTIF }));
//           // this.postes = result.data.data;
//           this.isLoading = false;
//         }
//       },
//       error: (err) => {
//         console.error('Erreur de requête', err);
//         this.isLoading = false;
//       }
//     });
//   }

//   setPostes(data: any[]) {
//     this.postesSelected = data;
//     this.isDisabled = this.postesSelected.length <= 0;
//     this.actionButtons[0].disabled = this.isDisabled;
//   }

//   private updateActionButtons() {
//     const assignButton = this.actionButtons.find(button => button.action === 'addPoste');

//     if (assignButton) {
//       assignButton.disabled = this.postesSelected.length === 0;
//     }
//   }

//   assignmentPostes() {
//     for (let poste of this.postesSelected) {
//       this.skills.push({ skillCode: poste.code, skillLevelReferenceCode: poste.name })
//     }
//     console.log("this.postesSelected", this.postesSelected);
//     console.log("this.skills", this.skills);
//     this.skillsAffectedService.assignSkillsAssignedPost(this.skills, this.positionCode).subscribe({
//       next: (result: any) => {
//         if (result.error === false) {
//           this.notificationService.success("Affectation effectuée avec succès!");
//           this.skills = [];
//           this.postesSelected = [];
//           this.updateActionButtons();

//           this.loadPostUnassignedSkills(this.data.currentPage, this.positionCode);
//         }
//       },
//       error: (err: any) => {
//         console.error('Erreur de requête', err);
//       }
//     });
//   }

//   get affectTitle(): string {
//     return this.translate.instant('SUPERVISION_PROFILES.AFFECT', {
//       nom: this.positionName
//     });
//   }
// }
