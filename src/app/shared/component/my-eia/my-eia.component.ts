import { CommonModule, NgFor } from '@angular/common';
import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TooltipModule } from 'primeng/tooltip';
import { EiaCompetencesComponent } from './competences/eia-competences.component';
import { EiaCareerComponent } from './career/eia-career.component';
import { SyntheseGlobaleComponent } from './synthese-globale/synthese-globale.component';
import { Router, ActivatedRoute } from '@angular/router';
import { StorageService } from 'src/app/core/services/storage.service';
import { PdfFicheService } from 'src/app/shared/services/pdf-fiche.service';
import { NotificationService } from 'src/app/core/services/notification.service';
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

interface GState {
  opacity: number;
}

@Component({
  selector: 'app-my-eia',
  templateUrl: './my-eia.component.html',
  styleUrls: ['./my-eia.component.scss'],
  imports: [FormsModule, NgFor, CommonModule, TooltipModule, EiaCompetencesComponent, EiaCareerComponent, ModalConfirmComponent, SyntheseGlobaleComponent, DateFrPipe, EvaluationAcceptanceModalComponent],
  standalone: true,
  providers: [
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
    { provide: EVALUATION_REPOSITORY, useClass: EvaluationRepositoryImpl },
    { provide: CAREER_REPOSITORY, useClass: CareerRepositoryImpl },
    { provide: COMPETENCES_REPOSITORY, useClass: CompetencesRepositoryImpl },
    SaveEvaluationSheetUseCase,
    CareerEvaluationUseCase,
    CompetenceEvaluationUseCase
  ],
})
export class MyEiaComponent implements OnInit {
  @Input() evaluation: any;
  @Input() isViewOnly: boolean = false; // Nouvelle propriété pour le mode visualisation
  @Input() typeSheet: string = 'normal'; // Propriété pour déterminer le type de fiche
  @Output() close = new EventEmitter<void>(); // Output pour fermer la fiche
  
  // Propriété pour gérer le typeSheet actuel (pour les onglets)
  currentTypeSheet: string = 'normal';
  @ViewChild(EiaCompetencesComponent) competencesChild?: EiaCompetencesComponent;
  @ViewChild(EiaCareerComponent) careerChild?: EiaCareerComponent;
  @ViewChild(ModalConfirmComponent) confirmDialogChild?: ModalConfirmComponent;
  @ViewChild(SyntheseGlobaleComponent) syntheseGlobaleChild?: SyntheseGlobaleComponent;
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
  confirmDialogType: 'save' | 'submit' | 'validate' | 'career' | 'synthese' | 'competences' = 'save';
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
    competences: {
      title: 'Confirmation',
      message: 'Êtes-vous sûr de vouloir enregistrer les compétences requises ?',
      confirmText: 'Oui, enregistrer',
      cancelText: 'Annuler',
      icon: 'pi pi-save'
    }
  };
  careerAllFilled = false;
  careerData: any = null;
  competencesData: EvaluationSkill[] = [];
  isAutoEvaluation = false;
  isExportingPdf = false;
  isLoadingCareerData = false;
  isLoadingCompetencesData = false;
  isSavingCompetences = false;
  isSavingCareer = false;
  isSavingSection = false;
  isSubmittingEvaluation = false;
  isValidatingEvaluation = false;
  userEiaNumber: string = '';

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private storageService: StorageService,
    private pdfFicheService: PdfFicheService,
    private notificationService: NotificationService,
    private http: HttpClient,
    private modalService: NgbModal,
    private apiVariations: ApiVariationsUseCases,
    private saveEvaluationSheetUseCase: SaveEvaluationSheetUseCase,
    private careerEvaluationUseCase: CareerEvaluationUseCase,
    private competenceEvaluationUseCase: CompetenceEvaluationUseCase
  ) {}

  async ngOnInit() {
    // Initialiser le typeSheet actuel
    this.currentTypeSheet = this.typeSheet;
    
    // Détecter le mode auto-évaluation en premier
    const currentRoute = this.router.url;
    this.isAutoEvaluation = currentRoute.includes('/auto-evaluation');
    
    // En mode auto-évaluation, récupérer l'eiaNumber depuis l'utilisateur connecté
    if (this.isAutoEvaluation) {
      console.log('MyEiaComponent: Mode auto-évaluation détecté');
      const user = await this.storageService.getData('user');
      this.userEiaNumber = user?.eiaNumber || user?.campaign?.eiaNumber || '';
      console.log('MyEiaComponent: eiaNumber récupéré depuis utilisateur connecté:', this.userEiaNumber);
      
      // En mode auto-évaluation, forcer le typeSheet à 'submitted'
      this.typeSheet = 'submitted';
      this.currentTypeSheet = 'submitted';
      
              if (this.userEiaNumber) {
          console.log('MyEiaComponent: Appel API getEvaluationSheet pour auto-évaluation avec eiaNumber:', this.userEiaNumber, 'typeSheet:', this.typeSheet);
          this.apiVariations.getEvaluationSheet(this.userEiaNumber, this.typeSheet).subscribe({
          next: (response: any) => {
            console.log('MyEiaComponent: Données auto-évaluation chargées via getEvaluationSheet:', response);
            this.evaluation = this.mapEvaluationApiResponse(response.data);
            
            // Charger les données de compétences et carrière après avoir reçu l'évaluation
            this.loadCompetencesData();
            this.loadCareerData();
          },
          error: (error: any) => {
            console.error('MyEiaComponent: Erreur lors du chargement auto-évaluation:', error);
          }
        });
      } else {
        console.error('MyEiaComponent: Aucun eiaNumber trouvé pour l\'auto-évaluation');
      }
      return;
    }
    
    // Mode normal (pas auto-évaluation) : vérifier s'il y a des données stockées depuis ActionResolver
    const selectedEiaRow = localStorage.getItem('selectedEiaRow');
    console.log('MyEiaComponent: selectedEiaRow:', selectedEiaRow);
    if (selectedEiaRow) {
      try {
        const rowData = JSON.parse(selectedEiaRow);
        console.log('MyEiaComponent: Récupération des données stockées:', rowData);
        
        // Récupérer l'eiaNumber depuis les données stockées
        const eiaNumber = rowData.eiaNumber || rowData.campaign?.eiaNumber || rowData.agent?.eiaNumber;
        if (eiaNumber) {
          this.userEiaNumber = eiaNumber;
          console.log('MyEiaComponent: eiaNumber récupéré depuis localStorage:', eiaNumber);
          
          // Si on a reçu une évaluation en input, l'utiliser mais s'assurer que l'eiaNumber est correct
          if (this.evaluation) {
            console.log('MyEiaComponent: Using provided evaluation data, isViewOnly:', this.isViewOnly);
            // S'assurer que l'eiaNumber est disponible pour les opérations futures
            this.evaluation.eiaNumber = this.evaluation.eiaNumber || eiaNumber;
            this.evaluation.campaign = this.evaluation.campaign || {};
            this.evaluation.campaign.eiaNumber = this.evaluation.campaign.eiaNumber || eiaNumber;
            
                          // Récupérer les propriétés isSimulated et isSubmitted depuis les données stockées
              this.evaluation.isSimulated = rowData.isSimulated || false;
              this.evaluation.isSubmitted = rowData.isSubmitted || false;
              console.log('MyEiaComponent: Propriétés récupérées - isSimulated:', this.evaluation.isSimulated, 'isSubmitted:', this.evaluation.isSubmitted);
              
              // Sauvegarder ces propriétés dans le storage pour la persistance
              this.saveTypeSheetProperties();
              
              // Nettoyer les données stockées
              localStorage.removeItem('selectedEiaRow');
            return;
          }
          
          // Sinon, charger les données avec le typeSheet actuel
          this.apiVariations.getEvaluationSheet(eiaNumber, this.currentTypeSheet).subscribe({
            next: (response: any) => {
              console.log('MyEiaComponent: Données chargées depuis ActionResolver:', response);
              this.evaluation = this.mapEvaluationApiResponse(response.data);
              
              // Récupérer les propriétés isSimulated et isSubmitted depuis les données stockées
              this.evaluation.isSimulated = rowData.isSimulated || false;
              this.evaluation.isSubmitted = rowData.isSubmitted || false;
              console.log('MyEiaComponent: Propriétés récupérées - isSimulated:', this.evaluation.isSimulated, 'isSubmitted:', this.evaluation.isSubmitted);
              
              // Sauvegarder ces propriétés dans le storage pour la persistance
              this.saveTypeSheetProperties();
              
              // Nettoyer les données stockées
              localStorage.removeItem('selectedEiaRow');
            },
            error: (error: any) => {
              console.error('MyEiaComponent: Erreur lors du chargement depuis ActionResolver:', error);
              localStorage.removeItem('selectedEiaRow');
            }
          });
          return;
        }
      } catch (error) {
        console.error('MyEiaComponent: Erreur lors du parsing des données stockées:', error);
        localStorage.removeItem('selectedEiaRow');
      }
    }
    
    // Si on a reçu une évaluation en input (mode normal), l'utiliser
    if (this.evaluation) {
      console.log('MyEiaComponent: Using provided evaluation data, isViewOnly:', this.isViewOnly);
      // Récupérer l'eiaNumber depuis l'évaluation fournie
      this.userEiaNumber = this.evaluation.eiaNumber || 
                          this.evaluation.campaign?.eiaNumber || 
                          this.evaluation.agent?.eiaNumber || '';
      return;
    }
    
    // Sinon, charger les données automatiquement (mode autonome normal)
    const typeSheet = this.typeSheet || 'normal';
    this.currentTypeSheet = typeSheet;
    
    const user = await this.storageService.getData('user');
    this.userEiaNumber = user?.eiaNumber || user?.campaign?.eiaNumber || '';
    if (this.userEiaNumber) {
      this.apiVariations.getEvaluationSheet(this.userEiaNumber, typeSheet).subscribe({
        next: (response: any) => {
          this.evaluation = this.mapEvaluationApiResponse(response.data);
          // Déterminer les propriétés isSimulated et isSubmitted basées sur l'URL et le typeSheet
          this.determineTypeSheetProperties();
        },
        error: (error: any) => {
          console.error('MyEiaComponent: Erreur lors du chargement automatique:', error);
        }
      });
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
    
    console.log('MyEiaComponent: determineTypeSheetProperties - typeSheetFromUrl:', typeSheetFromUrl, 'currentTypeSheet:', currentTypeSheet);
    
    // Essayer d'abord de récupérer depuis le storage
    const storageKey = `eia_properties_${this.userEiaNumber}`;
    const storedProperties = localStorage.getItem(storageKey);
    
    if (storedProperties) {
      try {
        const properties = JSON.parse(storedProperties);
        this.evaluation.isSimulated = properties.isSimulated || false;
        this.evaluation.isSubmitted = properties.isSubmitted || false;
        console.log('MyEiaComponent: Propriétés récupérées depuis storage - isSimulated:', this.evaluation.isSimulated, 'isSubmitted:', this.evaluation.isSubmitted);
        return;
      } catch (error) {
        console.error('Erreur lors du parsing des propriétés stockées:', error);
      }
    }
    
    // Si pas de données en storage, déterminer basées sur le typeSheet
    if (currentTypeSheet === 'simulated' || typeSheetFromUrl === 'simulated') {
      this.evaluation.isSimulated = true;
      this.evaluation.isSubmitted = false;
    } else if (currentTypeSheet === 'submitted' || typeSheetFromUrl === 'submitted') {
      this.evaluation.isSimulated = false;
      this.evaluation.isSubmitted = true;
    } else {
      // Pour le typeSheet 'normal', vérifier si on peut avoir accès aux autres types
      this.evaluation.isSimulated = false;
      this.evaluation.isSubmitted = false;
      
      // Si on a des données de localStorage persistantes, les utiliser
      const selectedEiaRow = localStorage.getItem('selectedEiaRow');
      if (selectedEiaRow) {
        try {
          const rowData = JSON.parse(selectedEiaRow);
          this.evaluation.isSimulated = rowData.isSimulated || false;
          this.evaluation.isSubmitted = rowData.isSubmitted || false;
        } catch (error) {
          console.error('Erreur lors du parsing des données persistantes:', error);
        }
      }
    }
    
    // Sauvegarder les propriétés déterminées dans le storage
    this.saveTypeSheetProperties();
    
    console.log('MyEiaComponent: Propriétés déterminées - isSimulated:', this.evaluation.isSimulated, 'isSubmitted:', this.evaluation.isSubmitted);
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
    console.log('MyEiaComponent: Propriétés sauvegardées dans storage:', properties);
  }

  // Méthode pour mettre à jour les propriétés isSimulated et isSubmitted lors du changement de typeSheet
  private updateTypeSheetProperties(newTypeSheet: string): void {
    if (!this.evaluation) return;
    
    console.log('MyEiaComponent: updateTypeSheetProperties - newTypeSheet:', newTypeSheet);
    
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
    
    console.log('MyEiaComponent: Propriétés mises à jour - isSimulated:', this.evaluation.isSimulated, 'isSubmitted:', this.evaluation.isSubmitted);
  }

  // Méthode pour switcher entre les typeSheet
  switchTypeSheet(newTypeSheet: string) {
    if (this.isViewOnly) return;
    
    console.log('Switching to typeSheet:', newTypeSheet);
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
    
    console.log('Using eiaNumber for switchTypeSheet:', eiaNumber);
    
    if (eiaNumber) {
      // Afficher un indicateur de chargement
      this.isLoadingCompetencesData = true;
      this.isLoadingCareerData = true;
      
      this.apiVariations.getEvaluationSheetByType(eiaNumber, newTypeSheet).subscribe({
        next: (response: any) => {
          console.log('API Response for typeSheet', newTypeSheet, ':', response);
          
          if (response && response.data) {
            this.evaluation = this.mapEvaluationApiResponse(response.data);
            this.selectedCategoryIndex = 0;
            this.selectedSectionIndex = 0;
            
            // Mettre à jour les propriétés isSimulated et isSubmitted selon le nouveau typeSheet
            this.updateTypeSheetProperties(newTypeSheet);
            
            // Recharger les données de compétences et carrière pour le nouveau typeSheet
            this.loadCompetencesData();
            this.loadCareerData();
            
            this.notificationService.success(`Fiche ${newTypeSheet} chargée avec succès`);
          } else {
            console.error('Réponse API invalide:', response);
            this.notificationService.error('Erreur: données invalides reçues');
          }
        },
        error: (error: any) => {
          console.error('Erreur lors du chargement du typeSheet:', newTypeSheet, error);
          this.notificationService.error(`Erreur lors du chargement de la fiche ${newTypeSheet}`);
          this.isLoadingCompetencesData = false;
          this.isLoadingCareerData = false;
        }
      });
    } else {
      console.error('Aucun eiaNumber trouvé pour charger le typeSheet');
      this.notificationService.error('Impossible de charger la fiche: eiaNumber manquant');
    }
  }

  private mapEvaluationApiResponse(apiData: any): any {
    if (!apiData) return {};
    console.log('API Data received:', apiData);
    const categories = (apiData.workbooks || []).map((workbook: any) => {
      console.log('Processing workbook:', workbook.title, workbook);
      return {
        title: workbook.title,
        category_result: workbook.workbookResult?.note,
        category_max_score: workbook.workbookMaxScore,
        appreciation: workbook.workbookResult?.appreciation || workbook.workbookAppreciation,
        sections: (workbook.sheets || []).map((sheet: any) => ({
          sheetId: sheet.sheetId,
          title: sheet.title,
          section_result: sheet.result?.note,
          section_max_score: sheet.result?.nbre ? sheet.result?.nbre * 150 : undefined,
          appreciation: sheet.appreciation,
          indicators: (sheet.indicators || []).map((indicator: any) => ({
            ...indicator,
            selectedScore: indicator.selectedScore ? parseFloat(indicator.selectedScore) : null
          }))
        }))
      };
    });
    console.log('Mapped categories:', categories);
    const mappedData = {
      agent: apiData.agent,
      campaign: apiData.campaign,
      globalScored: apiData.globalResult?.note,
      globalMaxScore: apiData.globalMaxScore,
      globalAppreciation: apiData.globalAppreciation,
      agent_evaluation_status: apiData.agentEvaluationStatus,
      // Récupérer les propriétés isSimulated et isSubmitted depuis l'API
      isSimulated: apiData.isSimulated || false,
      isSubmitted: apiData.isSubmitted || false,
      categories
    };
    console.log('Mapped evaluation data with isSimulated:', mappedData.isSimulated, 'isSubmitted:', mappedData.isSubmitted);
    return mappedData;
  }


  selectCategory(index: number) {
    this.selectedCategoryIndex = index;
    this.selectedSectionIndex = 0;
    
    // Réinitialiser l'index de section si la nouvelle catégorie n'a pas de sections
    const category = this.evaluation?.categories?.[index];
    if (!category?.sections || category.sections.length === 0) {
      this.selectedSectionIndex = 0;
    }

    // Charger automatiquement les données de carrière si on sélectionne la catégorie CARRIERES
    if (category?.title === 'CARRIERES') {
      this.loadCareerData();
    }
    // Charger automatiquement les données de compétences si on sélectionne la catégorie COMPETENCES REQUISES
    if (category?.title === 'COMPETENCES REQUISES') {
      this.loadCompetencesData();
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
    
    if (category?.category_result && category?.category_max_score) {
      // Si on a les données API, utiliser note / nbre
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
    // Si on a une appréciation de la catégorie de l'API, l'utiliser (après enregistrement)
    if (category?.appreciation) {
      return this.translateAppreciation(category.appreciation);
    }
    // Sinon afficher "Pas évalué" (avant enregistrement)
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
        this.notificationService.success('Fiche d\'évaluation soumise avec succès !');
        this.isSubmittingEvaluation = false;
        if (modalRef) modalRef.close();
      },
      error: (error: any) => {
        console.error('Erreur lors de la soumission de la fiche d\'évaluation:', error);
        this.isSubmittingEvaluation = false;
        if (modalRef) modalRef.componentInstance.isLoading = false;
      }
    });
  }

  validateEvaluation(modalRef?: any): void {
    // Désactiver la validation en mode visualisation
    if (this.isViewOnly) {
      return;
    }
    
    const payload = {
      eiaNumber: this.evaluation?.eiaNumber || this.evaluation?.campaign?.eiaNumber || this.userEiaNumber,
      normalJustificationCommentEvaluation: this.syntheseGlobaleChild?.syntheseData?.data?.normalJustificationCommentEvaluation || '',
      mobilityProposal: this.syntheseGlobaleChild?.syntheseData?.data?.mobilityProposal || false,
      mobilityComment: this.syntheseGlobaleChild?.syntheseData?.data?.mobilityComment || '',
      managerComment: this.syntheseGlobaleChild?.syntheseData?.data?.nPlusOne?.comment || ''
    };

    console.info(payload)

    this.apiVariations.completeEvaluation(payload).subscribe({
      next: (response: any) => {
        this.notificationService.success('Fiche d\'évaluation validée avec succès !');
        this.isValidatingEvaluation = false;
        if (modalRef) modalRef.close();
        this.onClose();
      },
      error: (error: any) => {
        console.error('Erreur lors de la validation de la fiche d\'évaluation:', error);
        this.isValidatingEvaluation = false;
        if (modalRef) modalRef.componentInstance.isLoading = false;
      }
    });
  }

  // Méthode pour l'acceptation par l'agent (statut "completed")
  acceptEvaluation(): void {
    if (this.isViewOnly) {
      return;
    }

    // Ouvrir le modal d'évaluation
    this.openAcceptanceModal();
  }

  // Méthode pour la validation par N+1 (statut "accepted")
  validateByN1(): void {
    if (this.isViewOnly) {
      return;
    }

    const payload = {
      eiaNumber: this.evaluation?.eiaNumber || this.evaluation?.campaign?.eiaNumber || this.userEiaNumber
    };

    this.apiVariations.validateEvaluation(payload).subscribe({
      next: (response: any) => {
        this.notificationService.success('Fiche d\'évaluation validée par N+1 avec succès !');
        this.onClose();
      },
      error: (error: any) => {
        console.error('Erreur lors de la validation par N+1:', error);
        this.notificationService.error('Erreur lors de la validation par N+1');
      }
    });
  }

  // Méthode pour l'approbation par N+2 (statut "validated")
  approveByN2(): void {
    if (this.isViewOnly) {
      return;
    }

    const payload = {
      eiaNumber: this.evaluation?.eiaNumber || this.evaluation?.campaign?.eiaNumber || this.userEiaNumber,
      approvedComment: this.syntheseGlobaleChild?.syntheseData?.data?.nPlusTwo?.comment || ''
    };

    this.apiVariations.approveEvaluation(payload).subscribe({
      next: (response: any) => {
        this.notificationService.success('Fiche d\'évaluation approuvée par N+2 avec succès !');
        this.onClose();
      },
      error: (error: any) => {
        console.error('Erreur lors de l\'approbation par N+2:', error);
        this.notificationService.error('Erreur lors de l\'approbation par N+2');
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
      const payload = {
        eiaNumber: eiaNumber,
        acceptedComment: evaluationData.comment,
        evaluationRatingByAgent: evaluationData.agentRating,
        evaluationRatingByManager: evaluationData.managerRating
      };

      this.apiVariations.acceptEvaluation(payload).subscribe({
        next: (response: any) => {
          this.notificationService.success('Fiche d\'évaluation acceptée avec succès !');
          modalRef.close();
          this.onClose();
        },
        error: (error: any) => {
          console.error('Erreur lors de l\'acceptation:', error);
          this.notificationService.error('Erreur lors de l\'acceptation');
          modalRef.componentInstance.isLoading = false;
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
    if (path.includes('/employee/me')) return 'me';
    if (path.includes('/employee/n1')) return 'n1';
    if (path.includes('/employee/n2')) return 'n2';
    if (path.includes('/api-variations/sir-objectives')) return 'sir';
    if (path.includes('/employee/all-my-collaborators')) return 'all-my-collaborators';
    return 'n1'; // fallback
  }

  // Méthode pour récupérer l'eiaNumber de manière robuste
  private getEiaNumber(): string {
    // En mode auto-évaluation, prioriser l'utilisateur connecté
    if (this.isAutoEvaluation) {
      console.log('getEiaNumber() - Mode auto-évaluation, utilisateur connecté prioritaire');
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
        console.log('getEiaNumber() - Récupéré depuis les paramètres de route:', eiaNumber);
      }
    }
    
    // Si toujours pas trouvé, essayer depuis l'URL
    if (!eiaNumber) {
      const urlParts = this.router.url.split('/');
      const eiaNumberIndex = urlParts.findIndex(part => part.includes('EIA-'));
      if (eiaNumberIndex !== -1) {
        eiaNumber = urlParts[eiaNumberIndex];
        console.log('getEiaNumber() - Récupéré depuis l\'URL:', eiaNumber);
      }
    }
    
    console.log('getEiaNumber() returned:', eiaNumber);
    return eiaNumber || '';
  }

  // Méthode pour déterminer l'evaluationType basé sur le currentTypeSheet
  private getEvaluationType(): string {
    let evaluationType = 'normal';
    if (this.currentTypeSheet === 'submitted') {
      evaluationType = 'submitted';
    } else if (this.currentTypeSheet === 'simulated') {
      evaluationType = 'simulated';
    }
    console.log('getEvaluationType() returned:', evaluationType, 'for currentTypeSheet:', this.currentTypeSheet);
    return evaluationType;
  }

  onCompetenceSelectionChange(allSelected: boolean) {
    this.competencesAllSelected = allSelected;
  }

  openConfirmDialog(type: 'save' | 'submit' | 'validate' | 'career' | 'synthese' | 'competences' = 'save') {
    if (this.isViewOnly) {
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

        
    console.log('Loading career data for eiaNumber:', eiaNumber, 'typeSheet:', typeSheet);
        
    if (eiaNumber) {
      this.isLoadingCareerData = true;
      this.careerEvaluationUseCase.getCareerEvaluation(eiaNumber, typeSheet).subscribe({
        next: (response) => {
          console.log('Career data loaded:', response);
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
    
    console.log('Loading competences data for eiaNumber:', eiaNumber, 'typeSheet:', typeSheet);
    
    if (eiaNumber) {
      this.isLoadingCompetencesData = true;
      this.competenceEvaluationUseCase.getEvaluationSkills(eiaNumber, typeSheet).subscribe({
        next: (response) => {
          console.log('Competences data loaded:', response);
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

  saveCareer(modalRef?: any) {
    // Désactiver la sauvegarde en mode visualisation
    if (this.isViewOnly) {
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
      },
      error: (error) => {
        console.error('Erreur lors de la sauvegarde de l\'évaluation de carrière:', error);
        this.isSavingCareer = false;
        if (modalRef) modalRef.componentInstance.isLoading = false;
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
      },
      error: (error) => {
        console.error('Erreur lors de la sauvegarde de l\'évaluation des compétences:', error);
        this.isSavingCompetences = false;
        if (modalRef) modalRef.componentInstance.isLoading = false;
      }
    });
  }

  calculateSyntheseGlobale() {
    if (this.syntheseGlobaleChild) {
      this.syntheseGlobaleChild.loadGlobalSynthese();
    }
  }

  async exportSynthesePdf() {
    this.isExportingPdf = true;
    try {
      // Utiliser les données de synthèse globale au lieu des données d'évaluation
      const syntheseData = this.syntheseGlobaleChild?.syntheseData?.data;
      if (!syntheseData) {
        this.notificationService.error('Aucune donnée de synthèse disponible pour l\'export.');
        return;
      }
      
      await this.pdfFicheService.generateSynthesePdf(syntheseData);
      this.notificationService.success('PDF généré avec succès !');
    } catch (error) {
      console.error('Erreur lors de la génération du PDF:', error);
      this.notificationService.error('Erreur lors de la génération du PDF. Veuillez réessayer.');
    } finally {
      this.isExportingPdf = false;
    }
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
    const payload = {
      eiaNumber: this.getEiaNumber(),
      sheetId: section.sheetId,
      evaluatedSheets,
      evaluationType: this.getEvaluationType()
    };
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
        if (modalRef) modalRef.componentInstance.isLoading = false;
      }
    });
  }

  // Méthode pour rafraîchir les données d'évaluation après sauvegarde
  private refreshEvaluationData(): void {
    const typeSheet = this.currentTypeSheet || 'normal';
    const eiaNumber = this.getEiaNumber();
    if (eiaNumber) {
      this.apiVariations.getEvaluationSheet(eiaNumber, typeSheet).subscribe(response => {
        this.evaluation = this.mapEvaluationApiResponse(response.data);
      });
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
    const comment = syntheseData?.data?.submittedJustificationCommentEvaluation;
    return comment && comment.trim().length > 0;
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
}
