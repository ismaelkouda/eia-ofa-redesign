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
    const isViewOnlyFromUrl = this.route.snapshot.queryParams['isViewOnly'] === 'true';
    const statusFromUrl = this.route.snapshot.queryParams['status'];
    const isSimulatedFromUrl = this.route.snapshot.queryParams['isSimulated'] === 'true';
    const isSubmittedFromUrl = this.route.snapshot.queryParams['isSubmitted'] === 'true';

    console.log('🔍 EiaViewFinalComponent Debug:');
    console.log('- EIA Number:', eiaNumber);
    console.log('- Type Sheet:', typeSheet);
    console.log('- Is View Only from URL:', isViewOnlyFromUrl);
    console.log('- Status from URL:', statusFromUrl);
    console.log('- Is Simulated from URL:', isSimulatedFromUrl);
    console.log('- Is Submitted from URL:', isSubmittedFromUrl);
    console.log('- Current URL:', window.location.href);

    if (eiaNumber) {
      this.isLoading = true;

      this.apiVariations.getEvaluationSheet(eiaNumber, typeSheet).subscribe({
        next: (response) => {

          const mappedEvaluation = this.mapEvaluationApiResponse(response.data);
          // Si isViewOnly=true dans l'URL, forcer le mode visualisation
          mappedEvaluation.isViewOnly = isViewOnlyFromUrl;
          mappedEvaluation.typeSheet = typeSheet;
          
          // Mettre à jour les propriétés depuis l'URL
          mappedEvaluation.isSimulated = isSimulatedFromUrl;
          mappedEvaluation.isSubmitted = isSubmittedFromUrl;
          
          // Déterminer le mode acceptation basé sur le statut et l'URL
          // Le mode acceptation est activé quand on vient de l'action "Accepter" (status=completed)
          const isAcceptanceMode = statusFromUrl === 'completed' && typeSheet === 'normal' && !isViewOnlyFromUrl;
          mappedEvaluation.isAcceptanceMode = isAcceptanceMode;
          
          console.log('🔍 Mode Acceptation Debug:');
          console.log('- statusFromUrl === "completed":', statusFromUrl === 'completed');
          console.log('- typeSheet === "normal":', typeSheet === 'normal');
          console.log('- !isViewOnlyFromUrl:', !isViewOnlyFromUrl);
          console.log('- isAcceptanceMode calculé:', isAcceptanceMode);
          console.log('- mappedEvaluation.isAcceptanceMode:', mappedEvaluation.isAcceptanceMode);
          
          // Si on est en mode acceptation, permettre la modification des champs de carrière
          if (isAcceptanceMode) {
            mappedEvaluation.isViewOnly = false; // Permettre la modification en mode acceptation
          }
          
          this.evaluation = mappedEvaluation;
          
          // Mettre à jour le titre selon le mode
          const modeText = isAcceptanceMode ? 'Acceptation' : (isViewOnlyFromUrl ? 'Visualisation' : 'Évaluation');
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