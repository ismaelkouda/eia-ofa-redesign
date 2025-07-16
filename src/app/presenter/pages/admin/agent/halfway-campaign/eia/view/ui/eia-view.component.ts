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
    this.title.setTitle(
      'Visualisation Fiche EIA Mi-Parcours - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.',
    );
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
    console.log('EiaViewHalfwayComponent: Close button clicked - redirecting to halfway campaign');
    this.router.navigate(['/halfway-campaign/eia/me']);
  }

  private loadEvaluationData() {
    const eiaNumber = this.route.snapshot.params['eiaNumber'];
    const typeSheet = 'normal';
    
    console.log('EiaViewHalfwayComponent: Loading evaluation data for HALFWAY campaign');
    console.log('EiaViewHalfwayComponent: eiaNumber:', eiaNumber, 'typeSheet:', typeSheet);
    
    if (eiaNumber) {
      this.isLoading = true;
      console.log('EiaViewHalfwayComponent: Calling getEvaluationSheet API for HALFWAY campaign');
      
      this.apiVariations.getEvaluationSheet(eiaNumber, typeSheet).subscribe({
        next: (response) => {
          console.log('EiaViewHalfwayComponent: API response received for HALFWAY campaign:', response);
          const mappedEvaluation = this.mapEvaluationApiResponse(response.data);
          mappedEvaluation.isViewOnly = true;
          this.evaluation = mappedEvaluation;
          this.isLoading = false;
          console.log('EiaViewHalfwayComponent: Evaluation loaded successfully for HALFWAY campaign');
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