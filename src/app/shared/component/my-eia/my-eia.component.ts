import { CommonModule, NgFor } from '@angular/common';
import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TooltipModule } from 'primeng/tooltip';
import { EiaCompetencesComponent } from './competences/eia-competences.component';
import { EiaCareerComponent } from './career/eia-career.component';
import { SyntheseGlobaleComponent } from './synthese-globale/synthese-globale.component';
import { Router } from '@angular/router';
import { StorageService } from 'src/app/core/services/storage.service';
import { PdfFicheService } from 'src/app/shared/services/pdf-fiche.service';
import { NotificationService } from 'src/app/core/services/notification.service';
import { HttpClient } from '@angular/common/http';
import { ModalConfirmComponent } from '@components/modals/confirm/modal-confirm.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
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
  imports: [FormsModule, NgFor, CommonModule, TooltipModule, EiaCompetencesComponent, EiaCareerComponent, ModalConfirmComponent, SyntheseGlobaleComponent, DateFrPipe],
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
      title: 'Confirmation de validation',
      message: 'Êtes-vous sûr de vouloir valider cette fiche d\'évaluation ? Cette action ne peut pas être annulée.',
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
  typeSheet = 'submitted';
  isSavingCompetences = false;
  isSavingCareer = false;
  isSavingSection = false;
  isSubmittingEvaluation = false;
  userEiaNumber: string = '';

  constructor(
    private router: Router,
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
    const currentRoute = this.router.url;
    this.isAutoEvaluation = currentRoute.includes('/auto-evaluation');
    const typeSheet = this.isAutoEvaluation ? 'submitted' : 'normal';
    const user = await this.storageService.getData('user');
    this.userEiaNumber = user?.eiaNumber || user?.campaign?.eiaNumber || '';
    if (this.userEiaNumber) {
      this.apiVariations.getEvaluationSheet(this.userEiaNumber, typeSheet).subscribe(response => {
        this.evaluation = this.mapEvaluationApiResponse(response.data);
      });
    }
  }

  private mapEvaluationApiResponse(apiData: any): any {
    if (!apiData) return {};
    const categories = (apiData.workbooks || []).map((workbook: any) => ({
      title: workbook.title,
      category_result: workbook.workbook_result?.note,
      category_max_score: workbook.workbook_max_score,
      appreciation: workbook.workbook_appreciation,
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
    }));
    return {
      agent: apiData.agent,
      campaign: apiData.campaign,
      globalScored: apiData.global_result?.note,
      globalMaxScore: apiData.global_max_score,
      globalAppreciation: apiData.global_appreciation,
      agent_evaluation_status: apiData.agent_evaluation_status,
      categories
    };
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
    indicator.selectedScore = score;
    this.calculateResults();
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
      .flatMap((section: any) => section.blocks)
      .filter((block: any) => block.selectedScore !== null);
  
    const scored = totalSelected.reduce((sum: number, block: any) => sum + (block.selectedScore || 0), 0);
    const maxScore = totalSelected.length * 150;
  
    return `${scored} / ${maxScore || 150}`;
  }
  

  getAppreciation(result: number | null, max: number | null): string {
    if (result === null || max === null || max === 0) {
      return 'Non évalué';
    }
    
    const pourcentage = (result / max) * 100;
  
    if (pourcentage >= 85) {
      return 'Exceptionnelle';
    } else if (pourcentage >= 70) {
      return 'Significative';
    } else if (pourcentage >= 50) {
      return 'Normale / Conforme';
    } else {
      return 'Insuffisante';
    }
  }
  

  getAppreciationBadgeClass(result: number, max: number): string {
    if (result === null || max === null || max === 0) {
      return 'badge-insuffisante';
    }
    const percentage = (result / max) * 100;
  
    if (percentage >= 85) {
      return 'badge-exceptionnelle';
    } else if (percentage >= 70) {
      return 'badge-significative';
    } else if (percentage >= 50) {
      return 'badge-normale';
    } else {
      return 'badge-insuffisante';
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
    this.saveCurrentSection();
  }

  submitEvaluation(modalRef?: any): void {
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

  validateEvaluation(): void {
    console.log('Validation de la fiche d\'évaluation');
    // TODO: Implémenter la logique de validation
    // - Vérification des scores
    // - Appel API pour valider
    // - Gestion des erreurs
  }

  onCompetenceSelectionChange(allSelected: boolean) {
    this.competencesAllSelected = allSelected;
  }

  openConfirmDialog(type: 'save' | 'submit' | 'validate' | 'career' | 'synthese' | 'competences' = 'save') {
    console.warn('[DEBUG] openConfirmDialog type:', type);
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
    modalRef.componentInstance.confirmAction.subscribe(() => {
      this.onConfirmSave(modalRef);
    });
    // Annulation : garde le dismiss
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
        this.validateEvaluation();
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
    const eiaNumber = this.userEiaNumber;
    const typeSheet = this.isAutoEvaluation ? 'submitted' : 'normal';
        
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
    const eiaNumber = this.userEiaNumber;
    const typeSheet = this.isAutoEvaluation ? 'submitted' : 'normal';
    
    console.info(this.evaluation);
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

  saveCareer(modalRef?: any) {
    if (!this.careerData || !this.careerData.answers) {
      this.notificationService.error('Aucune donnée de carrière à sauvegarder.');
      this.isSavingCareer = false;
      if (modalRef) modalRef.componentInstance.isLoading = false;
      return;
    }

    const eiaNumber = this.evaluation?.eiaNumber || this.evaluation?.campaign?.eiaNumber || '';
    const evaluationType = this.isAutoEvaluation ? 'submitted' : 'normal';
    
    const payload: CareerEvaluationPayload = {
      eiaNumber,
      evaluationType,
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
    if (!this.competencesData || this.competencesData.length === 0) {
      this.notificationService.error('Aucune donnée de compétences à sauvegarder.');
      this.isSavingCompetences = false;
      if (modalRef) modalRef.componentInstance.isLoading = false;
      return;
    }

    const eiaNumber = this.evaluation?.eiaNumber || this.evaluation?.campaign?.eiaNumber || '';
    const evaluationType = this.isAutoEvaluation ? 'submitted' : 'normal';
    
    const payload: CompetenceEvaluationPayload = {
      eiaNumber,
      evaluationType,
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
    if (isHalfway) {
      return isAuto
        ? "Fiche d'auto-évaluation EIA Mi-Parcours"
        : "Fiche d'évaluation EIA Mi-Parcours";
    }
    if (isFinal) {
      return isAuto
        ? "Fiche d'auto-évaluation EIA Annuelle"
        : "Fiche d'évaluation EIA Annuelle";
    }
    return "FICHE D'ÉVALUATION";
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
    const evaluationType = this.isAutoEvaluation ? 'submitted' : 'normal';
    const payload = {
      eiaNumber: this.userEiaNumber,
      sheetId: section.sheetId,
      evaluatedSheets,
      evaluationType
    };
    this.isSavingSection = true;
    if (modalRef) modalRef.componentInstance.isLoading = true;
    this.saveEvaluationSheetUseCase.execute(payload).subscribe({
      next: () => {
        this.notificationService.success('Section sauvegardée avec succès !');
        this.isSavingSection = false;
        if (modalRef) modalRef.close();
      },
      error: () => {
        this.isSavingSection = false;
        if (modalRef) modalRef.componentInstance.isLoading = false;
      }
    });
  }
}
