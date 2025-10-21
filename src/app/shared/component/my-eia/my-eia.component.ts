import { CommonModule, NgFor } from '@angular/common';
import { Component, OnInit, Input, ViewChild, Output, EventEmitter, ChangeDetectorRef, OnChanges, SimpleChanges } from '@angular/core';
import { forkJoin, Observable } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { TooltipModule } from 'primeng/tooltip';
import { EiaCompetencesComponent } from './competences/eia-competences.component';
import { EiaFormationsComponent } from './formations/eia-formations.component';
import { EiaCareerComponent } from './career/eia-career.component';
import { SyntheseGlobaleComponent } from './synthese-globale/synthese-globale.component';
import { GlobalEvaluationSynthesisComponent } from '../global-evaluation-synthesis/global-evaluation-synthesis.component';
import { Router, ActivatedRoute } from '@angular/router';
import { StorageService } from 'src/app/core/services/storage.service';
import { PdfFicheService } from 'src/app/shared/services/pdf-fiche.service';
import { NotificationService } from 'src/app/core/services/notification.service';
import { ToastManagerService } from 'src/app/core/services/toast-manager.service';
import { HttpClient } from '@angular/common/http';
import { ModalConfirmComponent } from '@components/modals/confirm/modal-confirm.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { EvaluationAcceptanceModalComponent, EvaluationRating } from '../evaluation-acceptance-modal/evaluation-acceptance-modal.component';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { SaveEvaluationSheetUseCase } from '@application/use-cases/evaluation/save-evaluation-sheet.usecase';
import { EVALUATION_REPOSITORY } from '@core/tokens/evaluation-repository.token';
import { EvaluationRepositoryImpl } from '@data/repositories/evaluation.repository.impl';
import { CareerEvaluationUseCase } from '@application/use-cases/career/career-evaluation.usecase';
import { Career, CareerEvaluationPayload } from '@domain/models/career.model';
import { CAREER_REPOSITORY } from '@core/tokens/modules/career/career-repository.token';
import { CareerRepositoryImpl } from '@data/repositories/modules/career/career.repository.impl';
import { CompetenceEvaluationUseCase } from '@application/use-cases/competences/competence-evaluation.usecase';
import { EvaluationSkill, CompetenceEvaluationPayload } from '@domain/models/competence.model';
import { COMPETENCES_REPOSITORY } from '@core/tokens/modules/competences/competences-repository.token';
import { CompetencesRepositoryImpl } from '@data/repositories/modules/competences/competences.repository.impl';
import { DateFrPipe } from 'src/app/shared/pipes/date-fr.pipe';
import { ReportingUseCases } from '@application/use-cases/modules/reporting/reporting.usecases';
import { REPORTING_PROVIDERS } from '@domain/services/reporting/reporting.provider';

interface GState {
  opacity: number;
}

@Component({
  selector: 'app-my-eia',
  templateUrl: './my-eia.component.html',
  styleUrls: ['./my-eia.component.scss'],
  imports: [FormsModule, NgFor, CommonModule, TooltipModule, EiaCompetencesComponent, EiaFormationsComponent, EiaCareerComponent, ModalConfirmComponent, SyntheseGlobaleComponent, GlobalEvaluationSynthesisComponent, DateFrPipe, EvaluationAcceptanceModalComponent],
  standalone: true,
  providers: [
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
    { provide: EVALUATION_REPOSITORY, useClass: EvaluationRepositoryImpl },
    { provide: CAREER_REPOSITORY, useClass: CareerRepositoryImpl },
    { provide: COMPETENCES_REPOSITORY, useClass: CompetencesRepositoryImpl },
    SaveEvaluationSheetUseCase,
    CareerEvaluationUseCase,
    CompetenceEvaluationUseCase,
    ReportingUseCases,
    ...REPORTING_PROVIDERS
  ],
})
export class MyEiaComponent implements OnInit, OnChanges {
  @Input() evaluation: any;
  @Input() isViewOnly: boolean = false; // Nouvelle propriété pour le mode visualisation
  @Input() typeSheet: string = 'normal'; // Propriété pour déterminer le type de fiche
  @Input() eiaNumber: string = ''; // Nouvelle propriété pour recevoir l'eiaNumber en input
  @Input() isAcceptanceMode: boolean = false; // Nouvelle propriété pour le mode acceptation
  @Output() close = new EventEmitter<void>(); // Output pour fermer la fiche
  
  // Propriétés pour les informations utilisateur et agent
  currentUser: any = null; // Informations de l'utilisateur connecté
  selectedAgent: any = null; // Informations de l'agent sélectionné
  
  // Propriété pour gérer le typeSheet actuel (pour les onglets)
  currentTypeSheet: string = 'normal';
  @ViewChild(EiaCompetencesComponent) competencesChild?: EiaCompetencesComponent;
  @ViewChild(EiaFormationsComponent) formationsChild?: EiaFormationsComponent;
  @ViewChild(EiaCareerComponent) careerChild?: EiaCareerComponent;
  @ViewChild(ModalConfirmComponent) confirmDialogChild?: ModalConfirmComponent;
  @ViewChild(SyntheseGlobaleComponent) syntheseGlobaleChild?: SyntheseGlobaleComponent;
  @ViewChild(GlobalEvaluationSynthesisComponent) globalEvaluationSynthesisChild?: GlobalEvaluationSynthesisComponent;
  evaluationGrid = [
    { label: 'Insuffisant', score: 50 },
    { label: 'Point à améliorer', score: 75 },
    { label: 'Adéquat / Normal / Réalisé', score: 100 },
    { label: 'Point fort', score: 125 },
    { label: 'Exceptionnel', score: 150 },
  ];

  selectedCategoryIndex = 0;
  selectedSectionIndex = 0;
  competencesAllSelected = false;
  showConfirmDialog = false;
  confirmDialogType: 'save' | 'submit' | 'validate' | 'validateN1' | 'approveN2' | 'career' | 'synthese' | 'competences' = 'save';
  confirmDialogConfig = {
    save: {
      title: 'Confirmation',
      message: 'Êtes-vous sûr de vouloir enregistrer ces données ?',
      confirmText: 'Oui, enregistrer',
      cancelText: 'Annuler',
      icon: 'pi pi-save'
    },
    submit: {
      title: 'Confirmation de soumission',
      message: 'Êtes-vous sûr de vouloir soumettre cette fiche d\'évaluation ? Cette action ne peut pas être annulée.',
      confirmText: 'Oui, soumettre',
      cancelText: 'Annuler',
      icon: 'pi pi-send'
    },
    validate: {
      title: 'Confirmation de validation EIA',
      message: 'Le statut de la fiche passera à "effectué" lorsque vous allez faire la validation. Êtes-vous sûr de vouloir valider cette fiche d\'évaluation ? Cette action ne peut pas être annulée.',
      confirmText: 'Oui, valider',
      cancelText: 'Annuler',
      icon: 'pi pi-check-circle'
    },
    career: {
      title: 'Confirmation',
      message: 'Êtes-vous sûr de vouloir enregistrer l\'évolution de carrière ?',
      confirmText: 'Oui, enregistrer',
      cancelText: 'Annuler',
      icon: 'pi pi-briefcase'
    },
    synthese: {
      title: 'Confirmation',
      message: 'Êtes-vous sûr de vouloir enregistrer la synthèse globale ?',
      confirmText: 'Oui, enregistrer',
      cancelText: 'Annuler',
      icon: 'pi pi-save'
    },
    validateN1: {
      title: 'Confirmation de validation EIA',
      message: 'Le statut de la fiche passera à "validé" lorsque vous allez faire la validation. Êtes-vous sûr de vouloir valider cette fiche d\'évaluation ? Cette action ne peut pas être annulée.',
      confirmText: 'Oui, valider',
      cancelText: 'Annuler',
      icon: 'pi pi-check-circle'
    },
    competences: {
      title: 'Confirmation',
      message: 'Êtes-vous sûr de vouloir enregistrer les compétences requises ?',
      confirmText: 'Oui, enregistrer',
      cancelText: 'Annuler',
      icon: 'pi pi-save'
    },
    approveN2: {
      title: 'Confirmation d\'approbation',
      message: 'Êtes-vous sûr de vouloir approuver cette évaluation ? Le statut passera à "approuvé".',
      confirmText: 'Approuver',
      cancelText: 'Annuler',
      icon: 'pi pi-check-circle'
    }
  };
  careerAllFilled = false;
  careerData: any = null;
  competencesData: EvaluationSkill[] = [];
  formationsData: any[] = [];
  autresFormationsData: any[] = [];
  isAutoEvaluation = false;
  isExportingPdf = false;
  // Propriétés pour la progression PDF
  pdfProgress = 0;
  pdfProgressMessage = '';
  pdfCurrentStep = 0;
  pdfTotalSteps = 0;
  isLoadingCareerData = false;
  isLoadingCompetencesData = false;
  isLoadingFormationsData = false;
  isLoadingAutresFormationsData = false;
  isLoadingEvaluationData = false;
  isSavingCompetences = false;
  isSavingFormations = false;
  isSavingCareer = false;
  isSavingSection = false;
  isSubmittingEvaluation = false;
  isValidatingEvaluation = false;
  isValidatingByN1 = false;
  isApprovingByN2 = false;
  userEiaNumber: string = '';
  employeeId: string = '';
  dashboardGrafanaUrl: string = ''; // URL du dashboard Grafana
  
  // Propriétés pour les commentaires et recommandations
  sectionCommentsAndRecommendations: { [key: string]: string } = {};
  
  // Propriétés pour le processus de validation avec progress
  isValidationInProgress = false;
  validationProgress = 0;
  validationTotalSections = 0;
  validationCurrentSection = 0;
  validationCurrentSectionName = '';
  
  // Propriétés pour le modal de récupération des données
  showRecoverDataModal = false;
  showRecoverEvaluationModal = false;
  isLoadingRecoverData = false;
  recoverDataType: 'evaluation' | 'competences' | 'career' | 'autres-formations' = 'evaluation';

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private storageService: StorageService,
    private pdfFicheService: PdfFicheService,
    private notificationService: NotificationService,
    private toastManager: ToastManagerService,
    private http: HttpClient,
    private modalService: NgbModal,
    private apiVariations: ApiVariationsUseCases,
    private saveEvaluationSheetUseCase: SaveEvaluationSheetUseCase,
    private careerEvaluationUseCase: CareerEvaluationUseCase,
    private competenceEvaluationUseCase: CompetenceEvaluationUseCase,
    private reportingUseCases: ReportingUseCases,
    private cdr: ChangeDetectorRef
  ) {
    // S'abonner aux événements de progression PDF
    this.pdfFicheService.progressEvent.subscribe((progressData) => {
      this.pdfProgress = progressData.progress;
      this.pdfProgressMessage = progressData.message;
      this.pdfCurrentStep = progressData.currentStep;
      this.pdfTotalSteps = progressData.totalSteps;
      this.cdr.detectChanges(); // Forcer la détection de changements
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['evaluation'] || changes['isAcceptanceMode']) {
      console.log('🔍 MyEiaComponent ngOnChanges Debug:');
      console.log('- evaluation.isAcceptanceMode:', this.evaluation?.isAcceptanceMode);
      console.log('- isAcceptanceMode input:', this.isAcceptanceMode);
      console.log('- evaluation.isViewOnly:', this.evaluation?.isViewOnly);
      console.log('- isViewOnly input:', this.isViewOnly);
      
      // Récupérer le statut depuis l'URL si l'évaluation change
      if (changes['evaluation'] && this.evaluation) {
        const statusParams = new URLSearchParams(window.location.search);
        const statusFromUrl = statusParams.get('status');
        if (statusFromUrl) {
          this.evaluation.agent_evaluation_status = statusFromUrl;
          
          // Si N+1 arrive avec un statut "accepted", rediriger vers la synthèse globale et mettre en mode visualisation
          if (statusFromUrl === 'accepted' && this.getUserRole() === 'n1') {
            this.isViewOnly = true;
            
            // Rediriger vers la synthèse globale après un délai
            setTimeout(() => {
              this.navigateToSyntheseGlobale();
            }, 100);
          }
          
          // Si N+1 arrive avec un statut "validated", mettre en mode visualisation complet (pas de redirection)
          if (statusFromUrl === 'validated' && this.getUserRole() === 'n1') {
            this.isViewOnly = true;
          }
          
          // Si N+2 arrive avec un statut "validated", mettre en mode visualisation pour permettre l'approbation
          if (statusFromUrl === 'validated' && this.getUserRole() === 'n2') {
            this.isViewOnly = true;
          }
          
          // Si le statut est "approved", mettre en mode visualisation complet pour tous les rôles
          if (statusFromUrl === 'approved') {
            this.isViewOnly = true;
          }
        }
      }
      
          // Désactiver le mode acceptation si le statut est déjà "accepted" ou "approved"
    if (this.evaluation?.agent_evaluation_status === 'accepted' || this.evaluation?.agent_evaluation_status === 'approved') {
      this.isAcceptanceMode = false;
    }
      
      // Mettre à jour les propriétés de l'évaluation si nécessaire
      if (changes['evaluation'] && this.evaluation) {
        // S'assurer que les propriétés isSimulated et isSubmitted sont correctes
        this.determineTypeSheetProperties();
      }
      
      this.cdr.detectChanges();
    }
  }

  async ngOnInit() {
    // Initialiser le typeSheet actuel
    this.currentTypeSheet = this.typeSheet;
    
    // Initialiser les informations utilisateur et agent
    await this.initializeUserAndAgentInfo();
    
    // Charger l'employeeId de manière asynchrone
    this.loadEmployeeId();
    
    // Utiliser l'eiaNumber reçu en input si disponible
    if (this.eiaNumber) {
      this.userEiaNumber = this.eiaNumber;
    }
    
    // Activer le loading des données d'évaluation si pas d'évaluation fournie ou si les données de l'agent ne sont pas complètes
    if (!this.evaluation || !this.isAgentDataLoaded()) {
      this.isLoadingEvaluationData = true;
    } else {
      // Si une évaluation est déjà fournie avec des données d'agent complètes, désactiver le loading
      this.isLoadingEvaluationData = false;
      
      // Déterminer les propriétés isSimulated et isSubmitted
      this.determineTypeSheetProperties();
    }
    
    // Récupérer le statut directement depuis l'URL
    const statusParams = new URLSearchParams(window.location.search);
    const statusFromUrl = statusParams.get('status');
    
    if (statusFromUrl && this.evaluation) {
      this.evaluation.agent_evaluation_status = statusFromUrl;
      
      // Si N+1 arrive avec un statut "accepted", rediriger vers la synthèse globale et mettre en mode visualisation
      if (statusFromUrl === 'accepted' && this.getUserRole() === 'n1') {
        this.isViewOnly = true;
        
        // Rediriger vers la synthèse globale après un délai seulement si pas en mode visualisation pure
        // Vérifier si isViewOnly=true dans l'URL (bouton Visualiser) vs action Accepter
        const urlParams = new URLSearchParams(window.location.search);
        const isViewOnlyFromUrl = urlParams.get('isViewOnly') === 'true';
        
        if (!isViewOnlyFromUrl) {
          setTimeout(() => {
            this.navigateToSyntheseGlobale();
          }, 100);
        }
      }
      
      // Si N+1 arrive avec un statut "validated", mettre en mode visualisation complet (pas de redirection)
      if (statusFromUrl === 'validated' && this.getUserRole() === 'n1') {
        this.isViewOnly = true;
      }
      
      // Si N+2 arrive avec un statut "validated", mettre en mode visualisation pour permettre l'approbation
      if (statusFromUrl === 'validated' && this.getUserRole() === 'n2') {
        this.isViewOnly = true;
      }
      
      // Si le statut est "approved", mettre en mode visualisation complet pour tous les rôles
      if (statusFromUrl === 'approved') {
        this.isViewOnly = true;
      }
    }

    // Détecter le mode auto-évaluation en premier
    const currentRoute = this.router.url;
    this.isAutoEvaluation = currentRoute.includes('/auto-evaluation');
    
    // Détecter le mode acceptation (quand on vient de l'action "Accepter")
    const urlParams = new URLSearchParams(window.location.search);
    const typeSheetFromUrl = urlParams.get('typeSheet');
    
    // Prioriser la valeur passée en input, sinon la calculer
    if (this.isAcceptanceMode === false) { // Si pas explicitement défini
      this.isAcceptanceMode = typeSheetFromUrl === 'normal' && this.getUserRole() === 'me';
    }
    
    // Désactiver le mode acceptation si le statut est déjà "accepted" ou "approved"
    if (this.evaluation?.agent_evaluation_status === 'accepted' || this.evaluation?.agent_evaluation_status === 'approved') {
      this.isAcceptanceMode = false;
    }

    // En mode acceptation, forcer le mode visualisation pour empêcher la modification des autres onglets
    if (this.isAcceptanceMode) {
      this.isViewOnly = true; // Mode visualisation pour empêcher la modification des autres onglets
      // Forcer la détection de changement après un délai
      setTimeout(() => {
        this.cdr.detectChanges();
      }, 100);
    }
    
    // En mode auto-évaluation, récupérer l'eiaNumber depuis l'utilisateur connecté
    if (this.isAutoEvaluation) {
      const user = await this.storageService.getData('user');
      this.userEiaNumber = user?.eiaNumber || user?.campaign?.eiaNumber || '';
      
      // En mode auto-évaluation, forcer le typeSheet à 'submitted'
      this.typeSheet = 'submitted';
      this.currentTypeSheet = 'submitted';
      
      if (this.userEiaNumber) {
        this.apiVariations.getEvaluationSheet(this.userEiaNumber, this.typeSheet).subscribe({
          next: (response: any) => {
            this.evaluation = this.mapEvaluationApiResponse(response.data);
            // Ne désactiver le loading que si les données de l'agent sont disponibles
            if (this.isAgentDataLoaded()) {
              this.isLoadingEvaluationData = false;
            }
            
            // Rafraîchir les données pour s'assurer que toutes les appréciations sont à jour
            this.refreshEvaluationData();
            
            // Charger les données de compétences, formations et carrière après avoir reçu l'évaluation
            this.loadCompetencesData();
            this.loadFormationsData();
            this.loadAutresFormationsData();
            this.loadCareerData();
          },
          error: (error: any) => {
            console.error('MyEiaComponent: Erreur lors du chargement auto-évaluation:', error);
            this.isLoadingEvaluationData = false;
          }
        });
      } else {
        console.error('MyEiaComponent: Aucun eiaNumber trouvé pour l\'auto-évaluation');
      }
      return;
    }
    
    // Mode normal (pas auto-évaluation) : vérifier s'il y a des données stockées depuis ActionResolver
    const selectedEiaRow = localStorage.getItem('selectedEiaRow');
    if (selectedEiaRow) {
      try {
        const rowData = JSON.parse(selectedEiaRow);
        
        // Récupérer l'eiaNumber depuis les données stockées
        const eiaNumber = rowData.eiaNumber || rowData.campaign?.eiaNumber || rowData.agent?.eiaNumber;
        if (eiaNumber) {
          this.userEiaNumber = eiaNumber;
          
          // Si on est en mode acceptation, naviguer directement vers l'onglet Synthèse globale
          if (this.isAcceptanceMode && !this.isViewOnly) {
            // Trouver l'index de l'onglet Synthèse globale
            setTimeout(() => {
              this.navigateToSyntheseGlobale();
            }, 100);
          }
          
          // Récupérer les propriétés isSimulated et isSubmitted depuis les données stockées
          if (this.evaluation) {
            // NE PAS écraser les données de l'API avec selectedEiaRow
            // Les données de l'API sont déjà correctement mappées dans mapEvaluationApiResponse
            
            // Le statut est maintenant géré dans mapEvaluationApiResponse
            this.saveTypeSheetProperties();
            
            // Vérifier si on doit naviguer vers la synthèse globale
            if (this.evaluation.shouldNavigateToSynthese && !this.isViewOnly) {
              setTimeout(() => {
                this.navigateToSyntheseGlobale();
              }, 100);
            }
          } else {
            // Si pas d'évaluation fournie, la charger via API
            this.apiVariations.getEvaluationSheet(this.userEiaNumber, this.typeSheet).subscribe({
              next: (response: any) => {
            this.evaluation = this.mapEvaluationApiResponse(response.data);
            // NE PAS écraser les données de l'API avec selectedEiaRow
            // Les données de l'API sont déjà correctement mappées dans mapEvaluationApiResponse
                // Ne désactiver le loading que si les données de l'agent sont disponibles
                if (this.isAgentDataLoaded()) {
                  this.isLoadingEvaluationData = false;
                }
                
                this.saveTypeSheetProperties();
                
                // Rafraîchir les données pour s'assurer que toutes les appréciations sont à jour
                this.refreshEvaluationData();
                
                // Vérifier si on doit naviguer vers la synthèse globale
                if ((this.evaluation.shouldNavigateToSynthese || this.isAcceptanceMode) && !this.isViewOnly) {
                  setTimeout(() => {
                    this.navigateToSyntheseGlobale();
                  }, 100);
                }
                
                // Forcer la détection de changement pour mettre à jour le template
                this.cdr.detectChanges();
                
                // Charger les données de compétences, formations et carrière
                this.loadCompetencesData();
                this.loadFormationsData();
                this.loadAutresFormationsData();
                this.loadCareerData();
              },
              error: (error: any) => {
                console.error('MyEiaComponent: Erreur lors du chargement:', error);
                this.isLoadingEvaluationData = false;
              }
            });
          }
        } else {
          console.error('MyEiaComponent: Aucun eiaNumber trouvé dans les données stockées');
        }
      } catch (error) {
        console.error('MyEiaComponent: Erreur lors du parsing des données stockées:', error);
      }
    } else {
      // Pas de données stockées : chargement automatique
      const eiaNumber = this.getEiaNumber();
      if (eiaNumber) {
        this.userEiaNumber = eiaNumber;
        this.apiVariations.getEvaluationSheet(this.userEiaNumber, this.typeSheet).subscribe({
          next: (response: any) => {
            this.evaluation = this.mapEvaluationApiResponse(response.data);
            // Ne désactiver le loading que si les données de l'agent sont disponibles
            if (this.isAgentDataLoaded()) {
              this.isLoadingEvaluationData = false;
            }
            this.determineTypeSheetProperties();
            
            // Rafraîchir les données pour s'assurer que toutes les appréciations sont à jour
            this.refreshEvaluationData();
            
            // Vérifier si on doit naviguer vers la synthèse globale
            if ((this.evaluation.shouldNavigateToSynthese || this.isAcceptanceMode) && !this.isViewOnly) {
              setTimeout(() => {
                this.navigateToSyntheseGlobale();
              }, 100);
            }
            
            // Forcer la détection de changement pour mettre à jour le template
            this.cdr.detectChanges();
            
            // Charger les données de compétences, formations et carrière
            this.loadCompetencesData();
            this.loadFormationsData();
            this.loadAutresFormationsData();
            this.loadCareerData();
          },
          error: (error: any) => {
            console.error('MyEiaComponent: Erreur lors du chargement automatique:', error);
            this.isLoadingEvaluationData = false;
          }
        });
      }
    }
  }

  // Méthode pour déterminer les propriétés isSimulated et isSubmitted basées sur l'URL et le typeSheet
  private determineTypeSheetProperties(): void {
    if (!this.evaluation) return;
    
    // Récupérer le typeSheet depuis l'URL
    const urlParams = new URLSearchParams(window.location.search);
    const typeSheetFromUrl = urlParams.get('typeSheet');
    
    // Récupérer le typeSheet actuel
    const currentTypeSheet = this.currentTypeSheet || this.typeSheet;
    
    // PRIORITÉ 1: Vérifier d'abord si l'évaluation a déjà les bonnes propriétés depuis l'API
    if (this.evaluation && (this.evaluation.isSimulated === true || this.evaluation.isSubmitted === true)) {
      return;
    }
    
    // PRIORITÉ 2: Essayer de récupérer depuis le storage
    const storageKey = `eia_properties_${this.userEiaNumber}`;
    const storedProperties = localStorage.getItem(storageKey);
    
    if (storedProperties) {
      try {
        const properties = JSON.parse(storedProperties);
        this.evaluation.isSimulated = properties.isSimulated === true;
        this.evaluation.isSubmitted = properties.isSubmitted === true;
        return;
      } catch (error) {
        console.error('Erreur lors du parsing des propriétés stockées:', error);
      }
    }
    
    // PRIORITÉ 3: Déterminer basées sur le typeSheet
    if (currentTypeSheet === 'simulated' || typeSheetFromUrl === 'simulated') {
      this.evaluation.isSimulated = true;
      this.evaluation.isSubmitted = false;
    } else if (currentTypeSheet === 'submitted' || typeSheetFromUrl === 'submitted') {
      this.evaluation.isSimulated = false;
      this.evaluation.isSubmitted = true;
    } else {
      // Pour le typeSheet 'normal', essayer de détecter si c'est une simulation
      // Vérifier l'URL ou d'autres indicateurs
      const currentUrl = window.location.href;
      const isSimulationUrl = currentUrl.includes('simulation') || currentUrl.includes('simulated');
      
      if (isSimulationUrl) {
        this.evaluation.isSimulated = true;
        this.evaluation.isSubmitted = false;
      } else {
        // Valeurs par défaut
        this.evaluation.isSimulated = false;
        this.evaluation.isSubmitted = false;
      }
    }
    
    // Sauvegarder les propriétés déterminées dans le storage
    this.saveTypeSheetProperties();
  }

  // Méthode pour sauvegarder les propriétés isSimulated et isSubmitted dans le storage
  private saveTypeSheetProperties(): void {
    if (!this.evaluation || !this.userEiaNumber) return;
    
    const storageKey = `eia_properties_${this.userEiaNumber}`;
    const properties = {
      isSimulated: this.evaluation.isSimulated || false,
      isSubmitted: this.evaluation.isSubmitted || false,
      timestamp: new Date().toISOString()
    };
    
    localStorage.setItem(storageKey, JSON.stringify(properties));
  }

  // Méthode pour mettre à jour les propriétés isSimulated et isSubmitted lors du changement de typeSheet
  private updateTypeSheetProperties(newTypeSheet: string): void {
    if (!this.evaluation) return;
    
    // Mettre à jour les propriétés selon le nouveau typeSheet
    if (newTypeSheet === 'simulated') {
      this.evaluation.isSimulated = true;
      this.evaluation.isSubmitted = false;
    } else if (newTypeSheet === 'submitted') {
      this.evaluation.isSimulated = false;
      this.evaluation.isSubmitted = true;
    } else {
      // Pour le typeSheet 'normal', garder les propriétés existantes si disponibles
      // sinon les définir à false
      if (this.evaluation.isSimulated === undefined) {
        this.evaluation.isSimulated = false;
      }
      if (this.evaluation.isSubmitted === undefined) {
        this.evaluation.isSubmitted = false;
      }
    }
    
    // Sauvegarder les propriétés mises à jour dans le storage
    this.saveTypeSheetProperties();

  }

  // Méthode pour vérifier s'il y a des modifications non sauvegardées
  private hasUnsavedChanges(): boolean {
    if (!this.evaluation?.categories) return false;
    
    for (const category of this.evaluation.categories) {
      if (category.sections) {
        for (const section of category.sections) {
          // Ignorer seulement les sections spéciales qui ne sont pas des données à sauvegarder
          if (section.title?.toLowerCase().includes('synthese globale') ||
              section.title?.toLowerCase().includes('formations')) {
            continue;
          }
          
          // Vérifier si la section a des indicateurs évalués
          const hasEvaluatedIndicators = section.indicators?.some((indicator: any) => 
            indicator.selectedScore !== null && indicator.selectedScore !== undefined
          );
          
          if (hasEvaluatedIndicators) {
            return true;
          }
        }
      }
    }
    
    return false;
  }

  // Méthode pour sauvegarder les sections séquentiellement avant changement d'onglet
  private saveSectionsSequentiallyBeforeSwitch(sections: Array<{categoryIndex: number, sectionIndex: number, section: any}>, index: number, newTypeSheet: string): void {
    if (index >= sections.length) {
      // Toutes les sections sont sauvegardées, sauvegarder aussi compétences et carrière
      this.saveCompetencesAndCareerBeforeSwitch(newTypeSheet);
      return;
    }

    const {categoryIndex, sectionIndex, section} = sections[index];

    // Préparer le payload pour cette section
    const evaluatedSheets = (section.indicators || [])
      .filter((indicator: any) => indicator.selectedScore)
      .map((indicator: any) => {
        const selectedLevel = (indicator.indicatorLevels || []).find((level: any) => level.score == indicator.selectedScore);
        return selectedLevel
          ? {
              indicatorId: indicator.indicatorId,
              indicatorLevelId: selectedLevel.id
            }
          : null;
      })
      .filter(Boolean);

    // Récupérer les commentaires pour cette section
    const sectionKey = `${this.evaluation.categories[categoryIndex].title}_${section.title}`;
    const commentRecommandation = this.sectionCommentsAndRecommendations[sectionKey] || '';

    const payload = {
      eiaNumber: this.getEiaNumber(),
      sheetId: section.sheetId,
      evaluatedSheets,
      evaluationType: this.getEvaluationType(), // Utiliser la méthode pour déterminer le bon type
      commentRecommandation: commentRecommandation,
      typeSheet: this.currentTypeSheet // Utiliser le typeSheet actuel
    };

    this.saveEvaluationSheetUseCase.execute(payload).subscribe({
      next: () => {
        
        // Passer à la section suivante
        this.saveSectionsSequentiallyBeforeSwitch(sections, index + 1, newTypeSheet);
      },
      error: (error) => {
        console.error(`MyEiaComponent: Erreur lors de la sauvegarde de la section ${section.title}:`, error);
        this.notificationService.error(`Erreur lors de la sauvegarde de la section ${section.title}`);
        // Continuer malgré l'erreur
        this.saveSectionsSequentiallyBeforeSwitch(sections, index + 1, newTypeSheet);
      }
    });
  }

  // Méthode pour sauvegarder les compétences et la carrière avant changement d'onglet
  private saveCompetencesAndCareerBeforeSwitch(newTypeSheet: string): void {

    // Vérifier si les compétences ont des données à sauvegarder
    const hasCompetencesData = this.competencesData && this.competencesData.length > 0 && 
      this.competencesData.some(comp => comp.realLevelCode);
    
    // Vérifier si la carrière a des données à sauvegarder
    const hasCareerData = this.careerData && this.careerData.answers && 
      this.careerData.answers.some((answer: any) => answer.response || answer.answer);
    
    if (!hasCompetencesData && !hasCareerData) {
      // Aucune donnée à sauvegarder, changer directement d'onglet
      // Le message de succès sera affiché par l'API response
      this.performTypeSheetSwitch(newTypeSheet);
      return;
    }
    
    // Sauvegarder les compétences si nécessaire
    if (hasCompetencesData) {
      this.saveCompetencesBeforeSwitch(newTypeSheet, hasCareerData);
    } else if (hasCareerData) {
      this.saveCareerBeforeSwitch(newTypeSheet);
    }
  }

  // Méthode pour sauvegarder les compétences avant changement d'onglet
  private saveCompetencesBeforeSwitch(newTypeSheet: string, hasCareerData: boolean = false): void {

    const payload: CompetenceEvaluationPayload = {
      eiaNumber: this.getEiaNumber(),
      evaluationType: this.getEvaluationType(), // Utiliser la méthode pour déterminer le bon type
      evaluationCompetence: this.competencesData
        .filter(comp => comp.realLevelCode)
        .map(comp => ({
          requiredLevelId: comp.requiredLevel.requiredLevelId,
          referenceSkillRequiredLevelCode: comp.requiredLevel.requiredLevelCode,
          referenceSkillLevelRealCode: comp.realLevelCode || ''
        }))
    };

    this.competenceEvaluationUseCase.saveEvaluationSkills(payload).subscribe({
      next: () => {
        
        // Sauvegarder la carrière ensuite si nécessaire
        if (hasCareerData) {
          this.saveCareerBeforeSwitch(newTypeSheet);
        } else {
          // Le message de succès sera affiché par l'API response
          this.performTypeSheetSwitch(newTypeSheet);
        }
      },
      error: (error) => {
        console.error('MyEiaComponent: Erreur lors de la sauvegarde des compétences avant changement d\'onglet:', error);
        this.notificationService.error('Erreur lors de la sauvegarde des compétences');
        // Continuer malgré l'erreur
        if (hasCareerData) {
          this.saveCareerBeforeSwitch(newTypeSheet);
        } else {
          this.performTypeSheetSwitch(newTypeSheet);
        }
      }
    });
  }

  // Méthode pour sauvegarder la carrière avant changement d'onglet
  private saveCareerBeforeSwitch(newTypeSheet: string): void {

    const payload: CareerEvaluationPayload = {
      eiaNumber: this.getEiaNumber(),
      evaluationType: this.getEvaluationType(), // Utiliser la méthode pour déterminer le bon type
      responses: this.careerData.answers.map((answer: any) => ({
        questionId: answer.questionId || answer.id || '',
        response: answer.response || answer.answer || ''
      }))
    };

    this.careerEvaluationUseCase.saveCareerEvaluation(payload).subscribe({
      next: () => {
        
        // Le message de succès sera affiché par l'API response
        this.performTypeSheetSwitch(newTypeSheet);
      },
      error: (error) => {
        console.error('MyEiaComponent: Erreur lors de la sauvegarde de la carrière avant changement d\'onglet:', error);
        this.notificationService.error('Erreur lors de la sauvegarde de la carrière');
        // Continuer malgré l'erreur
        this.performTypeSheetSwitch(newTypeSheet);
      }
    });
  }

  // Méthode pour charger les compétences de manière asynchrone
  private loadCompetencesDataAsync(eiaNumber: string, typeSheet: string): Observable<EvaluationSkill[]> {
    return new Observable(observer => {
      this.competenceEvaluationUseCase.getEvaluationSkills(eiaNumber, typeSheet).subscribe({
        next: (response: any) => {
          
          observer.next(response || []);
          observer.complete();
        },
        error: (error: any) => {
          console.error('Erreur lors du chargement des compétences pour typeSheet:', typeSheet, error);
          observer.next([]);
          observer.complete();
        }
      });
    });
  }

  // Méthode pour charger la carrière de manière asynchrone
  private loadCareerDataAsync(eiaNumber: string, typeSheet: string): Observable<any> {
    return new Observable(observer => {
      this.careerEvaluationUseCase.getCareerEvaluation(eiaNumber, typeSheet).subscribe({
        next: (response: any) => {
          
          observer.next(response || null);
          observer.complete();
        },
        error: (error: any) => {
          console.error('Erreur lors du chargement de la carrière pour typeSheet:', typeSheet, error);
          observer.next(null);
          observer.complete();
        }
      });
    });
  }

  // Méthodes pour le modal de récupération des données
  openRecoverDataModal(dataType: 'evaluation' | 'competences' | 'career' | 'autres-formations' = 'evaluation'): void {
    this.recoverDataType = dataType;
    this.showRecoverDataModal = true;
  }

  closeRecoverDataModal(): void {
    this.showRecoverDataModal = false;
  }

  openRecoverEvaluationModal(): void {
    // Lire les paramètres directement depuis l'URL
    const urlParams = new URLSearchParams(window.location.search);
    const isSimulatedFromUrl = urlParams.get('isSimulated');
    const isSubmittedFromUrl = urlParams.get('isSubmitted');
    
    // Appliquer les paramètres de l'URL si disponibles
    if (isSimulatedFromUrl !== null) {
      this.evaluation.isSimulated = isSimulatedFromUrl === 'true';
    }
    
    if (isSubmittedFromUrl !== null) {
      this.evaluation.isSubmitted = isSubmittedFromUrl === 'true';
    }
    
    // Forcer la détection des changements pour s'assurer que l'UI est mise à jour
    this.cdr.detectChanges();
    
    this.showRecoverEvaluationModal = true;
  }

  // Méthode pour forcer la correction des données de simulation
  private forceCorrectSimulationData(): void {
    if (!this.evaluation) return;
    
    // Vérifier si on est dans un contexte de simulation
    const currentUrl = window.location.href;
    const isSimulationUrl = currentUrl.includes('simulation') || currentUrl.includes('simulated');
    const isSimulationTypeSheet = this.typeSheet === 'simulated' || this.currentTypeSheet === 'simulated';
    
    // Vérifier aussi dans les paramètres de l'URL
    const urlParams = new URLSearchParams(window.location.search);
    const typeSheetFromUrl = urlParams.get('typeSheet');
    const isSimulationFromUrl = typeSheetFromUrl === 'simulated';
    
    // FORCER la correction si isSubmitted est true mais isSimulated est false
    // Cela indique probablement une simulation qui n'a pas été correctement détectée
    if (this.evaluation.isSubmitted === true && this.evaluation.isSimulated === false) {
      this.evaluation.isSimulated = true;
      // NE PAS changer isSubmitted - garder la valeur de l'API
      
      // Sauvegarder immédiatement
      this.saveTypeSheetProperties();
    }
    // FORCER la correction si isSubmitted est false mais devrait être true selon l'API
    else if (this.evaluation.isSubmitted === false && this.evaluation.isSimulated === false) {
      // Forcer isSubmitted à true car c'est ce que l'API retourne
      this.evaluation.isSubmitted = true;
      
      // Sauvegarder immédiatement
      this.saveTypeSheetProperties();
    }
    // FORCER la correction si isSimulated est false mais devrait être true selon l'API
    else if (this.evaluation.isSubmitted === true && this.evaluation.isSimulated === false) {
      // Forcer isSimulated à true car c'est ce que l'API retourne
      this.evaluation.isSimulated = true;
      
      // Sauvegarder immédiatement
      this.saveTypeSheetProperties();
    }
    // Sinon, utiliser la logique normale de détection
    else if ((isSimulationUrl || isSimulationTypeSheet || isSimulationFromUrl) && this.evaluation.isSimulated === false) {
      this.evaluation.isSimulated = true;
      // NE PAS changer isSubmitted - garder la valeur existante
      
      // Sauvegarder immédiatement
      this.saveTypeSheetProperties();
    }
  }

  closeRecoverEvaluationModal(): void {
    this.showRecoverEvaluationModal = false;
  }

  // Méthode pour récupérer l'ensemble des données d'évaluation (SAVOIR, SAVOIR FAIRE, SAVOIR ETRE)
  recoverEvaluationData(typeSheet: 'submitted' | 'simulated'): void {
    
    this.isLoadingRecoverData = true;
    
    const eiaNumber = this.getEiaNumber();
    
    if (!eiaNumber) {
      this.notificationService.error('Impossible de récupérer les données: eiaNumber manquant');
      this.isLoadingRecoverData = false;
      return;
    }
    
    // Utiliser l'API getEvaluationSheetByType pour récupérer toutes les données d'évaluation
    this.apiVariations.getEvaluationSheetByType(eiaNumber, typeSheet).subscribe({
      next: (response: any) => {
        // Vérifier si la réponse est valide (succès même si data est null)
        if (response && response.error === false && response.statusCode === 200) {
          if (response.data) {
            // Mettre à jour l'ensemble de l'évaluation avec les données récupérées
            const recoveredData = this.mapEvaluationApiResponse(response.data);
            
            // Mettre à jour toutes les catégories SAVOIR, SAVOIR FAIRE, SAVOIR ETRE
            if (recoveredData?.categories) {
              recoveredData.categories.forEach((recoveredCategory: any) => {
                const categoryIndex = this.evaluation?.categories?.findIndex((cat: any) => 
                  cat.title === recoveredCategory.title
                );
                
                if (categoryIndex !== undefined && categoryIndex >= 0) {
                  // Mettre à jour la catégorie correspondante
                  this.evaluation.categories[categoryIndex] = recoveredCategory;
                }
              });
              
              const sourceName = typeSheet === 'submitted' ? 'auto-évaluation' : 'simulation';
              this.notificationService.success(`Données d'évaluation récupérées depuis la ${sourceName} avec succès`);
              
              // Rafraîchir la vue après mise à jour des données
              this.cdr.detectChanges();
            } else {
              this.notificationService.warning('Aucune donnée d\'évaluation trouvée dans la réponse');
            }
          } else {
            // data est null mais l'API a réussi - pas de données à récupérer
            this.notificationService.success('Action effectuée avec succès');
            
            // Rafraîchir les données d'évaluation après la récupération
            this.refreshEvaluationData();
          }
        } else {
          // Erreur de l'API
          this.notificationService.error('Erreur: réponse invalide de l\'API');
        }
        
        this.isLoadingRecoverData = false;
        
        // Fermer les modals après traitement
        this.closeRecoverDataModal();
        this.closeRecoverEvaluationModal();
      },
      error: (error: any) => {
        console.error('Erreur lors de la récupération des données d\'évaluation depuis', typeSheet, ':', error);
        this.notificationService.error(`Erreur lors de la récupération des données d'évaluation depuis ${typeSheet}`);
        this.isLoadingRecoverData = false;
        
        // Fermer les modals même en cas d'erreur
        this.closeRecoverDataModal();
        this.closeRecoverEvaluationModal();
      }
    });
  }

  // Méthode pour récupérer les données de compétences
  recoverCompetencesData(typeSheet: 'submitted' | 'simulated'): void {
    
    this.isLoadingRecoverData = true;
    
    const eiaNumber = this.getEiaNumber();
    
    if (!eiaNumber) {
      this.notificationService.error('Impossible de récupérer les données: eiaNumber manquant');
      this.isLoadingRecoverData = false;
      return;
    }
    
    // Charger les compétences depuis le typeSheet sélectionné
    this.competenceEvaluationUseCase.getEvaluationSkills(eiaNumber, typeSheet).subscribe({
      next: (response: any) => {
        if (response && Array.isArray(response) && response.length > 0) {
          this.competencesData = response;
          const sourceName = typeSheet === 'submitted' ? 'auto-évaluation' : 'simulation';
          this.notificationService.success(`Compétences récupérées depuis la ${sourceName} avec succès`);
          
          // Rafraîchir la vue après mise à jour des données
          this.cdr.detectChanges();
        } else if (response && Array.isArray(response) && response.length === 0) {
          // Pas de compétences à récupérer
          this.notificationService.success('Action effectuée avec succès');
          
          // Rafraîchir les données de compétences après la récupération
          this.loadCompetencesData();
        } else {
          this.notificationService.success('Action effectuée avec succès');
          
          // Rafraîchir les données de compétences après la récupération
          this.loadCompetencesData();
        }
        
        this.isLoadingRecoverData = false;
        
        // Fermer le modal après traitement
        this.closeRecoverDataModal();
      },
      error: (error: any) => {
        console.error('Erreur lors de la récupération des compétences depuis', typeSheet, ':', error);
        this.notificationService.error(`Erreur lors de la récupération des compétences depuis ${typeSheet}`);
        this.isLoadingRecoverData = false;
        
        // Fermer le modal même en cas d'erreur
        this.closeRecoverDataModal();
      }
    });
  }

  // Méthode pour récupérer les données de carrière
  recoverCareerData(typeSheet: 'submitted' | 'simulated'): void {
    
    this.isLoadingRecoverData = true;
    
    const eiaNumber = this.getEiaNumber();
    
    if (!eiaNumber) {
      this.notificationService.error('Impossible de récupérer les données: eiaNumber manquant');
      this.isLoadingRecoverData = false;
      return;
    }
    
    // Charger la carrière depuis le typeSheet sélectionné
    this.careerEvaluationUseCase.getCareerEvaluation(eiaNumber, typeSheet).subscribe({
      next: (response: any) => {
        if (response && (response.data || response.careerData || Object.keys(response).length > 0)) {
          this.careerData = response;
          const sourceName = typeSheet === 'submitted' ? 'auto-évaluation' : 'simulation';
          this.notificationService.success(`Données de carrière récupérées depuis la ${sourceName} avec succès`);
          
          // Rafraîchir la vue après mise à jour des données
          this.cdr.detectChanges();
        } else {
          // Pas de données de carrière à récupérer
          this.notificationService.success('Action effectuée avec succès');
          
          // Rafraîchir les données de carrière après la récupération
          this.loadCareerData();
        }
        
        this.isLoadingRecoverData = false;
        
        // Fermer le modal après traitement
        this.closeRecoverDataModal();
      },
      error: (error: any) => {
        console.error('Erreur lors de la récupération de la carrière depuis', typeSheet, ':', error);
        this.notificationService.error(`Erreur lors de la récupération de la carrière depuis ${typeSheet}`);
        this.isLoadingRecoverData = false;
        
        // Fermer le modal même en cas d'erreur
        this.closeRecoverDataModal();
      }
    });
  }

  recoverAutresFormationsData(typeSheet: 'submitted' | 'simulated'): void {
    
    this.isLoadingRecoverData = true;
    
    // Récupérer l'eiaNumber
    const eiaNumber = this.getEiaNumber();
    
    if (!eiaNumber) {
      this.notificationService.error('Impossible de récupérer les données d\'autres formations: eiaNumber manquant');
      this.isLoadingRecoverData = false;
      return;
    }
    
    // Charger les données d'autres formations depuis le typeSheet sélectionné
    this.apiVariations.getTrainingDemandsOther(eiaNumber, typeSheet).subscribe({
      next: (response: any) => {
        if (response && response.data && response.data.data && Array.isArray(response.data.data) && response.data.data.length > 0) {
          // Utiliser la structure correcte de l'API: response.data.data
          const apiData = response.data.data;
          this.autresFormationsData = apiData.map((item: any, index: number) => ({
            index: index + 1,
            dateDemande: this.formatDate(item.demandDate) || '',
            refDemande: item.code || '',
            code: item.code || '',
            intitule: item.trainingTitle || item.skillTitle || '',
            duree: item.desiredDuration ? `${item.desiredDuration} jours` : '',
            periode: item.demandDate ? this.formatDate(item.demandDate) : '',
            lieu: item.trainingType || '',
            status: item.status || '',
            priority: item.priority || '',
            budget: item.budget || '',
            demander: item.demander?.fullName || '',
            beneficiary: item.beneficiary?.fullName || ''
          }));
          
          // Afficher un message de succès
          const sourceName = typeSheet === 'submitted' ? 'auto-évaluation' : 'simulation';
          this.notificationService.success(`Données d'autres formations récupérées depuis la fiche d'${sourceName} avec succès`);
          
          // Rafraîchir la vue après mise à jour des données
          this.cdr.detectChanges();
        } else if (response && response.data && response.data.data && Array.isArray(response.data.data) && response.data.data.length === 0) {
          // Pas de formations à récupérer
          this.autresFormationsData = [];
          this.notificationService.success('Action effectuée avec succès');
          
          // Rafraîchir les données d'autres formations après la récupération
          this.loadAutresFormationsData();
        } else {
          this.autresFormationsData = [];
          this.notificationService.success('Action effectuée avec succès');
          
          // Rafraîchir les données d'autres formations après la récupération
          this.loadAutresFormationsData();
        }
        
        // Fermer le modal après traitement
        this.closeRecoverDataModal();
        
        this.isLoadingRecoverData = false;
      },
      error: (error: any) => {
        console.error('Erreur lors de la récupération des données d\'autres formations depuis', typeSheet, ':', error);
        this.notificationService.error(`Erreur lors de la récupération des données d'autres formations depuis ${typeSheet}`);
        this.isLoadingRecoverData = false;
        
        // Fermer le modal même en cas d'erreur
        this.closeRecoverDataModal();
      }
    });
  }

  recoverDataFrom(typeSheet: 'submitted' | 'simulated'): void {
    
    this.isLoadingRecoverData = true;
    
    // Récupérer l'eiaNumber
    const eiaNumber = this.getEiaNumber();
    
    if (!eiaNumber) {
      this.notificationService.error('Impossible de récupérer les données: eiaNumber manquant');
      this.isLoadingRecoverData = false;
      return;
    }
    
    // Selon le type de données à récupérer, appeler la méthode appropriée
    switch (this.recoverDataType) {
      case 'evaluation':
        this.recoverEvaluationData(typeSheet);
        break;
      case 'competences':
        this.recoverCompetencesData(typeSheet);
        break;
      case 'career':
        this.recoverCareerData(typeSheet);
        break;
      case 'autres-formations':
        this.recoverAutresFormationsData(typeSheet);
        break;
      default:
        this.recoverEvaluationData(typeSheet);
        break;
    }
  }

  // Méthode pour effectuer le changement d'onglet
  private performTypeSheetSwitch(newTypeSheet: string): void {
    
    this.currentTypeSheet = newTypeSheet;
    
    // Récupérer l'eiaNumber depuis différentes sources possibles
    let eiaNumber = this.evaluation?.eiaNumber || 
                   this.evaluation?.campaign?.eiaNumber || 
                   this.userEiaNumber ||
                   this.evaluation?.agent?.eiaNumber;
    
    // Si toujours pas d'eiaNumber, essayer de le récupérer depuis localStorage
    if (!eiaNumber) {
      const selectedEiaRow = localStorage.getItem('selectedEiaRow');
      if (selectedEiaRow) {
        try {
          const rowData = JSON.parse(selectedEiaRow);
          eiaNumber = rowData.eiaNumber || rowData.campaign?.eiaNumber || rowData.agent?.eiaNumber;
        } catch (error) {
          console.error('Erreur lors du parsing des données stockées:', error);
        }
      }
    }

    if (eiaNumber) {
      // Afficher un indicateur de chargement
      this.isLoadingCompetencesData = true;
      this.isLoadingCareerData = true;
      
      // Charger les données principales et les données secondaires en parallèle
      const mainData$ = this.apiVariations.getEvaluationSheet(eiaNumber, newTypeSheet);
      const competencesData$ = this.loadCompetencesDataAsync(eiaNumber, newTypeSheet);
      const careerData$ = this.loadCareerDataAsync(eiaNumber, newTypeSheet);
      
      // Combiner tous les observables en parallèle
      forkJoin({
        main: mainData$,
        competences: competencesData$,
        career: careerData$
      }).subscribe({
        next: (results) => {

          // Traiter les données principales
          if (results.main && results.main.data) {
            // Sauvegarder les propriétés isSimulated et isSubmitted avant de remplacer l'évaluation
            const isSimulated = this.evaluation?.isSimulated;
            const isSubmitted = this.evaluation?.isSubmitted;
            
            this.evaluation = this.mapEvaluationApiResponse(results.main.data);
            this.selectedCategoryIndex = 0;
            this.selectedSectionIndex = 0;
            
            // Restaurer les propriétés isSimulated et isSubmitted
            this.evaluation.isSimulated = isSimulated;
            this.evaluation.isSubmitted = isSubmitted;
            
            // Mettre à jour les propriétés isSimulated et isSubmitted selon le nouveau typeSheet
            this.updateTypeSheetProperties(newTypeSheet);
          }
          
          // Traiter les données de compétences
          if (results.competences) {
            this.competencesData = results.competences;
          }
          
          // Traiter les données de carrière
          if (results.career) {
            this.careerData = results.career;
          }
          
          // Désactiver tous les indicateurs de chargement
          this.isLoadingCompetencesData = false;
          this.isLoadingCareerData = false;
          
          this.toastManager.showToast({
            message: `Fiche ${newTypeSheet} chargée avec succès`,
            type: 'success',
            context: 'typeSheet-switch'
          });
        },
        error: (error: any) => {
          console.error('Erreur lors du chargement du typeSheet:', newTypeSheet, error);
          this.toastManager.showToast({
            message: `Erreur lors du chargement de la fiche ${newTypeSheet}`,
            type: 'error',
            context: 'typeSheet-switch'
          });
          
          // Désactiver tous les indicateurs de chargement en cas d'erreur
          this.isLoadingCompetencesData = false;
          this.isLoadingCareerData = false;
        }
      });
    } else {
      console.error('Aucun eiaNumber trouvé pour charger le typeSheet');
      this.toastManager.showToast({
        message: 'Impossible de charger la fiche: eiaNumber manquant',
        type: 'error',
        context: 'typeSheet-switch'
      });
    }
  }

  private mapEvaluationApiResponse(apiData: any): any {
    if (!apiData) return {};

    const categories = (apiData.workbooks || []).map((workbook: any) => {

      // Mapper les sections d'abord
      const sections = (workbook.sheets || []).map((sheet: any) => ({
        sheetId: sheet.sheetId,
        title: sheet.title,
        section_result: sheet.result?.note,
        section_max_score: sheet.result?.nbre ? sheet.result?.nbre * 150 : undefined,
        appreciation: sheet.appreciation,
        indicators: (sheet.indicators || []).map((indicator: any) => {
          // Debug pour comprendre pourquoi selectedScore est null
          const mappedIndicator = {
            ...indicator,
            selectedScore: indicator.selectedScore ? parseFloat(indicator.selectedScore) : null
          };
          return mappedIndicator;
        })
      }));
      
      // Calculer l'appréciation de la catégorie basée sur les scores des sections
      let categoryAppreciation = null;
      if (sections.length > 0) {
        const totalScore = sections.reduce((sum: number, section: any) => {
          return sum + (parseFloat(section.section_result) || 0);
        }, 0);
        const totalMaxScore = sections.reduce((sum: number, section: any) => {
          return sum + (section.section_max_score || 0);
        }, 0);
        
        if (totalMaxScore > 0) {
          const averageScore = totalScore / totalMaxScore;
          categoryAppreciation = this.calculateAppreciationFromScore(averageScore);
        }
      }
      
      const mappedCategory = {
        title: workbook.title,
        category_result: workbook.workbookResult?.note,
        category_max_score: workbook.workbookMaxScore,
        appreciation: categoryAppreciation,
        workbookResult: workbook.workbookResult, // Ajouter workbookResult
        sections: sections
      };

      return mappedCategory;
    });

    // Le statut sera défini directement depuis l'URL dans ngOnInit/ngOnChanges
    const finalStatus = 'completed'; // Valeur par défaut
    
    const mappedData = {
      agent: apiData.agent,
      campaign: apiData.campaign,
      globalScored: apiData.globalResult?.note,
      globalMaxScore: apiData.globalMaxScore,
      globalAppreciation: apiData.globalAppreciation,
      agent_evaluation_status: finalStatus,
      // Récupérer les propriétés isSimulated et isSubmitted depuis l'API
      isSimulated: apiData.isSimulated || false,
      isSubmitted: apiData.isSubmitted || false,
      workbooks: apiData.workbooks, // Ajouter workbooks
      categories
    };

    // S'assurer que les propriétés sont correctement définies
    if (mappedData.isSimulated === true || mappedData.isSubmitted === true) {
      // Forcer la correction si on a des données de l'API
      if (apiData.isSimulated === true) {
        mappedData.isSimulated = true;
      }
      if (apiData.isSubmitted === true) {
        mappedData.isSubmitted = true;
      }
    }

    return mappedData;
  }

  selectCategory(index: number) {
    // L'index passé correspond à l'index dans la liste filtrée
    // Nous devons trouver l'index correspondant dans la liste originale
    const filteredCategories = this.getFilteredCategories();
    const selectedCategory = filteredCategories[index];
    
    if (selectedCategory) {
      // Trouver l'index de cette catégorie dans la liste originale
      const originalIndex = this.evaluation?.categories?.findIndex((cat: any) => cat.title === selectedCategory.title) || 0;
      this.selectedCategoryIndex = originalIndex;
      this.selectedSectionIndex = 0;

      // Réinitialiser l'index de section si la nouvelle catégorie n'a pas de sections
      const category = this.evaluation?.categories?.[originalIndex];
      if (!category?.sections || category.sections.length === 0) {
        this.selectedSectionIndex = 0;
      }

      // Charger automatiquement les données de carrière si on sélectionne la catégorie CARRIERE
      if (category?.title === 'CARRIERE') {
        this.loadCareerData();
      }
      // Charger automatiquement les données de compétences si on sélectionne la catégorie COMPETENCES REQUISES
      if (category?.title === 'COMPETENCES REQUISES') {
        this.loadCompetencesData();
      }
      // Charger automatiquement les données de formations si on sélectionne la catégorie FORMATIONS
      if (category?.title?.toLowerCase().includes('formations')) {
        this.loadFormationsData();
      }
    }
  }

  selectSection(index: number) {
    this.selectedSectionIndex = index;
  }

  getSelectedLabel(score: number | null): string {
    if (score === null) return '';
    const found = this.evaluationGrid.find(option => option.score === score);
    return found ? `${found.label} (${found.score})` : '';
  }

  getScoreAppreciation(score: number | string): string {
    const numScore = typeof score === 'string' ? parseFloat(score) : score;
    const found = this.evaluationGrid.find(option => option.score === numScore);
    return found ? found.label : '';
  }

  selectIndicatorScore(indicator: any, score: number | null): void {
    // Désactiver la sélection en mode visualisation
    if (this.isViewOnly) {
      return;
    }
    indicator.selectedScore = score;
    // Ne pas calculer automatiquement les résultats - dissociation
    // Les résultats ne seront calculés qu'à l'enregistrement
  }

  getStatusClass(status: string): string {
    switch ((status || '').toLowerCase()) {
      case 'ouvert':
        return 'status-card status-open';
      case 'planifié':
        return 'status-card status-planned';
      case 'clôturé':
        return 'status-card status-closed';
      case 'en attente':
        return 'status-card status-pending';
      default:
        return 'status-card';
    }
  }
  
  calculateResults(): void {
    let globalScored = 0;
    let globalMaxScore = 0;
  
    this.evaluation.categories.forEach((category: any) => {
      let categoryScored = 0;
      let categoryMaxScore = 0;
  
      category.sections.forEach((section: any) => {
        section.indicators.forEach((indicator: any) => {
          if (indicator.selectedScore !== null && indicator.selectedScore !== undefined) {
            categoryScored += parseFloat(indicator.selectedScore);
            categoryMaxScore += 150;
          }
        });
      });
  
      category.category_result = categoryScored;
      category.category_max_score = categoryMaxScore;
  
      globalScored += categoryScored;
      globalMaxScore += categoryMaxScore;
    });
  
    this.evaluation.globalScored = globalScored;
    this.evaluation.globalMaxScore = globalMaxScore;
  }

  getGlobalScoreDisplay(): string {
    const scored = this.evaluation.globalScored || 0;
    const max = this.evaluation.globalMaxScore || 0;
  
    return `${scored} / ${max || 150}`;
  }

  getCategoryScoreDisplay(category: any): string {
    if (!category.sections || !Array.isArray(category.sections)) {
      return '—';
    }
  
    const totalSelected = category.sections
      .flatMap((section: any) => section.indicators)
      .filter((indicator: any) => indicator.selectedScore !== null);
  
    const scored = totalSelected.reduce((sum: number, indicator: any) => sum + (indicator.selectedScore || 0), 0);
    const maxScore = totalSelected.length * 150;
  
    return `${scored} / ${maxScore || 150}`;
  }

  // Méthode pour obtenir le score de la catégorie basé sur les données API
  getCategoryScoreFromApi(category: any): string {
    if (category?.category_result && category?.category_max_score) {
      return `${category.category_result} / ${category.category_max_score}`;
    }
    return this.getCategoryScoreDisplay(category);
  }

  // Méthode pour obtenir le score avec le nombre de rubriques évaluées
  getCategoryScoreWithRubriques(category: any): string {
    const evaluatedCount = this.getEvaluatedIndicatorsCount(category);
    
    // Priorité aux données API (workbookResult)
    if (category?.workbookResult?.note !== undefined && category?.workbookResult?.nbre !== undefined) {
      return `${category.workbookResult.note} / ${category.workbookResult.nbre}`;
    }
    
    // Fallback aux données category_result/category_max_score
    if (category?.category_result && category?.category_max_score) {
      return `${category.category_result} / ${evaluatedCount}`;
    }
    
    // Sinon calculer localement
    const scored = this.getCategoryScored(category);
    return `${scored} / ${evaluatedCount}`;
  }

  // Méthode pour calculer le score total de la catégorie
  getCategoryScored(category: any): number {
    if (!category?.sections || !Array.isArray(category.sections)) {
      return 0;
    }
    
    return category.sections.reduce((total: number, section: any) => {
      return total + (section.indicators || []).reduce((sectionTotal: number, indicator: any) => {
        // S'assurer que selectedScore est un nombre
        const score = indicator.selectedScore;
        if (score === null || score === undefined) {
          return sectionTotal;
        }
        return sectionTotal + parseFloat(score.toString());
      }, 0);
    }, 0);
  }

  // Méthode pour calculer le score maximum de la catégorie
  getCategoryMaxScore(category: any): number {
    if (!category?.sections || !Array.isArray(category.sections)) {
      return 0;
    }
    
    return category.sections.reduce((total: number, section: any) => {
      return total + (section.indicators || []).reduce((sectionTotal: number, indicator: any) => {
        return sectionTotal + 150; // Score maximum par indicateur
      }, 0);
    }, 0);
  }

  // Méthode pour calculer le score global total
  getGlobalScored(): number {
    if (!this.evaluation?.categories || !Array.isArray(this.evaluation.categories)) {
      return 0;
    }
    
    return this.evaluation.categories.reduce((total: number, category: any) => {
      return total + this.getCategoryScored(category);
    }, 0);
  }

  // Méthode pour calculer le score global maximum
  getGlobalMaxScore(): number {
    if (!this.evaluation?.categories || !Array.isArray(this.evaluation.categories)) {
      return 0;
    }
    
    return this.evaluation.categories.reduce((total: number, category: any) => {
      return total + this.getCategoryMaxScore(category);
    }, 0);
  }

  // Méthode pour calculer le nombre total de rubriques évaluées
  getTotalEvaluatedIndicatorsCount(): number {
    if (!this.evaluation?.categories || !Array.isArray(this.evaluation.categories)) {
      return 0;
    }
    
    return this.evaluation.categories.reduce((total: number, category: any) => {
      return total + this.getEvaluatedIndicatorsCount(category);
    }, 0);
  }

  // Méthode pour calculer le score de la section actuelle
  getCurrentSectionScored(): number {
    const category = this.evaluation?.categories?.[this.selectedCategoryIndex];
    const section = category?.sections?.[this.selectedSectionIndex];
    
    if (!section?.indicators || !Array.isArray(section.indicators)) {
      return 0;
    }
    
    return section.indicators.reduce((total: number, indicator: any) => {
      const score = indicator.selectedScore;
      if (score === null || score === undefined) {
        return total;
      }
      return total + parseFloat(score.toString());
    }, 0);
  }

  // Méthode pour calculer le score maximum de la section actuelle
  getCurrentSectionMaxScore(): number {
    const category = this.evaluation?.categories?.[this.selectedCategoryIndex];
    const section = category?.sections?.[this.selectedSectionIndex];
    
    if (!section?.indicators || !Array.isArray(section.indicators)) {
      return 0;
    }
    
    return section.indicators.length * 150; // 150 points par indicateur
  }

  // Méthode pour obtenir le nombre d'indicateurs évalués dans la section actuelle
  getCurrentSectionEvaluatedCount(): number {
    const category = this.evaluation?.categories?.[this.selectedCategoryIndex];
    const section = category?.sections?.[this.selectedSectionIndex];
    
    if (!section?.indicators || !Array.isArray(section.indicators)) {
      return 0;
    }
    
    return section.indicators.filter((indicator: any) => 
      indicator.selectedScore !== null && indicator.selectedScore !== undefined
    ).length;
  }

  // Méthode pour obtenir le score de la section actuelle avec le nombre de rubriques évaluées
  getCurrentSectionScoreWithRubriques(): string {
    const evaluatedCount = this.getCurrentSectionEvaluatedCount();
    
    // Si on a les données API pour cette section, les utiliser
    const category = this.evaluation?.categories?.[this.selectedCategoryIndex];
    const section = category?.sections?.[this.selectedSectionIndex];
    
    if (section?.result?.note) {
      return `${section.result.note} / ${evaluatedCount}`;
    }
    
    // Sinon calculer localement
    const scored = this.getCurrentSectionScored();
    return `${scored} / ${evaluatedCount}`;
  }

  // Méthode pour traduire les appréciations en français
  private translateAppreciation(appreciation: string): string {
    if (!appreciation) return 'Pas évalué';
    
    switch (appreciation.toLowerCase()) {
      case 'not-evaluated':
        return 'Pas évalué';
      case 'exceptionnelle':
        return 'Exceptionnelle';
      case 'significative':
        return 'Significative';
      case 'normale':
      case 'normale / conforme':
        return 'Normale';
      case 'insuffisante':
        return 'Insuffisante';
      default:
        return appreciation; // Retourner la valeur originale si pas de traduction
    }
  }

  // Méthode pour calculer l'appréciation à partir d'un score moyen
  private calculateAppreciationFromScore(averageScoreRatio: number): string {
    // Scale le ratio (0-1) vers un score sur 150
    const scaledScore = averageScoreRatio * 150;
    
    if (scaledScore >= 125.00 && scaledScore <= 151.00) {
      return 'Exceptionnelle';
    } else if (scaledScore >= 110.00 && scaledScore < 125.00) {
      return 'Significative';
    } else if (scaledScore >= 95.00 && scaledScore < 110.00) {
      return 'Normale';
    } else if (scaledScore >= 0.00 && scaledScore < 95.00) {
      return 'Insuffisante';
    } else {
      return 'Pas évalué';
    }
  }

  // Méthode pour obtenir l'appréciation de la section actuelle
  getCurrentSectionAppreciation(): string {
    const category = this.evaluation?.categories?.[this.selectedCategoryIndex];
    const section = category?.sections?.[this.selectedSectionIndex];
    
    // Si on a une appréciation de l'API, l'utiliser (après enregistrement)
    if (section?.appreciation) {
      return this.translateAppreciation(section.appreciation);
    }
    
    // Sinon afficher "Pas évalué" (avant enregistrement)
    return 'Pas évalué';
  }

  // Méthode pour obtenir le titre raccourci de la section actuelle
  getCurrentSectionShortTitle(): string {
    const category = this.evaluation?.categories?.[this.selectedCategoryIndex];
    const section = category?.sections?.[this.selectedSectionIndex];
    
    if (!section?.title) {
      return 'N/A';
    }
    
    // Raccourcir les titres longs
    switch (section.title.toUpperCase()) {
      case 'QUALITE, SECURITE, SIES ET ENVIRONNEMENT':
        return 'QSSE';
      case 'MAITRISE DU POSTE':
        return 'MAITRISE DU POSTE';
      case 'COMPETITIVITE':
        return 'COMPETITIVITE';
      default:
        return section.title;
    }
  }

  // Méthode pour obtenir l'appréciation de la catégorie basée sur les données API
  getCategoryAppreciationFromApi(category: any): string {
    // Si on a une appréciation de l'API, l'utiliser (après enregistrement)
    if (category?.appreciation) {
      return this.translateAppreciation(category.appreciation);
    }
    // Sinon afficher "Pas évalué" (avant enregistrement)
    return 'Pas évalué';
  }

  // Méthode pour obtenir le score de la catégorie actuelle basé sur les données API
  getCurrentCategoryScoreFromApi(): string {
    const category = this.evaluation?.categories?.[this.selectedCategoryIndex];
    if (category?.category_result && category?.category_max_score) {
      return `${category.category_result} / ${category.category_max_score}`;
    }
    return `${category?.category_result || 0} / ${category?.category_max_score || 0}`;
  }

  // Méthode pour obtenir le score de la catégorie actuelle avec le nombre de rubriques évaluées
  getCurrentCategoryScoreWithRubriques(): string {
    const category = this.evaluation?.categories?.[this.selectedCategoryIndex];
    const evaluatedCount = this.getEvaluatedIndicatorsCount(category);
    
    // Priorité aux données API (workbookResult)
    if (category?.workbookResult?.note !== undefined && category?.workbookResult?.nbre !== undefined) {
      return `${category.workbookResult.note} / ${category.workbookResult.nbre}`;
    }
    
    // Fallback aux données category_result
    if (category?.category_result) {
      return `${category.category_result} / ${evaluatedCount}`;
    }
    
    // Sinon calculer localement
    const categoryScored = this.getCategoryScored(category);
    return `${categoryScored} / ${evaluatedCount}`;
  }

  // Méthode pour obtenir l'appréciation de la catégorie actuelle basée sur les données API
  getCurrentCategoryAppreciationFromApi(): string {
    const category = this.evaluation?.categories?.[this.selectedCategoryIndex];
    const categoryTitle = category?.title?.toLowerCase();
    
    if (!categoryTitle) {
      return 'Pas évalué';
    }
    
    // D'abord, essayer d'utiliser l'appréciation stockée dans la catégorie
    if (category?.appreciation) {
      console.info('getCurrentCategoryAppreciationFromApi - category.appreciation trouvé:', category.appreciation);
      const translated = this.translateAppreciation(category.appreciation);
      console.info('getCurrentCategoryAppreciationFromApi - translated:', translated);
      return translated;
    }
    
    // Si pas d'appréciation dans la catégorie, essayer de calculer à partir des sections
    if (category?.sections && category.sections.length > 0) {
      // Vérifier si toutes les sections ont la même appréciation
      const sectionAppreciations = category.sections
        .filter((section: any) => section.appreciation)
        .map((section: any) => section.appreciation);
      
      if (sectionAppreciations.length > 0) {
        // Si toutes les sections ont la même appréciation, l'utiliser
        const uniqueAppreciations = [...new Set(sectionAppreciations)];
        if (uniqueAppreciations.length === 1) {
          console.info('getCurrentCategoryAppreciationFromApi - appréciation uniforme des sections:', uniqueAppreciations[0]);
          return this.translateAppreciation(uniqueAppreciations[0] as string);
        }
        
        // Sinon, calculer une appréciation moyenne basée sur les scores des sections
        let totalSectionScore = 0;
        let totalSectionMaxScore = 0;
        
        category.sections.forEach((section: any) => {
          if (section.section_result && section.section_max_score) {
            totalSectionScore += parseFloat(section.section_result);
            totalSectionMaxScore += section.section_max_score;
          }
        });
        
        if (totalSectionMaxScore > 0) {
          const averageRatio = totalSectionScore / totalSectionMaxScore;
          const calculatedAppreciation = this.calculateAppreciationFromScore(averageRatio);
          console.info('getCurrentCategoryAppreciationFromApi - appréciation calculée à partir des sections:', calculatedAppreciation);
          return calculatedAppreciation;
        }
      }
    }
    
    // Si pas d'appréciation dans la catégorie, chercher dans workbooks (si disponible)
    console.info('getCurrentCategoryAppreciationFromApi - categoryTitle:', categoryTitle);
    console.info('getCurrentCategoryAppreciationFromApi - this.evaluation:', this.evaluation);
    console.info('getCurrentCategoryAppreciationFromApi - this.evaluation.workbooks:', this.evaluation?.workbooks);
    console.info('getCurrentCategoryAppreciationFromApi - this.evaluation.categories:', this.evaluation?.categories);
    console.info('getCurrentCategoryAppreciationFromApi - this.evaluation.categories[0]:', JSON.stringify(this.evaluation?.categories?.[0], null, 2));
    console.info('getCurrentCategoryAppreciationFromApi - workbooks disponibles:', this.evaluation?.workbooks?.map((wb: any) => wb.title));
    const matchingWorkbook = this.evaluation?.workbooks?.find((wb: any) => wb.title?.toLowerCase() === categoryTitle);
    console.info('getCurrentCategoryAppreciationFromApi - matchingWorkbook:', matchingWorkbook);
    
    if (matchingWorkbook?.workbookResult?.appreciation) {
      console.info('getCurrentCategoryAppreciationFromApi - workbookResult.appreciation trouvé:', matchingWorkbook.workbookResult.appreciation);
      const translated = this.translateAppreciation(matchingWorkbook.workbookResult.appreciation);
      console.info('getCurrentCategoryAppreciationFromApi - translated:', translated);
      return translated;
    }
    
    // Si pas d'appréciation dans workbookResult, calculer en temps réel
    if (category?.sections && category.sections.length > 0) {
      let totalScore = 0;
      let totalMaxScore = 0;
      
      category.sections.forEach((section: any) => {
        if (section.indicators && section.indicators.length > 0) {
          section.indicators.forEach((indicator: any) => {
            if (indicator.selectedScore !== null && indicator.selectedScore !== undefined) {
              totalScore += indicator.selectedScore;
              // Calculer le score max pour cet indicateur
              if (indicator.indicatorLevels && indicator.indicatorLevels.length > 0) {
                const maxScore = Math.max(...indicator.indicatorLevels.map((level: any) => parseFloat(level.score)));
                totalMaxScore += maxScore;
              }
            }
          });
        }
      });
      
      console.info('getCurrentCategoryAppreciationFromApi - Calcul temps réel - totalScore:', totalScore, 'totalMaxScore:', totalMaxScore);
      
      if (totalMaxScore > 0) {
        const averageScore = totalScore / totalMaxScore;
        const calculatedAppreciation = this.calculateAppreciationFromScore(averageScore);
        return calculatedAppreciation;
      }
    }
    
    // Sinon afficher "Pas évalué"
    console.info('getCurrentCategoryAppreciationFromApi - Pas évalué (pas d\'appréciation)');
    return 'Pas évalué';
  }

  // Méthode pour obtenir le score global basé sur les données API (pour l'évaluation complète)
  getGlobalScoreFromApi(): string {
    if (this.evaluation?.globalScored && this.evaluation?.globalMaxScore) {
      return `${this.evaluation.globalScored} / ${this.evaluation.globalMaxScore}`;
    }
    return `${this.evaluation?.globalScored || 0} / ${this.evaluation?.globalMaxScore || 0}`;
  }

  // Méthode pour obtenir le score global avec le nombre total de rubriques évaluées
  getGlobalScoreWithRubriques(): string {
    const totalEvaluated = this.evaluation?.categories?.reduce((total: number, category: any) => {
      return total + this.getEvaluatedIndicatorsCount(category);
    }, 0) || 0;
    
    if (this.evaluation?.globalScored) {
      return `${this.evaluation.globalScored} / ${totalEvaluated}`;
    }
    
    // Sinon calculer localement
    const globalScored = this.getGlobalScored();
    return `${globalScored} / ${totalEvaluated}`;
  }

  // Méthode pour obtenir l'appréciation globale basée sur les données API
  getGlobalAppreciationFromApi(): string {
    // Si on a une appréciation globale de l'API, l'utiliser (après enregistrement)
    if (this.evaluation?.globalAppreciation) {
      return this.translateAppreciation(this.evaluation.globalAppreciation);
    }
    // Sinon afficher "Pas évalué" (avant enregistrement)
    return 'Pas évalué';
  }

  // Méthode pour calculer le nombre de rubriques évaluées
  getEvaluatedIndicatorsCount(category: any): number {
    if (!category?.sections || !Array.isArray(category.sections)) {
      return 0;
    }
    
    return category.sections.reduce((total: number, section: any) => {
      return total + (section.indicators || []).filter((indicator: any) => 
        indicator.selectedScore !== null && indicator.selectedScore !== undefined
      ).length;
    }, 0);
  }

  // Méthode pour calculer le nombre total de rubriques
  getTotalIndicatorsCount(category: any): number {
    if (!category?.sections || !Array.isArray(category.sections)) {
      return 0;
    }
    
    return category.sections.reduce((total: number, section: any) => {
      return total + (section.indicators || []).length;
    }, 0);
  }

  getAppreciation(result: number | null, max: number | null): string {
    if (result === null || max === null || max === 0) {
      return 'Pas évalué';
    }
    
    // Calculer la moyenne (score par rubrique évaluée)
    const moyenne = result / max;
    
    // Logique du backend selon les plages de scores
    if (moyenne >= 125.00 && moyenne <= 151.00) {
      return 'Exceptionnelle';
    } else if (moyenne >= 110.00 && moyenne <= 125.00) {
      return 'Significative';
    } else if (moyenne >= 95.00 && moyenne <= 110.00) {
      return 'Normale';
    } else if (moyenne >= 0.00 && moyenne <= 95.00) {
      return 'Insuffisante';
    } else {
      return 'Pas évalué';
    }
  }

  getAppreciationBadgeClass(result: number, max: number, appreciation?: string): string {
    // Si l'appréciation est "Pas évalué", utiliser une classe spéciale
    if (appreciation === 'Pas évalué') {
      return 'badge-non-evaluee';
    }
    
    // Si on a une appréciation spécifique, déterminer la classe selon l'appréciation
    if (appreciation) {
      switch (appreciation.toLowerCase()) {
        case 'exceptionnelle':
          return 'badge-exceptionnelle';
        case 'significative':
          return 'badge-significative';
        case 'normale':
        case 'normale / conforme':
          return 'badge-normale';
        case 'insuffisante':
          return 'badge-insuffisante';
        case 'not-evaluated':
          return 'badge-non-evaluee';
        default:
          break;
      }
    }
    
    // Sinon calculer selon la logique du backend
    if (result === null || max === null || max === 0) {
      return 'badge-insuffisante';
    }
    
    const moyenne = result / max;
    
    if (moyenne >= 125.00 && moyenne <= 151.00) {
      return 'badge-exceptionnelle';
    } else if (moyenne >= 110.00 && moyenne <= 125.00) {
      return 'badge-significative';
    } else if (moyenne >= 95.00 && moyenne <= 110.00) {
      return 'badge-normale';
    } else if (moyenne >= 0.00 && moyenne <= 95.00) {
      return 'badge-insuffisante';
    } else {
      return 'badge-non-evaluee';
    }
  }

  hasSelectedScore(indicators: any[]): boolean {
    return Array.isArray(indicators) && indicators.some(i => i.selectedScore);
  }

  isCompetenceSaveDisabled(): boolean {
    const cat = this.evaluation?.categories?.[this.selectedCategoryIndex];
    if (cat?.title?.toLowerCase().includes('compétence') && this.competencesChild) {
      return !this.competencesChild.allSelected();
    }
    return false;
  }

  saveEvaluation(): void {
    // Désactiver la sauvegarde en mode visualisation
    if (this.isViewOnly) {
      return;
    }
    this.saveCurrentSection();
  }

  submitEvaluation(modalRef?: any): void {
    // Désactiver la soumission en mode visualisation
    if (this.isViewOnly) {
      return;
    }
    const payload = {
      eiaNumber: this.userEiaNumber,
      submittedJustificationCommentEvaluation: this.syntheseGlobaleChild?.syntheseData?.data?.submittedJustificationCommentEvaluation || ''
    };

    this.apiVariations.submitEvaluation(payload).subscribe({
      next: (response: any) => {
        // Afficher toujours un message personnalisé pour l'évaluation
        this.notificationService.success('Évaluation soumise avec succès !');
        this.isSubmittingEvaluation = false;
        if (modalRef) modalRef.close();
        // Rafraîchir les données après soumission
        this.refreshEvaluationData();
      },
      error: (error: any) => {
        console.error('Erreur lors de la soumission de la fiche d\'évaluation:', error);
        this.isSubmittingEvaluation = false;
        if (modalRef) {
          modalRef.componentInstance.isLoading = false;
          modalRef.close();
        }
      }
    });
  }

  validateEvaluation(modalRef?: any): void {
    // Désactiver la validation en mode visualisation
    if (this.isViewOnly) {
      return;
    }
    
    // Vérifier si on vient de 'submitted' ou 'simulated' et qu'on est N+1
    if ((this.currentTypeSheet === 'submitted' || this.currentTypeSheet === 'simulated') && this.getUserRole() === 'n1') {

      // Démarrer le processus de validation avec sauvegarde automatique
      this.startValidationProcessForNormalValidation(modalRef);
    } else {
      // Validation directe si déjà en 'normal' ou autre cas
      this.executeNormalValidation(modalRef);
    }
  }

  // Méthode pour démarrer le processus de validation avec sauvegarde automatique pour validation normale
  private startValidationProcessForNormalValidation(modalRef?: any): void {
    
    this.isValidationInProgress = true;
    this.isValidatingEvaluation = true;
    
    // Compter le nombre total de sections à sauvegarder
    this.validationTotalSections = this.getTotalSectionsToSave();
    this.validationCurrentSection = 0;
    this.validationProgress = 0;

    // Forcer la détection de changements pour afficher l'overlay
    this.cdr.detectChanges();
    
    // Commencer par sauvegarder toutes les sections en "normal"
    this.saveAllSectionsInNormalForValidation(modalRef);
  }

  // Méthode pour sauvegarder toutes les sections en "normal" pour validation
  private saveAllSectionsInNormalForValidation(modalRef?: any): void {

    // Collecter toutes les sections qui ont des données à sauvegarder
    const sectionsToSave: Array<{categoryIndex: number, sectionIndex: number, section: any}> = [];
    
    if (this.evaluation?.categories) {
      for (let categoryIndex = 0; categoryIndex < this.evaluation.categories.length; categoryIndex++) {
        const category = this.evaluation.categories[categoryIndex];
        if (category.sections) {
          for (let sectionIndex = 0; sectionIndex < category.sections.length; sectionIndex++) {
            const section = category.sections[sectionIndex];
            
            // Ignorer seulement les sections spéciales qui ne sont pas des données à sauvegarder
            if (section.title?.toLowerCase().includes('synthese globale') ||
                section.title?.toLowerCase().includes('formations')) {
              continue;
            }
            
            // Vérifier si la section a des indicateurs évalués
            const hasEvaluatedIndicators = section.indicators?.some((indicator: any) => 
              indicator.selectedScore !== null && indicator.selectedScore !== undefined
            );
            
            if (hasEvaluatedIndicators) {
              sectionsToSave.push({categoryIndex, sectionIndex, section});
            }
          }
        }
      }
    }

    if (sectionsToSave.length === 0) {
      // Aucune section à sauvegarder, procéder directement à la validation
      this.executeNormalValidation(modalRef);
      return;
    }
    
    // Sauvegarder les sections séquentiellement
    this.saveSectionsSequentiallyForValidation(sectionsToSave, 0, modalRef);
    
    // Sauvegarder aussi les compétences et la carrière si elles ont des données
    this.saveCompetencesAndCareerForValidation(modalRef);
  }

  // Méthode pour sauvegarder les sections séquentiellement pour validation
  private saveSectionsSequentiallyForValidation(sections: Array<{categoryIndex: number, sectionIndex: number, section: any}>, index: number, modalRef?: any): void {
    if (index >= sections.length) {
      // Toutes les sections sont sauvegardées, procéder à la validation finale
      this.executeNormalValidation(modalRef);
      return;
    }

    const {categoryIndex, sectionIndex, section} = sections[index];
    this.validationCurrentSection = index + 1;
    this.validationCurrentSectionName = section.title || `Section ${index + 1}`;
    this.validationProgress = Math.round((this.validationCurrentSection / this.validationTotalSections) * 100);

    // Préparer le payload pour cette section
    const evaluatedSheets = (section.indicators || [])
      .filter((indicator: any) => indicator.selectedScore)
      .map((indicator: any) => {
        const selectedLevel = (indicator.indicatorLevels || []).find((level: any) => level.score == indicator.selectedScore);
        return selectedLevel
          ? {
              indicatorId: indicator.indicatorId,
              indicatorLevelId: selectedLevel.id
            }
          : null;
      })
      .filter(Boolean);

    // Récupérer les commentaires pour cette section
    const sectionKey = `${this.evaluation.categories[categoryIndex].title}_${section.title}`;
    const commentRecommandation = this.sectionCommentsAndRecommendations[sectionKey] || '';

    const payload = {
      eiaNumber: this.getEiaNumber(),
      sheetId: section.sheetId,
      evaluatedSheets,
      evaluationType: this.getEvaluationType(), // Utiliser la méthode pour déterminer le bon type
      commentRecommandation: commentRecommandation,
      typeSheet: 'normal' // Forcer la sauvegarde en "normal"
    };

    this.saveEvaluationSheetUseCase.execute(payload).subscribe({
      next: () => {
        
        // Passer à la section suivante
        this.saveSectionsSequentiallyForValidation(sections, index + 1, modalRef);
      },
      error: (error) => {
        console.error(`MyEiaComponent: Erreur lors de la sauvegarde de la section ${this.validationCurrentSectionName}:`, error);
        this.notificationService.error(`Erreur lors de la sauvegarde de la section ${this.validationCurrentSectionName}`);
        this.isValidationInProgress = false;
        this.isValidatingEvaluation = false;
        if (modalRef) {
          modalRef.componentInstance.isLoading = false;
          modalRef.close();
        }
      }
    });
  }

  // Méthode pour sauvegarder les compétences et la carrière pour validation
  private saveCompetencesAndCareerForValidation(modalRef?: any): void {

    // Vérifier si les compétences ont des données à sauvegarder
    const hasCompetencesData = this.competencesData && this.competencesData.length > 0 && 
      this.competencesData.some(comp => comp.realLevelCode);
    
    // Vérifier si la carrière a des données à sauvegarder
    const hasCareerData = this.careerData && this.careerData.answers && 
      this.careerData.answers.some((answer: any) => answer.response || answer.answer);
    
    if (!hasCompetencesData && !hasCareerData) {
      // Aucune donnée à sauvegarder, procéder directement à la validation
      this.executeNormalValidation(modalRef);
      return;
    }
    
    // Sauvegarder les compétences si nécessaire
    if (hasCompetencesData) {
      this.saveCompetencesForValidation(modalRef, hasCareerData);
    } else if (hasCareerData) {
      this.saveCareerForValidation(modalRef);
    }
  }

  // Méthode pour sauvegarder les compétences pour validation
  private saveCompetencesForValidation(modalRef?: any, hasCareerData: boolean = false): void {

    const payload: CompetenceEvaluationPayload = {
      eiaNumber: this.getEiaNumber(),
      evaluationType: this.getEvaluationType(), // Utiliser la méthode pour déterminer le bon type
      evaluationCompetence: this.competencesData
        .filter(comp => comp.realLevelCode)
        .map(comp => ({
          requiredLevelId: comp.requiredLevel.requiredLevelId,
          referenceSkillRequiredLevelCode: comp.requiredLevel.requiredLevelCode,
          referenceSkillLevelRealCode: comp.realLevelCode || ''
        }))
    };

    this.competenceEvaluationUseCase.saveEvaluationSkills(payload).subscribe({
      next: () => {
        
        // Sauvegarder la carrière ensuite si nécessaire
        if (hasCareerData) {
          this.saveCareerForValidation(modalRef);
        } else {
          this.executeNormalValidation(modalRef);
        }
      },
      error: (error) => {
        console.error('MyEiaComponent: Erreur lors de la sauvegarde des compétences pour validation:', error);
        this.notificationService.error('Erreur lors de la sauvegarde des compétences');
        this.isValidationInProgress = false;
        this.isValidatingEvaluation = false;
        if (modalRef) {
          modalRef.componentInstance.isLoading = false;
          modalRef.close();
        }
      }
    });
  }

  // Méthode pour sauvegarder la carrière pour validation
  private saveCareerForValidation(modalRef?: any): void {

    const payload: CareerEvaluationPayload = {
      eiaNumber: this.getEiaNumber(),
      evaluationType: this.getEvaluationType(), // Utiliser la méthode pour déterminer le bon type
      responses: this.careerData.answers.map((answer: any) => ({
        questionId: answer.questionId || answer.id || '',
        response: answer.response || answer.answer || ''
      }))
    };

    this.careerEvaluationUseCase.saveCareerEvaluation(payload).subscribe({
      next: () => {
        
        this.executeNormalValidation(modalRef);
      },
      error: (error) => {
        console.error('MyEiaComponent: Erreur lors de la sauvegarde de la carrière pour validation:', error);
        this.notificationService.error('Erreur lors de la sauvegarde de la carrière');
        this.isValidationInProgress = false;
        this.isValidatingEvaluation = false;
        if (modalRef) {
          modalRef.componentInstance.isLoading = false;
          modalRef.close();
        }
      }
    });
  }

  // Méthode pour exécuter la validation normale après sauvegarde
  private executeNormalValidation(modalRef?: any): void {

    // Fermer l'overlay de progression
    this.isValidationInProgress = false;
    
    const payload = {
      eiaNumber: this.evaluation?.eiaNumber || this.evaluation?.campaign?.eiaNumber || this.userEiaNumber,
      normalJustificationCommentEvaluation: this.syntheseGlobaleChild?.syntheseData?.data?.normalJustificationCommentEvaluation || '',
      mobilityProposal: this.syntheseGlobaleChild?.syntheseData?.data?.mobilityProposal || false,
      mobilityComment: this.syntheseGlobaleChild?.syntheseData?.data?.mobilityComment || '',
      managerComment: this.syntheseGlobaleChild?.syntheseData?.data?.nPlusOne?.comment || ''
    };

    console.info('MyEiaComponent: Payload de validation:', payload);

    this.apiVariations.completeEvaluation(payload).subscribe({
      next: (response: any) => {
        // Afficher le message de succès
        this.notificationService.success('Validation effectuée avec succès !');
        this.isValidatingEvaluation = false;
        if (modalRef) modalRef.close();
        // Rafraîchir les données avant de fermer
        this.refreshEvaluationDataAndClose();
      },
      error: (error: any) => {
        console.error('Erreur lors de la validation de la fiche d\'évaluation:', error);
        this.isValidatingEvaluation = false;
        if (modalRef) {
          modalRef.componentInstance.isLoading = false;
          modalRef.close();
        }
      }
    });
  }

  // Méthode pour l'acceptation par l'agent (statut "completed")
  acceptEvaluation(): void {
    // En mode acceptation, permettre l'acceptation même si isViewOnly est true
    if (this.isViewOnly && !this.isAcceptanceMode) {
      return;
    }

    // Ouvrir le modal d'évaluation
    this.openAcceptanceModal();
  }

  // Méthode pour la validation par N+1 (statut "accepted")
  validateByN1(): void {
    
    // Ouvrir le popup de confirmation
    this.openConfirmDialog('validateN1');
    
  }

  // Méthode pour exécuter la validation N+1 après confirmation
  executeValidationByN1(modalRef?: any): void {
    
    const eiaNumber = this.getEiaNumber();
    if (!eiaNumber) {
      this.notificationService.error('EIA Number non trouvé');
      return;
    }

    // Validation directe sans modal de progression pour N+2
    this.isValidatingByN1 = true;
    
    const payload = {
      eiaNumber: eiaNumber,
      evaluationType: this.getEvaluationType(),
      typeSheet: this.currentTypeSheet
    };

    this.apiVariations.validateEvaluation(payload).subscribe({
      next: (response: any) => {
        
        this.isValidatingByN1 = false;
        this.notificationService.success('Validation N+1 effectuée avec succès');
        
        if (modalRef) {
          modalRef.close();
        }
        
        // Rafraîchir les données après validation
        this.refreshEvaluationData();
      },
      error: (error: any) => {
        console.error('MyEiaComponent: Erreur lors de la validation N+1:', error);
        this.isValidatingByN1 = false;
        this.notificationService.error('Erreur lors de la validation N+1');
        
        if (modalRef) {
          modalRef.close();
        }
      }
    });
  }

  // Méthode pour démarrer le processus de validation avec sauvegarde automatique
  private startValidationProcess(modalRef?: any): void {
    
    this.isValidationInProgress = true;
    this.isValidatingByN1 = true;
    
    // Compter le nombre total de sections à sauvegarder
    this.validationTotalSections = this.getTotalSectionsToSave();
    this.validationCurrentSection = 0;
    this.validationProgress = 0;

    // Forcer la détection de changements pour afficher l'overlay
    this.cdr.detectChanges();
    
    // Commencer par sauvegarder toutes les sections en "normal"
    this.saveAllSectionsInNormal(modalRef);
  }

  // Méthode pour compter le nombre total de sections à sauvegarder
  private getTotalSectionsToSave(): number {
    let total = 0;

    if (this.evaluation?.categories) {

      for (const category of this.evaluation.categories) {

        if (category.sections) {
          for (const section of category.sections) {

            // Compter seulement les sections qui ont des indicateurs évalués
            const evaluatedCount = section.indicators?.filter((indicator: any) => 
              indicator.selectedScore !== null && indicator.selectedScore !== undefined
            ).length || 0;

            if (evaluatedCount > 0) {
              total++;
              
            }
          }
        }
      }
    }

    return total;
  }

  // Méthode pour sauvegarder toutes les sections en "normal"
  private saveAllSectionsInNormal(modalRef?: any): void {

    if (!this.evaluation?.categories) {
      
      this.finalizeValidation(modalRef);
      return;
    }

    const sectionsToSave: Array<{categoryIndex: number, sectionIndex: number, section: any}> = [];
    
    // Collecter toutes les sections à sauvegarder
    for (let categoryIndex = 0; categoryIndex < this.evaluation.categories.length; categoryIndex++) {
      const category = this.evaluation.categories[categoryIndex];
      if (category.sections) {
        for (let sectionIndex = 0; sectionIndex < category.sections.length; sectionIndex++) {
          const section = category.sections[sectionIndex];
          const evaluatedCount = section.indicators?.filter((indicator: any) => 
            indicator.selectedScore !== null && indicator.selectedScore !== undefined
          ).length || 0;
          if (evaluatedCount > 0) {
            sectionsToSave.push({categoryIndex, sectionIndex, section});
          }
        }
      }
    }

    // Si aucune section à sauvegarder, passer directement à la validation finale
    if (sectionsToSave.length === 0) {
      
      this.validationCurrentSection = 1;
      this.validationTotalSections = 1;
      this.validationProgress = 100;
      this.validationCurrentSectionName = 'Validation finale';
      this.cdr.detectChanges();
      
      // Attendre un peu pour que l'utilisateur voie le progress
      setTimeout(() => {
        this.finalizeValidation(modalRef);
      }, 1000);
      return;
    }

    // Sauvegarder les sections une par une
    this.saveSectionsSequentially(sectionsToSave, 0, modalRef);
  }

  // Méthode pour sauvegarder les sections séquentiellement
  private saveSectionsSequentially(sections: Array<{categoryIndex: number, sectionIndex: number, section: any}>, index: number, modalRef?: any): void {
    if (index >= sections.length) {
      // Toutes les sections sont sauvegardées, procéder à la validation finale
      this.finalizeValidation(modalRef);
      return;
    }

    const {categoryIndex, sectionIndex, section} = sections[index];
    this.validationCurrentSection = index + 1;
    this.validationCurrentSectionName = section.title || `Section ${index + 1}`;
    this.validationProgress = Math.round((this.validationCurrentSection / this.validationTotalSections) * 100);

    // Préparer le payload pour cette section
    const evaluatedSheets = (section.indicators || [])
      .filter((indicator: any) => indicator.selectedScore)
      .map((indicator: any) => {
        const selectedLevel = (indicator.indicatorLevels || []).find((level: any) => level.score == indicator.selectedScore);
        return selectedLevel
          ? {
              indicatorId: indicator.indicatorId,
              indicatorLevelId: selectedLevel.id
            }
          : null;
      })
      .filter(Boolean);

    // Récupérer les commentaires pour cette section
    const sectionKey = `${this.evaluation.categories[categoryIndex].title}_${section.title}`;
    const commentRecommandation = this.sectionCommentsAndRecommendations[sectionKey] || '';

    const payload = {
      eiaNumber: this.getEiaNumber(),
      sheetId: section.sheetId,
      evaluatedSheets,
      evaluationType: this.getEvaluationType(),
      commentRecommandation: commentRecommandation,
      typeSheet: this.isAutoEvaluation ? 'submitted' : 'normal' // Utiliser 'submitted' en auto-évaluation, 'normal' sinon
    };

    // Sauvegarder cette section
    this.saveEvaluationSheetUseCase.execute(payload).subscribe({
      next: () => {
        
        // Passer à la section suivante
        this.saveSectionsSequentially(sections, index + 1, modalRef);
      },
      error: (error) => {
        console.error(`MyEiaComponent: Erreur lors de la sauvegarde de la section ${this.validationCurrentSectionName}:`, error);
        this.notificationService.error(`Erreur lors de la sauvegarde de la section ${this.validationCurrentSectionName}`);
        this.isValidationInProgress = false;
        this.isValidatingByN1 = false;
        if (modalRef) {
          modalRef.componentInstance.isLoading = false;
          modalRef.close();
        }
      }
    });
  }

  // Méthode pour finaliser la validation après sauvegarde de toutes les sections
  private finalizeValidation(modalRef?: any): void {

    const payload = {
      eiaNumber: this.getEiaNumber(),
      evaluationType: this.getEvaluationType()
    };

    this.apiVariations.validateEvaluation(payload).subscribe({
      next: (response: any) => {
        // Afficher le message de succès
        this.notificationService.success('Validation effectuée avec succès !');
        this.isValidationInProgress = false;
        this.isValidatingByN1 = false;
        if (modalRef) {
          modalRef.close();
        }
        // Rafraîchir les données avant de fermer
        this.refreshEvaluationDataAndClose();
      },
      error: (error: any) => {
        console.error('Erreur lors de la validation par N+1:', error);
        this.notificationService.error('Erreur lors de la validation par N+1');
        this.isValidationInProgress = false;
        this.isValidatingByN1 = false;
        if (modalRef) {
          modalRef.componentInstance.isLoading = false;
          modalRef.close();
        }
      }
    });
  }

  // Méthode pour l'approbation par N+2 (statut "validated")
  approveByN2(): void {
    
    // Ouvrir le popup de confirmation
    this.openConfirmDialog('approveN2');
    
  }

  // Méthode pour exécuter l'approbation N+2 après confirmation
  executeApprovalByN2(modalRef?: any): void {

    // Récupérer le commentaire N+2 depuis la synthèse globale
    const n2Comment = this.syntheseGlobaleChild?.syntheseData?.data?.nPlusTwo?.comment || '';

    // Préparer le payload pour l'approbation N+2
    const payload = {
      eiaNumber: this.getEiaNumber(),
      evaluationType: this.getEvaluationType(),
      n2Comment: n2Comment
    };

    this.apiVariations.approveEvaluation(payload).subscribe({
      next: (response: any) => {
        
        this.isApprovingByN2 = false;
        if (modalRef) modalRef.componentInstance.isLoading = false;
        
        // Afficher une notification de succès
        this.notificationService.success('Évaluation approuvée avec succès par N+2');
        
        // Fermer le modal
        if (modalRef) {
          modalRef.close();
        }
        
        // Rafraîchir les données avant de fermer
        this.refreshEvaluationData();
        
        // Rediriger vers la liste ou fermer la fiche
        this.onClose();
      },
      error: (error: any) => {
        console.error('MyEiaComponent: executeApprovalByN2 - Erreur:', error);
        this.isApprovingByN2 = false;
        if (modalRef) {
          modalRef.componentInstance.isLoading = false;
          modalRef.close();
        }
        
        // Afficher une notification d'erreur
        this.notificationService.error('Erreur lors de l\'approbation de l\'évaluation');
      }
    });
  }

  // Méthode pour ouvrir le modal d'acceptation
  private openAcceptanceModal(): void {
    const employeeName = `${this.evaluation?.agent?.firstName || ''} ${this.evaluation?.agent?.lastName || ''}`.trim();
    const eiaNumber = this.evaluation?.eiaNumber || this.evaluation?.campaign?.eiaNumber || this.userEiaNumber;

    const modalRef = this.modalService.open(EvaluationAcceptanceModalComponent, {
      backdrop: 'static',
      centered: true,
      size: 'lg'
    });

    modalRef.componentInstance.employeeName = employeeName;
    modalRef.componentInstance.eiaNumber = eiaNumber;

    // Écouter la soumission de l'évaluation
    modalRef.componentInstance.evaluationSubmit.subscribe((evaluationData: EvaluationRating) => {
      // Récupérer le commentaire de l'agent depuis la synthèse globale
      const agentComment = this.syntheseGlobaleChild?.syntheseData?.data?.agent?.comment || '';
      
      const payload = {
        eiaNumber: eiaNumber,
        acceptedComment: agentComment, // Utiliser le commentaire de la synthèse globale
        evaluationRatingByAgent: evaluationData.evaluationRatingByAgent,
        platformEvaluationRatingByAgent: evaluationData.platformEvaluationRatingByAgent
      };

      this.apiVariations.acceptEiaEvaluation(payload).subscribe({
        next: (response: any) => {
          this.notificationService.success('Fiche d\'évaluation acceptée avec succès !');
          modalRef.componentInstance.isLoading = false;
          modalRef.close();
          // Rafraîchir les données avant de fermer
          this.refreshEvaluationData();
          this.onClose();
        },
        error: (error: any) => {
          this.notificationService.error('Erreur lors de l\'acceptation');
          modalRef.componentInstance.isLoading = false;
          // Ne pas fermer le modal en cas d'erreur pour permettre de réessayer
        }
      });
    });

    // Écouter la confirmation (nouveau système compatible API)
    modalRef.componentInstance.confirm.subscribe((evaluationData: any) => {
      // Récupérer le commentaire de l'agent depuis la synthèse globale
      const agentComment = this.syntheseGlobaleChild?.syntheseData?.data?.agent?.comment || '';
      
      const payload = {
        eiaNumber: eiaNumber,
        acceptedComment: agentComment, // Utiliser le commentaire de la synthèse globale
        evaluationRatingByAgent: evaluationData.evaluationRatingByAgent,
        platformEvaluationRatingByAgent: evaluationData.platformEvaluationRatingByAgent
      };

      this.apiVariations.acceptEiaEvaluation(payload).subscribe({
        next: (response: any) => {
          this.notificationService.success('Fiche d\'évaluation acceptée avec succès !');
          modalRef.componentInstance.isLoading = false;
          modalRef.close();
          // Rafraîchir les données avant de fermer
          this.refreshEvaluationData();
          this.onClose();
        },
        error: (error: any) => {
          this.notificationService.error('Erreur lors de l\'acceptation');
          modalRef.componentInstance.isLoading = false;
          // Ne pas fermer le modal en cas d'erreur pour permettre de réessayer
        }
      });
    });

    // Gérer la fermeture du modal
    modalRef.result.catch(() => {
      // Modal fermé sans action
    });
  }

  // Méthode pour déterminer le rôle de l'utilisateur
  getUserRole(): 'n1' | 'n2' | 'me' | 'all-my-collaborators' | 'sir' {
    const path = window.location.pathname;
    if (path.includes('/employee/me') || path.includes('/eia/me')) return 'me';
    if (path.includes('/employee/n1') || path.includes('/eia/n1')) return 'n1';
    if (path.includes('/employee/n2') || path.includes('/eia/n2')) return 'n2';
    if (path.includes('/api-variations/sir-objectives')) return 'sir';
    if (path.includes('/employee/all-my-collaborators')) return 'all-my-collaborators';
    return 'n1'; // fallback
  }

  // Méthode de debug pour le template
  debugTemplate(): void {
    console.log('🔍 Template Debug:');
    console.log('- isViewOnly:', this.isViewOnly);
    console.log('- shouldShowAcceptButton():', this.shouldShowAcceptButton());
    console.log('- isAcceptanceMode:', this.isAcceptanceMode);
  }

  // Méthode pour vérifier si un onglet peut être modifié en mode acceptation
  canEditInAcceptanceMode(categoryTitle: string): boolean {
    if (!this.isAcceptanceMode) {
      return !this.isViewOnly; // Logique normale si pas en mode acceptation
    }
    
    // En mode acceptation, seuls l'onglet Carrière et la synthèse globale peuvent être modifiés
    return categoryTitle === 'CARRIERE' || 
           categoryTitle === 'SYNTHESE GLOBALE' || 
           categoryTitle === 'SYNTHÈSE GLOBALE EIA & API';
  }

  // Méthode pour vérifier si le bouton Accepter doit être affiché
  shouldShowAcceptButton(): boolean {
    console.log('🔍 shouldShowAcceptButton Debug:');
    console.log('- evaluation?.agent_evaluation_status:', this.evaluation?.agent_evaluation_status);
    console.log('- isViewOnly:', this.isViewOnly);
    console.log('- isAcceptanceMode:', this.isAcceptanceMode);
    console.log('- getUserRole():', this.getUserRole());

    // Ne pas afficher le bouton Accepter si le statut est déjà "accepted" ou "approved"
    if (this.evaluation?.agent_evaluation_status === 'accepted' || this.evaluation?.agent_evaluation_status === 'approved') {
      console.log('- Rejeté: statut déjà accepted/approved');
      return false;
    }
    
    // En mode acceptation, toujours afficher le bouton
    if (this.isAcceptanceMode) {
      console.log('- Affiché: mode acceptation activé');
      return true;
    }
    
    // Ne pas afficher le bouton Accepter en mode view-only
    if (this.isViewOnly) {
      console.log('- Rejeté: mode view-only');
      return false;
    }
    
    const shouldShow = this.isAcceptanceMode || (this.evaluation?.agent_evaluation_status === 'completed' && this.getUserRole() === 'me');
    console.log('- shouldShow calculé:', shouldShow);
    
    return shouldShow;
  }

  // Méthode pour vérifier si le bouton Accepter doit être affiché en mode view-only
  shouldShowAcceptButtonInViewOnly(): boolean {
    // En mode view-only, ne jamais afficher le bouton Accepter
    // Le mode view-only est uniquement pour la visualisation, pas pour les actions
    return false;
  }

  // Méthode pour vérifier si le bouton Valider N+1 doit être affiché
  shouldShowValidateN1Button(): boolean {
    return this.evaluation?.agent_evaluation_status === 'accepted' && this.getUserRole() === 'n1';
  }

  // Méthode pour vérifier si le commentaire N+2 est rempli
  isN2CommentFilled(): boolean {
    if (this.getUserRole() !== 'n2') {
      return true; // Si ce n'est pas N+2, on considère que c'est rempli
    }
    
    // Vérifier si le commentaire N+2 existe dans la synthèse globale
    if (this.syntheseGlobaleChild) {
      return this.syntheseGlobaleChild.isN2CommentFilled();
    }
    
    return false;
  }

  // Méthode pour vérifier si le bouton Accepter doit être désactivé
  isAcceptButtonDisabled(): boolean {
    // Le bouton est désactivé si on n'est pas en mode acceptation
    if (!this.isAcceptanceMode) {
      return false; // Pas de désactivation pour les autres modes
    }
    
    // En mode acceptation, vérifier si le commentaire de l'agent est renseigné
    const agentComment = this.syntheseGlobaleChild?.syntheseData?.data?.agent?.comment;
    const isCommentEmpty = !agentComment || agentComment.trim() === '';

    return isCommentEmpty;
  }

  // Méthode pour obtenir le tooltip du bouton Accepter
  getAcceptButtonTooltip(): string {
    if (!this.isAcceptanceMode) {
      return '';
    }
    
    const agentComment = this.syntheseGlobaleChild?.syntheseData?.data?.agent?.comment;
    const isCommentEmpty = !agentComment || agentComment.trim() === '';
    
    if (isCommentEmpty) {
      return 'Vous devez renseigner votre commentaire dans la synthèse globale avant de pouvoir accepter l\'évaluation.';
    }
    
    return 'Accepter l\'évaluation';
  }

  // Méthode pour filtrer les catégories selon le rôle de l'utilisateur
  getFilteredCategories(): any[] {
    if (!this.evaluation?.categories) {
      return [];
    }

    const userRole = this.getUserRole();
    let categories = [...this.evaluation.categories];

    // Ne plus ajouter statiquement la catégorie "SYNTHÈSE GLOBALE EIA & API" 
    // car elle vient déjà de l'API
    
    // Pour les N+1, masquer l'onglet CARRIERE SAUF en mode auto-évaluation
    if (userRole === 'n1' && !this.isAutoEvaluation) {
      const filteredCategories = categories.filter((category: any) => 
        category.title !== 'CARRIERE'
      );
      
      // Si l'onglet sélectionné est CARRIERE et qu'il est masqué, rediriger vers le premier onglet disponible
      const selectedCategory = categories[this.selectedCategoryIndex];
      if (selectedCategory?.title === 'CARRIERE' && filteredCategories.length > 0) {
        this.selectedCategoryIndex = 0;
        this.selectedSectionIndex = 0;
        
      }

      return filteredCategories;
    }
    
    // Pour tous les autres rôles ou en mode auto-évaluation, afficher toutes les catégories
    
    return categories;
  }

  // Méthode pour obtenir l'index filtré correspondant à l'index sélectionné
  getFilteredCategoryIndex(originalIndex: number): number {
    const filteredCategories = this.getFilteredCategories();
    const selectedCategory = this.evaluation?.categories?.[originalIndex];
    
    if (selectedCategory) {
      return filteredCategories.findIndex((cat: any) => cat.title === selectedCategory.title);
    }
    
    return 0;
  }

  // Méthode pour récupérer l'employeeId
  private async loadEmployeeId(): Promise<void> {
    // Essayer d'abord depuis l'évaluation actuelle
    this.employeeId = this.evaluation?.agent?.employeeId || 
                     this.evaluation?.agent?.matricule;
    
    // Si pas trouvé, essayer depuis le storage
    if (!this.employeeId) {
      const user = await this.storageService.getData('user');
      this.employeeId = user?.employeeId || user?.matricule || '';
    }

  }

  // Méthode pour initialiser les informations utilisateur et agent
  private async initializeUserAndAgentInfo(): Promise<void> {
    try {
      // Récupérer les informations de l'utilisateur connecté
      const user = await this.storageService.getData('user');
      if (user) {
        this.currentUser = {
          employeeId: user.employeeId || user.employee_id || user.matricule || '',
          firstName: user.firstName || user.first_name || '',
          lastName: user.lastName || user.last_name || '',
          position: user.position || user.positionString || user.poste || '',
          email: user.email || '',
          eiaNumber: user.eiaNumber || user.eia || this.userEiaNumber || ''
        };
      }

      // Récupérer les informations de l'agent sélectionné depuis localStorage
      const selectedEiaRow = localStorage.getItem('selectedEiaRow');
      if (selectedEiaRow) {
        try {
          const rowData = JSON.parse(selectedEiaRow);
          this.selectedAgent = {
            employeeId: rowData.employeeId || rowData.matricule || '',
            firstName: rowData.firstName || rowData.first_name || '',
            lastName: rowData.lastName || rowData.last_name || '',
            position: rowData.position || rowData.positionString || rowData.poste || '',
            email: rowData.email || '',
            eiaNumber: rowData.eiaNumber || rowData.campaign?.eiaNumber || rowData.agent?.eiaNumber || ''
          };
        } catch (error) {
          console.error('Erreur lors du parsing des données de l\'agent sélectionné:', error);
        }
      }

    } catch (error) {
      console.error('Erreur lors de l\'initialisation des informations utilisateur et agent:', error);
    }
  }

  // Méthode pour récupérer l'eiaNumber de manière robuste
  private getEiaNumber(): string {
    // En mode auto-évaluation, prioriser l'utilisateur connecté
    if (this.isAutoEvaluation) {
      
      return this.userEiaNumber || '';
    }
    
    // Essayer d'abord depuis l'évaluation actuelle
    let eiaNumber = this.evaluation?.eiaNumber || 
                   this.evaluation?.campaign?.eiaNumber || 
                   this.evaluation?.agent?.eiaNumber;
    
    // Si pas trouvé, essayer depuis userEiaNumber
    if (!eiaNumber) {
      eiaNumber = this.userEiaNumber;
    }
    
    // Si toujours pas trouvé, essayer depuis localStorage
    if (!eiaNumber) {
      const selectedEiaRow = localStorage.getItem('selectedEiaRow');
      if (selectedEiaRow) {
        try {
          const rowData = JSON.parse(selectedEiaRow);
          eiaNumber = rowData.eiaNumber || rowData.campaign?.eiaNumber || rowData.agent?.eiaNumber;
        } catch (error) {
          console.error('Erreur lors du parsing des données stockées:', error);
        }
      }
    }
    
    // Si toujours pas trouvé, essayer depuis les paramètres de route
    if (!eiaNumber) {
      const routeEiaNumber = this.route.snapshot.params['eiaNumber'];
      if (routeEiaNumber) {
        eiaNumber = routeEiaNumber;
        
      }
    }
    
    // Si toujours pas trouvé, essayer depuis l'URL
    if (!eiaNumber) {
      const urlParts = this.router.url.split('/');
      const eiaNumberIndex = urlParts.findIndex(part => part.includes('EIA-'));
      if (eiaNumberIndex !== -1) {
        // Extraire l'eiaNumber en supprimant les paramètres de requête
        let urlPart = urlParts[eiaNumberIndex];
        // Supprimer les paramètres de requête s'ils existent
        if (urlPart.includes('?')) {
          urlPart = urlPart.split('?')[0];
        }
        eiaNumber = urlPart;
        
      }
    }

    return eiaNumber || '';
  }


  onCompetenceSelectionChange(allSelected: boolean) {
    this.competencesAllSelected = allSelected;
  }

  onFormationSelectionChange(allSelected: boolean) {
    // Gérer le changement de sélection des formations si nécessaire
    
  }

  openConfirmDialog(type: 'save' | 'submit' | 'validate' | 'validateN1' | 'approveN2' | 'career' | 'synthese' | 'competences' = 'save') {
    // En mode visualisation, interdire toutes les actions sauf validateN1, approveN2 et career (en mode acceptation)
    if (this.isViewOnly && type !== 'validateN1' && type !== 'approveN2' && !(type === 'career' && this.isAcceptanceMode)) {
      console.log('🚫 Action bloquée en mode visualisation:', type);
      return;
    }
    this.confirmDialogType = type;
    const config = this.confirmDialogConfig[type];
    const modalRef = this.modalService.open(ModalConfirmComponent, {
      backdrop: 'static',
      centered: true,
    });
    modalRef.componentInstance.title = config.title;
    modalRef.componentInstance.message = config.message;
    modalRef.componentInstance.confirmText = config.confirmText;
    modalRef.componentInstance.cancelText = config.cancelText;
    modalRef.componentInstance.icon = config.icon;
    if (type === 'competences') {
      modalRef.componentInstance.isLoading = this.isSavingCompetences;
    }
    if (type === 'career') {
      modalRef.componentInstance.isLoading = this.isSavingCareer;
    }
    if (type === 'save') {
      modalRef.componentInstance.isLoading = this.isSavingSection;
    }
    if (type === 'submit') {
      modalRef.componentInstance.isLoading = this.isSubmittingEvaluation;
    }
    if (type === 'validate') {
      modalRef.componentInstance.isLoading = this.isValidatingEvaluation;
    }
    if (type === 'validateN1') {
      modalRef.componentInstance.isLoading = this.isValidatingByN1;
    }
    modalRef.componentInstance.confirmAction.subscribe(() => {
      this.onConfirmSave(modalRef);
    });
    modalRef.result.catch(() => {
      this.onCancelSave();
    });
  }

  async onConfirmSave(modalRef?: any) {
    console.warn('[DEBUG] onConfirmSave type:', this.confirmDialogType);
    this.showConfirmDialog = false;
    switch (this.confirmDialogType) {
      case 'save':
        this.isSavingSection = true;
        if (modalRef) modalRef.componentInstance.isLoading = true;
        this.saveCurrentSection(modalRef);
        break;
      case 'submit':
        this.isSubmittingEvaluation = true;
        if (modalRef) modalRef.componentInstance.isLoading = true;
        this.submitEvaluation(modalRef);
        break;
      case 'validate':
        this.isValidatingEvaluation = true;
        if (modalRef) modalRef.componentInstance.isLoading = true;
        this.validateEvaluation(modalRef);
        break;
      case 'validateN1':
        // Fermer le modal de confirmation avant de démarrer le processus
        if (modalRef) {
          modalRef.close();
        }
        this.executeValidationByN1(modalRef);
        break;
      case 'approveN2':
        this.isApprovingByN2 = true;
        if (modalRef) modalRef.componentInstance.isLoading = true;
        this.executeApprovalByN2(modalRef);
        break;
      case 'career':
        this.isSavingCareer = true;
        if (modalRef) modalRef.componentInstance.isLoading = true;
        this.saveCareer(modalRef);
        break;
      case 'competences':
        this.isSavingCompetences = true;
        if (modalRef) modalRef.componentInstance.isLoading = true;
        this.saveCompetences(modalRef);
        break;
    }
  }

  onCancelSave() {
    this.showConfirmDialog = false;
  }

  onCareerSave(career: any) {
    this.careerData = career;
    this.openConfirmDialog('save');
  }

  onCareerFetch() {
    this.loadCareerData();
  }

    private loadCareerData() {
    const eiaNumber = this.getEiaNumber();
    const typeSheet = this.currentTypeSheet || (this.isAutoEvaluation ? 'submitted' : 'normal');

    if (eiaNumber) {
      this.isLoadingCareerData = true;
      this.careerEvaluationUseCase.getCareerEvaluation(eiaNumber, typeSheet).subscribe({
        next: (response) => {
          
          const apiResponse = response as any;
          if (Array.isArray(apiResponse?.data)) {
            this.careerData = {
              questions: apiResponse.data.map((item: any) => ({
                questionId: item.id,
                question: item.label
              })),
              answers: apiResponse.data.map((item: any) => ({
                questionId: item.id,
                response: item.response ?? ''
              }))
            };
          } else {
            this.careerData = response;
          }
          this.isLoadingCareerData = false;
        },
        error: (error) => {
          console.error('Erreur lors de la récupération des données de carrière:', error);
          this.isLoadingCareerData = false;
        }
      });
    }
  }

  public loadCompetencesData() {
    const eiaNumber = this.getEiaNumber();
    const typeSheet = this.currentTypeSheet || (this.isAutoEvaluation ? 'submitted' : 'normal');

    if (eiaNumber) {
      this.isLoadingCompetencesData = true;
      this.competenceEvaluationUseCase.getEvaluationSkills(eiaNumber, typeSheet).subscribe({
        next: (response) => {
          
          this.competencesData = response;
          this.isLoadingCompetencesData = false;
        },
        error: (error) => {
          console.error('Erreur lors de la récupération des données de compétences:', error);
          this.isLoadingCompetencesData = false;
        }
      });
    }
  }

  public loadFormationsData() {
    const eiaNumber = this.getEiaNumber();
    const typeSheet = this.currentTypeSheet || (this.isAutoEvaluation ? 'submitted' : 'normal');

    if (eiaNumber) {
      this.isLoadingFormationsData = true;

      // Appel API pour récupérer les compétences à développer
      this.apiVariations.getTrainingDemandsSkillsToDevelop(eiaNumber, typeSheet).subscribe({
        next: (response: any) => {

          if (response && response.data && response.data.data) {
            // Mapper les données de l'API vers les champs attendus par le composant
            const apiData = response.data.data;
            this.formationsData = apiData.map((item: any, index: number) => ({
              index: index + 1,
              code: item.skillCode || '',
              skillTitle: item.skillTitle || '',
              requiredLevel: item.requiredLevel || '',
              actualLevel: item.actualLevel || '',
              status: item.status || '',
              trainingDemandId: item.id || '',
              eiaNumber: item.eiaNumber || '',
              trainingType: item.trainingType || '',
              priority: item.priority || '',
              demandDate: item.demandDate || '',
              desiredDuration: item.desiredDuration || '',
              budget: item.budget || '',
              demander: item.demander || {},
              beneficiary: item.beneficiary || {},
              createdAt: item.createdAt || ''
            }));

            // Extraire l'URL du dashboard Grafana si disponible
            if (response.data.DashbordGrafana) {
              this.dashboardGrafanaUrl = response.data.DashbordGrafana;
            }
          } else {
            this.formationsData = [];
          } 
          
          this.isLoadingFormationsData = false;

        },
        error: (error: any) => {
          console.error('MyEiaComponent: Erreur lors du chargement des formations:', error);
          this.isLoadingFormationsData = false;
          
          // En cas d'erreur, ne pas injecter de données mockées
          this.formationsData = [];
        }
      });
    }
  }

  public loadAutresFormationsData() {
    const eiaNumber = this.getEiaNumber();
    const typeSheet = this.currentTypeSheet || (this.isAutoEvaluation ? 'submitted' : 'normal');

    if (eiaNumber) {
      this.isLoadingAutresFormationsData = true;

      // Appel API pour récupérer les autres formations
      this.apiVariations.getTrainingDemandsOther(eiaNumber, typeSheet).subscribe({
        next: (response: any) => {

          if (response && response.data && response.data.data) {
            // Utiliser la structure correcte de l'API: response.data.data
            const apiData = response.data.data;

            // Passer les données brutes au composant enfant qui fera son propre mapping
            this.autresFormationsData = apiData;
          } else {
            this.autresFormationsData = [];
          }
          
          this.isLoadingAutresFormationsData = false;

        },
        error: (error: any) => {
          console.error('MyEiaComponent: Erreur lors du chargement des autres formations:', error);
          this.isLoadingAutresFormationsData = false;

          // En cas d'erreur, utiliser des données vides
          this.autresFormationsData = [];
        }
      });
    }
  }

  onFormationsRefreshRequested() {
    this.loadFormationsData();
  }

  onAutresFormationsRefreshRequested() {

    this.loadAutresFormationsData();
  }

  onAutresFormationsOpenRecoverModalRequested() {

    this.openRecoverDataModal('autres-formations');
  }

  saveCareer(modalRef?: any) {
    // Désactiver la sauvegarde en mode visualisation sauf en mode acceptation
    if (this.isViewOnly && !this.isAcceptanceMode) {
      return;
    }
    if (!this.careerData || !this.careerData.answers) {
      this.notificationService.error('Aucune donnée de carrière à sauvegarder.');
      this.isSavingCareer = false;
      if (modalRef) modalRef.componentInstance.isLoading = false;
      return;
    }

    const eiaNumber = this.getEiaNumber();
    const payload: CareerEvaluationPayload = {
      eiaNumber,
      evaluationType: this.getEvaluationType(),
      responses: this.careerData.answers.map((answer: any) => ({
        questionId: answer.questionId || answer.id || '',
        response: answer.response || answer.answer || ''
      }))
    };

    this.careerEvaluationUseCase.saveCareerEvaluation(payload).subscribe({
      next: (response) => {
        this.notificationService.success('Évaluation de carrière sauvegardée avec succès !');
        this.isSavingCareer = false;
        if (modalRef) modalRef.close();
        // Rafraîchir les données après sauvegarde
        this.refreshEvaluationData();
      },
      error: (error) => {
        console.error('Erreur lors de la sauvegarde de l\'évaluation de carrière:', error);
        this.isSavingCareer = false;
        if (modalRef) {
          modalRef.componentInstance.isLoading = false;
          modalRef.close();
        }
      }
    });
  }

  saveCompetences(modalRef?: any) {
    // Désactiver la sauvegarde en mode visualisation
    if (this.isViewOnly) {
      return;
    }
    if (!this.competencesData || this.competencesData.length === 0) {
      this.notificationService.error('Aucune donnée de compétences à sauvegarder.');
      this.isSavingCompetences = false;
      if (modalRef) modalRef.componentInstance.isLoading = false;
      return;
    }

    const eiaNumber = this.getEiaNumber();
    const payload: CompetenceEvaluationPayload = {
      eiaNumber,
      evaluationType: this.getEvaluationType(),
      evaluationCompetence: this.competencesData
        .filter(comp => comp.realLevelCode)
        .map(comp => ({
          requiredLevelId: comp.requiredLevel.requiredLevelId,
          referenceSkillRequiredLevelCode: comp.requiredLevel.requiredLevelCode,
          referenceSkillLevelRealCode: comp.realLevelCode || ''
        }))
    };

    this.competenceEvaluationUseCase.saveEvaluationSkills(payload).subscribe({
      next: (response) => {
        this.notificationService.success('Évaluation des compétences sauvegardée avec succès !');
        this.isSavingCompetences = false;
        if (modalRef) modalRef.close();
        // Rafraîchir les données après sauvegarde
        this.refreshEvaluationData();
      },
      error: (error) => {
        console.error('Erreur lors de la sauvegarde de l\'évaluation des compétences:', error);
        this.isSavingCompetences = false;
        if (modalRef) {
          modalRef.componentInstance.isLoading = false;
          modalRef.close();
        }
      }
    });
  }

  calculateSyntheseGlobale() {
    if (this.syntheseGlobaleChild) {
      this.syntheseGlobaleChild.loadGlobalSynthese();
    }
  }

  async exportSynthesePdf() {
    // L'export est autorisé en mode visualisation car c'est une action de lecture
    this.isExportingPdf = true;
    try {
      // Récupérer les données de synthèse globale depuis l'API
      const params = {
        evaluationType: this.getEvaluationType(),
        eiaNumber: this.eiaNumberForTemplate
      };
      
      const response = await this.reportingUseCases.getGlobalEvaluationsSynthesis(params).toPromise();
      
      if (!response?.data?.eiaEvaluationSheet) {
        this.notificationService.error('Aucune fiche d\'évaluation EIA disponible pour l\'export.');
        return;
      }
      
      // Ouvrir directement l'URL du PDF dans un nouvel onglet
      window.open(response.data.eiaEvaluationSheet, '_blank');
      this.notificationService.success('Fiche d\'évaluation EIA ouverte avec succès !');
    } catch (error) {
      console.error('Erreur lors de l\'export de la fiche EIA:', error);
      this.notificationService.error('Erreur lors de l\'export de la fiche EIA. Veuillez réessayer.');
    } finally {
      this.isExportingPdf = false;
    }
  }

  async exportCompleteEiaPdf() {
    // L'export est autorisé en mode visualisation car c'est une action de lecture
    this.isExportingPdf = true;
    
    try {
      // Récupérer les données de synthèse globale depuis l'API
      const params = {
        evaluationType: this.getEvaluationType(),
        eiaNumber: this.eiaNumberForTemplate
      };
      
      const response = await this.reportingUseCases.getGlobalEvaluationsSynthesis(params).toPromise();
      
      if (!response?.data?.eiaEvaluationCompleteSheet) {
        this.notificationService.error('Aucune fiche complète EIA disponible pour l\'export.');
        return;
      }
      
      // Ouvrir directement l'URL du PDF dans un nouvel onglet
      window.open(response.data.eiaEvaluationCompleteSheet, '_blank');
      this.notificationService.success('Fiche complète EIA ouverte avec succès !');
    } catch (error) {
      console.error('Erreur lors de l\'export de la fiche complète EIA:', error);
      this.notificationService.error('Erreur lors de l\'export de la fiche complète EIA. Veuillez réessayer.');
    } finally {
      this.isExportingPdf = false;
    }
  }

  // Nouvelles méthodes pour les boutons du footer de synthèse globale
  async exportSynthesePdfFromFooter() {
    this.isExportingPdf = true;
    try {
      let syntheseData: any = null;
      
      // Vérifier quel composant est utilisé et récupérer les données correspondantes
      if (this.isGlobalSynthesisEiaApi()) {
        // Cas 1: app-global-evaluation-synthesis
        syntheseData = this.globalEvaluationSynthesisChild?.data;
      } else {
        // Cas 2: app-synthese-globale
        syntheseData = this.syntheseGlobaleChild?.syntheseData?.data;
      }
      
      if (!syntheseData?.eiaEvaluationSheet) {
        this.notificationService.error('Aucune fiche d\'évaluation EIA disponible pour l\'export.');
        return;
      }
      
      // Ouvrir directement l'URL du PDF dans un nouvel onglet
      window.open(syntheseData.eiaEvaluationSheet, '_blank');
      this.notificationService.success('Fiche d\'évaluation EIA ouverte avec succès !');
    } catch (error) {
      console.error('Erreur lors de l\'export de la fiche EIA:', error);
      this.notificationService.error('Erreur lors de l\'export de la fiche EIA. Veuillez réessayer.');
    } finally {
      this.isExportingPdf = false;
    }
  }

  async exportCompleteEiaPdfFromFooter() {
    this.isExportingPdf = true;
    try {
      let syntheseData: any = null;
      
      // Vérifier quel composant est utilisé et récupérer les données correspondantes
      if (this.isGlobalSynthesisEiaApi()) {
        // Cas 1: app-global-evaluation-synthesis
        syntheseData = this.globalEvaluationSynthesisChild?.data;
      } else {
        // Cas 2: app-synthese-globale
        syntheseData = this.syntheseGlobaleChild?.syntheseData?.data;
      }
      
      if (!syntheseData?.eiaEvaluationCompleteSheet) {
        this.notificationService.error('Aucune fiche complète EIA disponible pour l\'export.');
        return;
      }
      
      // Ouvrir directement l'URL du PDF dans un nouvel onglet
      window.open(syntheseData.eiaEvaluationCompleteSheet, '_blank');
      this.notificationService.success('Fiche complète EIA ouverte avec succès !');
    } catch (error) {
      console.error('Erreur lors de l\'export de la fiche complète EIA:', error);
      this.notificationService.error('Erreur lors de l\'export de la fiche complète EIA. Veuillez réessayer.');
    } finally {
      this.isExportingPdf = false;
    }
  }

  // Nouvelle méthode pour charger toutes les données nécessaires à l'export
  private async loadAllDataForExport(): Promise<void> {
    const eiaNumber = this.getEiaNumber();
    const typeSheet = this.currentTypeSheet || (this.isAutoEvaluation ? 'submitted' : 'normal');
    if (!eiaNumber) {
      throw new Error('Numéro EIA non disponible');
    }

    // Charger les données en parallèle
    const promises = [
      this.loadCompetencesDataAsync(eiaNumber, typeSheet).toPromise(),
      this.loadCareerDataAsync(eiaNumber, typeSheet).toPromise(),
      this.loadFormationsDataAsync(eiaNumber, typeSheet).toPromise(),
      this.loadAutresFormationsDataAsync(eiaNumber, typeSheet).toPromise()
    ];

    try {
      const [competencesResult, careerResult, formationsResult, autresFormationsResult] = await Promise.all(promises);
      // Mettre à jour les données du composant
      if (competencesResult) {
        this.competencesData = competencesResult;
      }
      
      if (careerResult) {
        const apiResponse = careerResult as any;
        if (Array.isArray(apiResponse?.data)) {
          this.careerData = {
            questions: apiResponse.data.map((item: any) => ({
              questionId: item.id,
              question: item.label
            })),
            answers: apiResponse.data.map((item: any) => ({
              questionId: item.id,
              response: item.response ?? ''
            }))
          };
        } else {
          this.careerData = careerResult;
        }
      }
      
      if (formationsResult) {
        const response = formationsResult as any;
        if (response && response.data && response.data.data) {
          const apiData = response.data.data;
          this.formationsData = apiData.map((item: any, index: number) => ({
            index: index + 1,
            code: item.skillCode || '',
            skillTitle: item.skillTitle || '',
            requiredLevel: item.requiredLevel || '',
            actualLevel: item.actualLevel || '',
            status: item.status || '',
            trainingDemandId: item.id || '',
            eiaNumber: item.eiaNumber || '',
            trainingType: item.trainingType || '',
            priority: item.priority || '',
            demandDate: item.demandDate || '',
            desiredDuration: item.desiredDuration || '',
            budget: item.budget || '',
            demander: item.demander || {},
            beneficiary: item.beneficiary || {},
            createdAt: item.createdAt || ''
          }));
        } else {
          this.formationsData = [];
        }
      }
      
      if (autresFormationsResult) {
        const response = autresFormationsResult as any;
        if (response && response.data && response.data.data) {
          const apiData = response.data.data;
          this.autresFormationsData = apiData;
        } else {
          this.autresFormationsData = [];
        }
      }
    } catch (error) {
      console.error('Erreur lors du chargement des données pour l\'export:', error);
      throw error;
    }
  }

  // Nouvelle méthode pour charger les données de formation de manière asynchrone
  private loadFormationsDataAsync(eiaNumber: string, typeSheet: string): Observable<any> {
    return this.apiVariations.getTrainingDemandsSkillsToDevelop(eiaNumber, typeSheet);
  }

  // Nouvelle méthode pour charger les autres formations de manière asynchrone
  private loadAutresFormationsDataAsync(eiaNumber: string, typeSheet: string): Observable<any> {
    return this.apiVariations.getTrainingDemandsOther(eiaNumber, typeSheet);
  }

  getSectionSelectedScore(section: any): string | null {
    const indicator = (section.indicators || []).find((i: any) => i.selectedScore);
    return indicator?.selectedScore || null;
  }

  getSectionScoreAppreciation(section: any): string | null {
    const indicator = (section.indicators || []).find((i: any) => i.selectedScore);
    if (!indicator) return null;
    const level = (indicator.indicatorLevels || []).find((l: any) => l.score == indicator.selectedScore);
    return level?.scoreAppreciation || null;
  }

  isAgentDataLoaded(): boolean {
    return !!(this.evaluation?.agent?.lastName && this.evaluation?.agent?.firstName);
  }

  isCampaignArray(): boolean {
    return Array.isArray(this.evaluation?.campaign);
  }

  getFirstCampaign(): any {
    return this.evaluation?.campaign && Array.isArray(this.evaluation.campaign) && this.evaluation.campaign.length > 0 
      ? this.evaluation.campaign[0] 
      : null;
  }

  getEvaluationTitle(): string {
    const url = this.router.url;
    const isHalfway = url.includes('/halfway-campaign/');
    const isFinal = url.includes('/final-campaign/');
    const isAuto = url.includes('/auto-evaluation');
    
    // Titre de base selon la campagne
    let baseTitle = '';
    if (isHalfway) {
      baseTitle = "EIA Mi-Parcours";
    } else if (isFinal) {
      baseTitle = "EIA Annuelle";
    } else {
      baseTitle = "EIA";
    }
    
    // Ajouter le type de fiche selon l'onglet actuel
    if (this.currentTypeSheet === 'simulated') {
      return `FICHE DE SIMULATION - ${baseTitle}`;
    } else if (this.currentTypeSheet === 'submitted') {
      return `FICHE D'AUTO-ÉVALUATION - ${baseTitle}`;
    } else if (isAuto) {
      return `FICHE D'AUTO-ÉVALUATION - ${baseTitle}`;
    } else {
      return `FICHE D'ÉVALUATION - ${baseTitle}`;
    }
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return 'N/A';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return 'N/A';
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  }

  resetAllSections() {
    const category = this.evaluation?.categories?.[this.selectedCategoryIndex];
    if (!category?.sections) return;
    for (const section of category.sections) {
      if (section.indicators) {
        for (const indicator of section.indicators) {
          indicator.selectedScore = null;
        }
      }
    }
    this.calculateResults();
  }

  resetCurrentSection() {
    const category = this.evaluation?.categories?.[this.selectedCategoryIndex];
    const section = category?.sections?.[this.selectedSectionIndex];
    if (!section?.indicators) return;
    for (const indicator of section.indicators) {
      indicator.selectedScore = null;
    }
    this.calculateResults();
  }

  saveCurrentSection(modalRef?: any): void {
    // Désactiver la sauvegarde en mode visualisation
    if (this.isViewOnly) {
      return;
    }
    const category = this.evaluation?.categories?.[this.selectedCategoryIndex];
    const section = category?.sections?.[this.selectedSectionIndex];
    if (!section) {
      this.notificationService.error('Aucune section sélectionnée à sauvegarder.');
      this.isSavingSection = false;
      if (modalRef) modalRef.componentInstance.isLoading = false;
      return;
    }
    const evaluatedSheets = (section.indicators || [])
      .filter((indicator: any) => indicator.selectedScore)
      .map((indicator: any) => {
        const selectedLevel = (indicator.indicatorLevels || []).find((level: any) => level.score == indicator.selectedScore);
        return selectedLevel
          ? {
              indicatorId: indicator.indicatorId,
              indicatorLevelId: selectedLevel.id
            }
          : null;
      })
      .filter(Boolean);
    if (evaluatedSheets.length === 0) {
      this.notificationService.error('Aucun indicateur évalué dans cette section.');
      this.isSavingSection = false;
      if (modalRef) modalRef.componentInstance.isLoading = false;
      return;
    }
    // Récupérer les commentaires et recommandations pour cette section (facultatif pour toutes les campagnes)
    let payload: any = {
      eiaNumber: this.getEiaNumber(),
      sheetId: section.sheetId,
      evaluatedSheets,
      evaluationType: this.getEvaluationType()
    };

    // Ajouter commentRecommandation (facultatif)
    const sectionKey = this.getCurrentSectionKey();
    const commentRecommandation = this.sectionCommentsAndRecommendations[sectionKey] || '';
    payload.commentRecommandation = commentRecommandation;

    // Déterminer le typeSheet à utiliser selon le mode actuel
    if (this.getUserRole() === 'n1' && !this.isAutoEvaluation) {
      // Pour N+1, utiliser le typeSheet actuel (normal ou simulated)
      payload.typeSheet = this.currentTypeSheet;
    } else if (this.isAutoEvaluation) {
      // Pour l'auto-évaluation, utiliser 'submitted'
      payload.typeSheet = 'submitted';
    } else {
      // Pour les autres cas, utiliser le typeSheet actuel
      payload.typeSheet = this.currentTypeSheet;
    }
    this.isSavingSection = true;
    if (modalRef) modalRef.componentInstance.isLoading = true;
    this.saveEvaluationSheetUseCase.execute(payload).subscribe({
      next: () => {
        this.notificationService.success('Section sauvegardée avec succès !');
        this.isSavingSection = false;
        if (modalRef) modalRef.close();
        // Rafraîchir les données après sauvegarde
        this.refreshEvaluationData();
      },
      error: () => {
        this.isSavingSection = false;
        if (modalRef) {
          modalRef.componentInstance.isLoading = false;
          modalRef.close();
        }
      }
    });
  }

  // Méthode pour rafraîchir les données d'évaluation après sauvegarde
  private refreshEvaluationData(): void {
    const typeSheet = this.currentTypeSheet || (this.isAutoEvaluation ? 'submitted' : 'normal');
    const eiaNumber = this.getEiaNumber();
    if (eiaNumber) {
      
      this.apiVariations.getEvaluationSheet(eiaNumber, typeSheet).subscribe({
        next: (response) => {
          const newEvaluation = this.mapEvaluationApiResponse(response.data);
          // Remplacer complètement l'évaluation par les nouvelles données
          this.evaluation = newEvaluation;

          // Désactiver le mode acceptation si le statut est déjà "accepted"
          if (this.evaluation.agent_evaluation_status === 'accepted') {
            this.isAcceptanceMode = false;
            
          }
          
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('MyEiaComponent: Erreur lors du rafraîchissement des données:', error);
        }
      });
    }
  }

  // Méthode pour rafraîchir les données et fermer la fiche après validation
  private refreshEvaluationDataAndClose(): void {
    const typeSheet = this.currentTypeSheet || (this.isAutoEvaluation ? 'submitted' : 'normal');
    const eiaNumber = this.getEiaNumber();
    if (eiaNumber) {
      
      this.apiVariations.getEvaluationSheet(eiaNumber, typeSheet).subscribe({
        next: (response) => {
          const newEvaluation = this.mapEvaluationApiResponse(response.data);
          // Remplacer complètement l'évaluation par les nouvelles données
          this.evaluation = newEvaluation;

          // Désactiver le mode acceptation si le statut est déjà "accepted"
          if (this.evaluation.agent_evaluation_status === 'accepted') {
            this.isAcceptanceMode = false;
            
          }
          
          this.cdr.detectChanges();
          
          // Fermer la fiche après le rafraîchissement des données
          this.onClose();
        },
        error: (error) => {
          console.error('MyEiaComponent: Erreur lors du rafraîchissement des données:', error);
          // Fermer la fiche même en cas d'erreur
          this.onClose();
        }
      });
    } else {
      // Si pas d'EIA number, fermer directement
      this.onClose();
    }
  }

  // Méthode pour fermer la fiche
  onClose(): void {
    this.close.emit();
  }

  // Méthode pour vérifier si la zone de commentaire de justification doit être désactivée
  isJustificationCommentDisabled(): boolean {
    // Si pas d'appréciation extrême, désactiver la zone
    return !this.isExtremeAppreciation();
  }

  // Méthode pour vérifier si l'appréciation est extrême
  isExtremeAppreciation(): boolean {
    // Récupérer l'appréciation globale depuis les données de synthèse
    const syntheseData = this.syntheseGlobaleChild?.syntheseData;
    const appreciation = syntheseData?.data?.result?.appreciation;
    
    if (appreciation) {
      return appreciation === 'Insuffisante' || appreciation === 'Exceptionnelle';
    }
    
    // Fallback : vérifier l'appréciation globale de l'évaluation
    const globalAppreciation = this.evaluation?.globalAppreciation;
    if (globalAppreciation) {
      return globalAppreciation === 'Insuffisante' || globalAppreciation === 'Exceptionnelle';
    }
    
    return false;
  }

  // Méthode pour vérifier si le commentaire de justification est renseigné
  isJustificationCommentFilled(): boolean {
    const syntheseData = this.syntheseGlobaleChild?.syntheseData;
    if (!syntheseData?.data) {
      return false;
    }
    
    // Utiliser le bon champ selon le type d'évaluation
    if (this.isAutoEvaluation) {
      const comment = syntheseData.data.submittedJustificationCommentEvaluation;
      return comment && comment.trim().length > 0;
    } else {
      const comment = syntheseData.data.normalJustificationCommentEvaluation;
      return comment && comment.trim().length > 0;
    }
  }

  // Nouvelle méthode pour vérifier si la section "Maitrise du poste" est complètement évaluée
  isMaitriseDuPosteComplete(): boolean {
    const maitriseDuPosteSection = this.findSectionByTitle('Maitrise du poste');
    if (!maitriseDuPosteSection) {
      return true; // Si la section n'existe pas, considérer comme complète
    }
    
    const totalIndicators = maitriseDuPosteSection.indicators?.length || 0;
    const evaluatedIndicators = maitriseDuPosteSection.indicators?.filter((indicator: any) => 
      indicator.selectedScore !== null && indicator.selectedScore !== undefined
    ).length || 0;
    
    return totalIndicators > 0 && evaluatedIndicators === totalIndicators;
  }

  // Nouvelle méthode pour vérifier si la section "Les Valeurs" est complètement évaluée
  isLesValeursComplete(): boolean {
    const lesValeursSection = this.findSectionByTitle('Les Valeurs');
    if (!lesValeursSection) {
      return true; // Si la section n'existe pas, considérer comme complète
    }
    
    const totalIndicators = lesValeursSection.indicators?.length || 0;
    const evaluatedIndicators = lesValeursSection.indicators?.filter((indicator: any) => 
      indicator.selectedScore !== null && indicator.selectedScore !== undefined
    ).length || 0;
    
    return totalIndicators > 0 && evaluatedIndicators === totalIndicators;
  }

  // Nouvelle méthode pour vérifier si les autres sections ont au moins une rubrique évaluée
  areOtherSectionsMinimallyEvaluated(): boolean {
    if (!this.evaluation?.categories) {
      return true;
    }

    for (const category of this.evaluation.categories) {
      if (!category.sections) continue;
      
      for (const section of category.sections) {
        // Ignorer les sections "Maitrise du poste" et "Les Valeurs" (déjà vérifiées)
        if (section.title?.toLowerCase().includes('maitrise du poste') || 
            section.title?.toLowerCase().includes('les valeurs')) {
          continue;
        }
        
        // Ignorer les sections spéciales (Synthese Globale, Formations, etc.)
        if (section.title?.toLowerCase().includes('synthese globale') ||
            section.title?.toLowerCase().includes('formations') ||
            section.title?.toLowerCase().includes('carriere')) {
          continue;
        }
        
        const evaluatedCount = section.indicators?.filter((indicator: any) => 
          indicator.selectedScore !== null && indicator.selectedScore !== undefined
        ).length || 0;
        
        // Si la section a des indicateurs mais aucun n'est évalué, retourner false
        if (section.indicators && section.indicators.length > 0 && evaluatedCount === 0) {
          return false;
        }
      }
    }
    
    return true;
  }

  // Méthode utilitaire pour trouver une section par son titre
  private findSectionByTitle(sectionTitle: string): any {
    if (!this.evaluation?.categories) {
      return null;
    }

    for (const category of this.evaluation.categories) {
      if (!category.sections) continue;
      
      const section = category.sections.find((s: any) => 
        s.title?.toLowerCase().includes(sectionTitle.toLowerCase())
      );
      
      if (section) {
        return section;
      }
    }
    
    return null;
  }

  // Méthode principale pour vérifier si le bouton soumettre doit être désactivé
  isSubmitButtonDisabled(): boolean {
    // Condition existante : commentaire de justification pour appréciations extrêmes
    if (this.isExtremeAppreciation() && !this.isJustificationCommentFilled()) {
      return true;
    }
    
    // Nouvelle condition : section "Maitrise du poste" complètement évaluée
    if (!this.isMaitriseDuPosteComplete()) {
      return true;
    }
    
    // Nouvelle condition : section "Les Valeurs" complètement évaluée
    if (!this.isLesValeursComplete()) {
      return true;
    }
    
    // Nouvelle condition : autres sections avec au moins une rubrique évaluée
    if (!this.areOtherSectionsMinimallyEvaluated()) {
      return true;
    }
    
    return false;
  }

  // Méthode pour obtenir le message d'erreur spécifique
  getSubmitButtonErrorMessage(): string {
    if (this.isExtremeAppreciation() && !this.isJustificationCommentFilled()) {
      return "Le commentaire de justification est obligatoire pour les appréciations extrêmes";
    }
    
    if (!this.isMaitriseDuPosteComplete()) {
      return "Toutes les rubriques de la section 'Maitrise du poste' doivent être évaluées";
    }
    
    if (!this.isLesValeursComplete()) {
      return "Toutes les rubriques de la section 'Les Valeurs' doivent être évaluées";
    }
    
    if (!this.areOtherSectionsMinimallyEvaluated()) {
      return "Au moins une rubrique doit être évaluée dans chaque section";
    }
    
    return "";
  }

  // Méthode pour générer le guide contextuel détaillé
  getDetailedValidationGuide(): string {
    const issues: string[] = [];
    
    // Vérifier le commentaire de justification
    if (this.isExtremeAppreciation() && !this.isJustificationCommentFilled()) {
      issues.push("📝 Commentaire de justification requis (appréciation extrême)");
    }
    
    // Vérifier la section "Maitrise du poste"
    const maitriseSection = this.findSectionByTitle('Maitrise du poste');
    if (maitriseSection) {
      const total = maitriseSection.indicators?.length || 0;
      const evaluated = maitriseSection.indicators?.filter((i: any) => 
        i.selectedScore !== null && i.selectedScore !== undefined
      ).length || 0;
      
      if (evaluated < total) {
        issues.push(`🎯 Maîtrise du poste : ${evaluated}/${total} rubriques évaluées (toutes requises)`);
      }
    }
    
    // Vérifier la section "Les Valeurs"
    const valeursSection = this.findSectionByTitle('Les Valeurs');
    if (valeursSection) {
      const total = valeursSection.indicators?.length || 0;
      const evaluated = valeursSection.indicators?.filter((i: any) => 
        i.selectedScore !== null && i.selectedScore !== undefined
      ).length || 0;
      
      if (evaluated < total) {
        issues.push(`💎 Les Valeurs : ${evaluated}/${total} rubriques évaluées (toutes requises)`);
      }
    }
    
    // Vérifier les autres sections
    const incompleteSections = this.getIncompleteSections();
    if (incompleteSections.length > 0) {
      const sectionDetails = incompleteSections.map(section => 
        `${section.title} : ${section.evaluated}/${section.total} rubriques`
      ).join(', ');
      issues.push(`📋 Sections incomplètes : ${sectionDetails}`);
    }
    
    // Déterminer le texte du bouton selon le contexte
    const buttonText = this.getButtonText();
    
    if (issues.length === 0) {
      return `✅ Toutes les validations sont passées ! Vous pouvez ${buttonText.toLowerCase()}.`;
    }
    
    return `Pour activer le bouton "${buttonText}", il faut :\n\n${issues.join('\n')}`;
  }

  // Méthode pour déterminer le texte du bouton selon le contexte
  private getButtonText(): string {
    const userRole = this.getUserRole();
    const typeSheet = this.typeSheet;
    
    // Pour l'auto-évaluation (typeSheet submitted)
    if (typeSheet === 'submitted') {
      return 'Soumettre la fiche';
    }
    
    // Pour l'évaluation normale par N+1
    if (typeSheet === 'normal' && userRole === 'n1') {
      return 'Valider';
    }
    
    // Pour l'acceptation par l'agent
    if (userRole === 'me' && this.evaluation?.agent_evaluation_status === 'completed') {
      return 'Accepter';
    }
    
    // Pour la validation par N+1 (statut accepted)
    if (userRole === 'n1' && this.evaluation?.agent_evaluation_status === 'accepted') {
      return 'Valider';
    }
    
    // Pour l'approbation par N+2
    if (userRole === 'n2' && this.evaluation?.agent_evaluation_status === 'validated') {
      return 'Approuver';
    }
    
    // Par défaut
    return 'Valider';
  }

  // Méthode pour obtenir les sections incomplètes
  private getIncompleteSections(): Array<{title: string, evaluated: number, total: number}> {
    const incompleteSections: Array<{title: string, evaluated: number, total: number}> = [];
    
    if (!this.evaluation?.categories) {
      return incompleteSections;
    }

    for (const category of this.evaluation.categories) {
      if (!category.sections) continue;
      
      for (const section of category.sections) {
        // Ignorer les sections spéciales
        if (section.title?.toLowerCase().includes('synthese globale') ||
            section.title?.toLowerCase().includes('formations') ||
            section.title?.toLowerCase().includes('carriere')) {
          continue;
        }
        
        // Ignorer les sections déjà vérifiées individuellement
        if (section.title?.toLowerCase().includes('maitrise du poste') || 
            section.title?.toLowerCase().includes('les valeurs')) {
          continue;
        }
        
        const total = section.indicators?.length || 0;
        const evaluated = section.indicators?.filter((indicator: any) => 
          indicator.selectedScore !== null && indicator.selectedScore !== undefined
        ).length || 0;
        
        // Si la section a des indicateurs mais aucun n'est évalué
        if (total > 0 && evaluated === 0) {
          incompleteSections.push({
            title: section.title,
            evaluated,
            total
          });
        }
      }
    }
    
    return incompleteSections;
  }

  // Méthode pour vérifier s'il y a des validations en attente
  hasValidationIssues(): boolean {
    return this.isSubmitButtonDisabled();
  }

  // Méthode pour obtenir le nombre total d'issues
  getValidationIssuesCount(): number {
    let count = 0;
    
    if (this.isExtremeAppreciation() && !this.isJustificationCommentFilled()) {
      count++;
    }
    
    if (!this.isMaitriseDuPosteComplete()) {
      count++;
    }
    
    if (!this.isLesValeursComplete()) {
      count++;
    }
    
    const incompleteSections = this.getIncompleteSections();
    count += incompleteSections.length;
    
    return count;
  }

  // Méthode pour formater le guide de validation avec des balises HTML
  getFormattedValidationGuide(): string {
    const guide = this.getDetailedValidationGuide();
    return guide.replace(/\n/g, '<br>');
  }

  // Méthode pour écouter les changements d'état du composant SyntheseGlobale
  onSyntheseGlobaleStateChange(isDisabled: boolean): void {
    // Cette méthode peut être utilisée pour gérer les changements d'état de la synthèse globale
  }

  // Méthode pour écouter les changements de commentaire de l'agent
  onAgentCommentChange(comment: string): void {
    
    // Forcer la détection de changement pour mettre à jour l'état du bouton Accepter
    this.cdr.detectChanges();
  }

  // Méthodes pour le spinner de progression
  getProgressPercentage(): number {
    if (this.isSubmitButtonDisabled()) {
      // Calculer le pourcentage basé sur les sections complétées
      const totalSections = this.getTotalSectionsCount();
      const completedSections = this.getCompletedSectionsCount();
      
      if (totalSections === 0) return 0;
      return Math.round((completedSections / totalSections) * 100);
    }
    return 100; // 100% si le bouton n'est pas désactivé
  }

  getProgressSpinnerClass(): string {
    const percentage = this.getProgressPercentage();
    
    if (percentage === 100) return 'complete';
    if (percentage >= 70) return 'high';
    if (percentage >= 30) return 'medium';
    return 'low';
  }

  private getTotalSectionsCount(): number {
    if (!this.evaluation?.categories) return 0;
    
    let total = 0;
    this.evaluation.categories.forEach((category: any) => {
      if (category.sections && category.sections.length > 0) {
        total += category.sections.length;
      }
    });
    return total;
  }

  private getCompletedSectionsCount(): number {
    if (!this.evaluation?.categories) return 0;
    
    let completed = 0;
    this.evaluation.categories.forEach((category: any) => {
      if (category.sections && category.sections.length > 0) {
        category.sections.forEach((section: any) => {
          if (this.isSectionComplete(section)) {
            completed++;
          }
        });
      }
    });
    return completed;
  }

  private isSectionComplete(section: any): boolean {
    if (!section.indicators || section.indicators.length === 0) return false;
    
    // Une section est complète si au moins un indicateur a un score sélectionné
    return section.indicators.some((indicator: any) => indicator.selectedScore !== null);
  }

  // Méthode pour naviguer vers l'onglet Synthèse globale
  private navigateToSyntheseGlobale(): void {
    if (!this.evaluation?.categories) return;
    
    // Trouver l'index de l'onglet Synthèse globale
    const syntheseIndex = this.evaluation.categories.findIndex((category: any) => 
      category.title?.toLowerCase().includes('synthese globale')
    );
    
    if (syntheseIndex !== -1) {
      
      this.selectedCategoryIndex = syntheseIndex;
      this.selectedSectionIndex = 0; // Première section de la synthèse globale
    } else {
      console.warn('MyEiaComponent: Onglet Synthèse globale non trouvé');
    }
  }

  // Méthodes pour les commentaires et recommandations
  isHalfwayCampaign(): boolean {
    return this.router.url.includes('/halfway-campaign/');
  }

  isSavoirCategory(): boolean {
    const category = this.evaluation?.categories?.[this.selectedCategoryIndex];
    if (!category) return false;
    
    const categoryTitle = category.title?.toLowerCase() || '';
    // Vérifier si le titre contient "savoir" et l'un des termes suivants
    return categoryTitle.includes('savoir') && (
      categoryTitle.includes('faire') || 
      categoryTitle.includes('être') ||
      categoryTitle.includes('&')
    );
  }

  shouldShowCommentsAndRecommendations(): boolean {
    return this.isSavoirCategory();
  }

  getCurrentSectionKey(): string {
    const category = this.evaluation?.categories?.[this.selectedCategoryIndex];
    const section = category?.sections?.[this.selectedSectionIndex];
    return `${category?.title || ''}_${section?.title || ''}`;
  }

  onCommentAndRecommendationChange(content: string): void {
    const sectionKey = this.getCurrentSectionKey();
    this.sectionCommentsAndRecommendations[sectionKey] = content;
  }

  getCurrentSectionCommentAndRecommendation(): string {
    const sectionKey = this.getCurrentSectionKey();
    return this.sectionCommentsAndRecommendations[sectionKey] || '';
  }

  // Getter pour s'assurer que eiaNumber est toujours disponible
  get eiaNumberForTemplate(): string {
    const eiaNumber = this.getEiaNumber();
    return eiaNumber;
  }

  getGlobalEvaluationSynthesisApiCall() {
    return (params: any) => {
      return this.reportingUseCases.getGlobalEvaluationsSynthesis(params).toPromise();
    };
  }

  getEvaluationType(): 'normal' | 'submitted' | 'simulated' {
    // En mode auto-évaluation, utiliser 'submitted' au lieu de 'normal'
    if (this.isAutoEvaluation) {
      return 'submitted';
    }

    // Si on est en mode simulation, utiliser 'simulated'
    if (this.currentTypeSheet === 'simulated' || this.typeSheet === 'simulated') {
      return 'simulated';
    }

    // Si typeSheet est 'submitted', utiliser 'submitted'
    if (this.typeSheet === 'submitted') {
      return 'submitted';
    }

    // Pour toutes les autres actions, utiliser 'normal'
    return 'normal';
  }

  getCurrentTitle(): string {
    return this.evaluation?.categories?.[this.selectedCategoryIndex]?.title || '';
  }

  isGlobalSynthesisEiaApi(): boolean {
    const currentTitle = this.getCurrentTitle();
    // Normaliser les espaces (remplacer les espaces insécables par des espaces normaux)
    const normalizedCurrentTitle = currentTitle.replace(/\u00A0/g, ' ');
    return normalizedCurrentTitle === 'SYNTHÈSE GLOBALE EIA & API';
  }

}
