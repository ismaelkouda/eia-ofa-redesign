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

interface GState {
  opacity: number;
}

@Component({
  selector: 'app-my-eia',
  templateUrl: './my-eia.component.html',
  styleUrls: ['./my-eia.component.scss'],
  imports: [FormsModule, NgFor, CommonModule, TooltipModule, EiaCompetencesComponent, EiaCareerComponent, ModalConfirmComponent, SyntheseGlobaleComponent],
  standalone: true,
  providers: [
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
    { provide: EVALUATION_REPOSITORY, useClass: EvaluationRepositoryImpl },
    SaveEvaluationSheetUseCase
  ],
})
export class MyEiaComponent implements OnInit {
  @Input() evaluation: any;
  @ViewChild(EiaCompetencesComponent) competencesChild?: EiaCompetencesComponent;
  @ViewChild(EiaCareerComponent) careerChild?: EiaCareerComponent;
  @ViewChild(ModalConfirmComponent) confirmDialogChild?: ModalConfirmComponent;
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
  confirmDialogType: 'save' | 'submit' | 'validate' | 'career' | 'synthese' = 'save';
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
    }
  };
  careerAllFilled = false;
  careerData: any = null;
  isAutoEvaluation = false;
  isExportingPdf = false;
  typeSheet = 'submitted'; // Paramétrable selon le contexte

  constructor(
    private router: Router,
    private storageService: StorageService,
    private pdfFicheService: PdfFicheService,
    private notificationService: NotificationService,
    private http: HttpClient,
    private modalService: NgbModal,
    private apiVariations: ApiVariationsUseCases,
    private saveEvaluationSheetUseCase: SaveEvaluationSheetUseCase
  ) {}

  async ngOnInit() {
    // Détermination du typeSheet (auto-évaluation ou normal)
    const currentRoute = this.router.url;
    this.isAutoEvaluation = currentRoute.includes('/auto-evaluation');
    const typeSheet = this.isAutoEvaluation ? 'submitted' : 'normal';
    // Récupération de l'employeeId (depuis l'utilisateur connecté)
    const user = await this.storageService.getData('user');
    const employeeId = user?.employeeId || user?.id || user?.matricule;
    if (employeeId) {
      this.apiVariations.getEvaluationSheet(employeeId, typeSheet).subscribe(response => {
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
        title: sheet.title,
        section_result: sheet.result?.note,
        section_max_score: sheet.result?.nbre ? sheet.result?.nbre * 150 : undefined,
        appreciation: sheet.appreciation,
        indicators: sheet.indicators || []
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
    const evaluationType = this.isAutoEvaluation ? 'submitted' : 'normal';
    const eiaNumber = this.evaluation?.eiaNumber || this.evaluation?.campaign?.eiaNumber || '';
    // Pour chaque section (sheet) évaluée
    (this.evaluation?.categories || []).forEach((category: any) => {
      (category.sections || []).forEach((section: any) => {
        // On ne sauvegarde que si au moins un indicateur est évalué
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
        if (evaluatedSheets.length > 0) {
          const payload = {
            eiaNumber,
            sheetId: section.sheetId,
            evaluatedSheets,
            evaluationType
          };
          this.saveEvaluationSheetUseCase.execute(payload).subscribe({
            next: () => {
              this.notificationService.success('Section sauvegardée avec succès !');
            },
            error: () => {
              this.notificationService.error('Erreur lors de la sauvegarde de la section.');
            }
          });
        }
      });
    });
  }

  submitEvaluation(): void {
    console.log('Soumission de la fiche d\'évaluation');
    // TODO: Implémenter la logique de soumission
    // - Validation des données
    // - Appel API pour soumettre
    // - Gestion des erreurs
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

  openConfirmDialog(type: 'save' | 'submit' | 'validate' | 'career' | 'synthese' = 'save') {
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

    modalRef.result.then(() => {
      this.onConfirmSave();
    }).catch(() => {
      this.onCancelSave();
    });
  }

  onConfirmSave() {
    this.showConfirmDialog = false;
    switch (this.confirmDialogType) {
      case 'save':
        this.saveEvaluation();
        break;
      case 'submit':
        this.submitEvaluation();
        break;
      case 'validate':
        this.validateEvaluation();
        break;
      case 'career':
        this.saveCareer();
        break;
      case 'synthese':
        this.saveSyntheseGlobale();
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
    // TODO: Appeler le usecase pour récupérer les données carrière
  }

  saveCareer() {
    console.log('Carrière enregistrée :', this.careerData);
  }

  saveSyntheseGlobale() {
    // Logique de sauvegarde synthèse globale (à compléter selon besoin)
    console.log('Synthèse globale enregistrée');
  }

  calculateSyntheseGlobale() {
    // Logique de recalcul synthèse globale (à compléter selon besoin)
    console.log('Recalcul synthèse globale');
  }

  async exportSynthesePdf() {
    this.isExportingPdf = true;
    try {
      await this.pdfFicheService.generateSynthesePdf(this.evaluation);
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
}
