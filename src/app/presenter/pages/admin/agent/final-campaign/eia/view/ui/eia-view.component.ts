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
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-eia-view-final',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule, 
    MyEiaComponent
  ],
  providers: [
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
    { provide: API_BASE_URL, useValue: environment.apiBaseUrl },
  ],
  templateUrl: './eia-view.component.html',
  styleUrl: './eia-view.component.scss',
})
export class EiaViewFinalComponent implements OnInit, OnDestroy {
  evaluation: any = null;
  isLoading = false;
  private subscription: Subscription;

  constructor(
    private title: Title,
    private apiVariations: ApiVariationsUseCases,
    private notificationService: NotificationService,
    @Inject(API_BASE_URL) private apiBaseUrl: string,
    private router: Router,
    private route: ActivatedRoute
  ) {

    // Le titre sera mis à jour dans loadEvaluationData selon le mode
  }

  ngOnInit() {

    this.loadEvaluationData();
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  onClose() {

    // Utiliser l'historique de navigation pour revenir à la page précédente
    window.history.back();
  }

  private loadEvaluationData() {
    const eiaNumber = this.route.snapshot.params['eiaNumber'];
    const typeSheet = this.route.snapshot.queryParams['typeSheet'] || 'normal';
    const isViewOnly = this.route.snapshot.queryParams['isViewOnly'];

    console.log('🔍 EiaViewFinalComponent Debug:');
    console.log('- EIA Number:', eiaNumber);
    console.log('- Type Sheet:', typeSheet);
    console.log('- Is View Only:', isViewOnly);
    console.log('- Current URL:', window.location.href);

    if (eiaNumber) {
      this.isLoading = true;

      this.apiVariations.getEvaluationSheet(eiaNumber, typeSheet).subscribe({
        next: (response) => {

          const mappedEvaluation = this.mapEvaluationApiResponse(response.data);
          // Déterminer le mode selon le typeSheet
          // Si typeSheet est 'normal' ou 'simulated', c'est un mode évaluation (pas en visualisation)
          const isViewOnly = !this.isEvaluationMode();
          mappedEvaluation.isViewOnly = isViewOnly;
          mappedEvaluation.typeSheet = typeSheet;
          this.evaluation = mappedEvaluation;
          
          // Mettre à jour le titre selon le mode
          const isEvaluationMode = this.isEvaluationMode();
          const modeText = isEvaluationMode ? 'Évaluation' : 'Visualisation';
          this.title.setTitle(
            `${modeText} Fiche EIA Finale - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.`
          );
          
          this.isLoading = false;

        },
        error: (error) => {
          console.error('EiaViewFinalComponent: Error loading evaluation for FINAL campaign:', error);
          this.notificationService.error('Erreur lors de la récupération de la fiche d\'évaluation Finale');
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

    console.log('🔍 isEvaluationMode Debug:');
    console.log('- Current Path:', currentPath);
    console.log('- Is Evaluation Route:', isEvaluationRoute);
    console.log('- Type Sheet:', typeSheet);
    console.log('- Has Evaluation Type Sheet:', hasEvaluationTypeSheet);
    console.log('- Is View Only:', isViewOnly);
    console.log('- Is Explicitly View Only:', isExplicitlyViewOnly);
    console.log('- Status From URL:', statusFromUrl);
    console.log('- Status From Evaluation:', statusFromEvaluation);
    console.log('- Should Force View Only:', shouldForceViewOnly);

    // PRIORITÉ 1: Si isViewOnly est explicitement 'true', forcer le mode visualisation
    if (isExplicitlyViewOnly) {
      console.log('✅ Mode visualisation forcé par isViewOnly=true');
      return false; // Mode visualisation
    }
    
    // PRIORITÉ 2: Si le statut force le mode view-only, forcer le mode visualisation (même avec typeSheet=normal)
    if (shouldForceViewOnly) {
      console.log('✅ Mode visualisation forcé par statut');
      return false; // Mode visualisation
    }
    
    // PRIORITÉ 3: Sinon, utiliser la logique normale
    const result = isEvaluationRoute || hasEvaluationTypeSheet;
    console.log('✅ Mode évaluation déterminé:', result);
    return result;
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
} 