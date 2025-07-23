import { Component, OnInit, OnDestroy, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';
import { MyEiaComponent } from 'src/app/shared/component/my-eia/my-eia.component';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { NotificationService } from '@core/services/notification.service';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { Subscription } from 'rxjs';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-eia-view-halfway',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule, 
    MyEiaComponent
  ],
  providers: [
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
  ],
  templateUrl: './eia-view.component.html',
  styleUrl: './eia-view.component.scss',
})
export class EiaViewHalfwayComponent implements OnInit, OnDestroy {
  evaluation: any = null;
  isLoading = false;
  isAcceptanceMode = false; // Nouvelle propriété pour le mode acceptation
  private subscription: Subscription;

  constructor(
    private title: Title,
    private apiVariations: ApiVariationsUseCases,
    private notificationService: NotificationService,
    @Inject(API_BASE_URL) private apiBaseUrl: string,
    private router: Router,
    private route: ActivatedRoute
  ) {
    console.log('EiaViewHalfwayComponent: Constructor called');
    // Le titre sera mis à jour dans loadEvaluationData selon le mode
  }

  ngOnInit() {
    console.log('EiaViewHalfwayComponent: ngOnInit called');
    this.loadEvaluationData();
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  onClose() {
    console.log('EiaViewHalfwayComponent: Close button clicked - going back');
    // Utiliser l'historique de navigation pour revenir à la page précédente
    window.history.back();
  }

  private loadEvaluationData() {
    const eiaNumber = this.route.snapshot.params['eiaNumber'];
    const typeSheet = this.route.snapshot.queryParams['typeSheet'] || 'normal';
    
    // Détecter le mode acceptation
    this.isAcceptanceMode = typeSheet === 'normal' && this.getUserRole() === 'me';
    
    console.log('EiaViewHalfwayComponent: Loading evaluation data for HALFWAY campaign');
    console.log('EiaViewHalfwayComponent: eiaNumber:', eiaNumber, 'typeSheet:', typeSheet);
    console.log('EiaViewHalfwayComponent: isAcceptanceMode:', this.isAcceptanceMode);
    
    if (eiaNumber) {
      this.isLoading = true;
      console.log('EiaViewHalfwayComponent: Calling getEvaluationSheet API for HALFWAY campaign');
      
      this.apiVariations.getEvaluationSheet(eiaNumber, typeSheet).subscribe({
        next: (response) => {
          console.log('EiaViewHalfwayComponent: API response received for HALFWAY campaign:', response);
          const mappedEvaluation = this.mapEvaluationApiResponse(response.data);
          
          // En mode acceptation, forcer le mode visualisation
          if (this.isAcceptanceMode) {
            mappedEvaluation.isViewOnly = true;
            console.log('EiaViewHalfwayComponent: Mode acceptation détecté, forçage du mode visualisation');
          } else {
            // Déterminer le mode selon le typeSheet
            // Si typeSheet est 'normal' ou 'simulated', c'est un mode évaluation (pas en visualisation)
            const isViewOnly = !this.isEvaluationMode();
            mappedEvaluation.isViewOnly = isViewOnly;
          }
          
          mappedEvaluation.typeSheet = typeSheet;
          // S'assurer que l'eiaNumber de l'URL est bien inclus
          mappedEvaluation.eiaNumber = mappedEvaluation.eiaNumber || eiaNumber;
          if (mappedEvaluation.campaign) {
            mappedEvaluation.campaign.eiaNumber = mappedEvaluation.campaign.eiaNumber || eiaNumber;
          }
          this.evaluation = mappedEvaluation;
          
          // En mode acceptation, ajouter un flag pour indiquer au composant MyEiaComponent
          // qu'il doit naviguer vers la synthèse globale
          if (this.isAcceptanceMode) {
            mappedEvaluation.shouldNavigateToSynthese = true;
            console.log('EiaViewHalfwayComponent: Flag shouldNavigateToSynthese ajouté');
          }
          
          // Mettre à jour le titre selon le mode
          const isEvaluationMode = this.isEvaluationMode();
          const modeText = isEvaluationMode ? 'Évaluation' : 'Visualisation';
          this.title.setTitle(
            `${modeText} Fiche EIA Mi-Parcours - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.`
          );
          
          this.isLoading = false;
          console.log('EiaViewHalfwayComponent: Evaluation loaded successfully for HALFWAY campaign, isViewOnly:', mappedEvaluation.isViewOnly);
        },
        error: (error) => {
          console.error('EiaViewHalfwayComponent: Error loading evaluation for HALFWAY campaign:', error);
          this.notificationService.error('Erreur lors de la récupération de la fiche d\'évaluation Mi-Parcours');
          this.isLoading = false;
        }
      });
    } else {
      this.notificationService.error('Numéro EIA non trouvé');
    }
  }

  private isEvaluationMode(): boolean {
    // Vérifier si on est sur une route d'évaluation
    const currentPath = window.location.pathname;
    const isEvaluationRoute = currentPath.includes('/evaluation/');
    
    // Si on a un typeSheet 'normal' ou 'simulated' dans les query params, c'est un mode évaluation
    const typeSheet = this.route.snapshot.queryParams['typeSheet'];
    const hasEvaluationTypeSheet = typeSheet === 'normal' || typeSheet === 'simulated';
    
    // Vérifier si isViewOnly est explicitement défini dans les query params
    const isViewOnly = this.route.snapshot.queryParams['isViewOnly'];
    const isExplicitlyViewOnly = isViewOnly === 'true';
    
    // Vérifier le statut depuis l'URL ET depuis l'évaluation pour forcer le mode view-only
    const statusFromUrl = this.route.snapshot.queryParams['status'];
    const statusFromEvaluation = this.evaluation?.agent_evaluation_status;
    const status = statusFromUrl || statusFromEvaluation;
    const shouldForceViewOnly = status === 'accepted' || status === 'validated' || status === 'approved';
    
    console.log('EiaViewHalfwayComponent: isEvaluationMode debug:', {
      currentPath,
      isEvaluationRoute,
      typeSheet,
      hasEvaluationTypeSheet,
      isViewOnly,
      isExplicitlyViewOnly,
      statusFromUrl,
      statusFromEvaluation,
      status,
      shouldForceViewOnly,
      result: (isEvaluationRoute || hasEvaluationTypeSheet) && !isExplicitlyViewOnly && !shouldForceViewOnly
    });
    
    // PRIORITÉ 1: Si isViewOnly est explicitement 'true', forcer le mode visualisation
    if (isExplicitlyViewOnly) {
      return false; // Mode visualisation
    }
    
    // PRIORITÉ 2: Si le statut force le mode view-only, forcer le mode visualisation (même avec typeSheet=normal)
    if (shouldForceViewOnly) {
      return false; // Mode visualisation
    }
    
    // PRIORITÉ 3: Sinon, utiliser la logique normale
    return isEvaluationRoute || hasEvaluationTypeSheet;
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
      eiaNumber: apiData.eiaNumber || apiData.campaign?.eiaNumber || apiData.agent?.eiaNumber,
      agent: apiData.agent,
      campaign: apiData.campaign,
      globalScored: apiData.global_result?.note,
      globalMaxScore: apiData.global_max_score,
      globalAppreciation: apiData.global_appreciation,
      agent_evaluation_status: apiData.agent_evaluation_status,
      categories
    };
  }

  // Méthode pour déterminer le rôle de l'utilisateur
  private getUserRole(): 'n1' | 'n2' | 'me' | 'all-my-collaborators' | 'sir' {
    const path = window.location.pathname;
    if (path.includes('/employee/me')) return 'me';
    if (path.includes('/employee/n1')) return 'n1';
    if (path.includes('/employee/n2')) return 'n2';
    if (path.includes('/api-variations/sir-objectives')) return 'sir';
    if (path.includes('/employee/all-my-collaborators')) return 'all-my-collaborators';
    if (path.includes('/eia/me')) return 'me';
    return 'n1'; // fallback
  }


} 