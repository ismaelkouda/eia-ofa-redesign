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
import { Router, NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-auto-evaluation-eia-halfway',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule, MyEiaComponent
  ],
  providers: [
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
  ],
  templateUrl: './auto-evaluation.component.html',
  styleUrl: './auto-evaluation.component.scss',
})
export class AutoEvaluationEiaComponent implements OnInit, OnDestroy {
  evaluations: any[] = [];
  selectedEvaluation: any = null;
  isLoading = false;
  private subscription: Subscription;
  private dataSubscription: Subscription;
  private isDataLoading = false;

  constructor(
    private title: Title,
    private apiVariations: ApiVariationsUseCases,
    private notificationService: NotificationService,
    @Inject(API_BASE_URL) private apiBaseUrl: string,
    private router: Router
  ) {
    this.title.setTitle(
      'EIA Auto-Evaluation Mi-Parcours - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.',
    );
  }

  ngOnInit() {
    console.log('AutoEvaluationEiaComponent ngOnInit called');
    this.loadData();
    
    this.subscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd && event.url.includes('/halfway-campaign/eia/auto-evaluation')) {
        console.log('Navigation detected to EIA Halfway auto-evaluation page, reloading data');
        this.loadData();
      }
    });
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
  }

  onVoir(evaluation: any) {
    this.selectedEvaluation = evaluation;
  }

  onCloseEia() {
    this.selectedEvaluation = null;
  }

  private loadData() {
    console.log('loadData method called for Halfway Campaign auto-evaluation');
    
    // Éviter les appels multiples
    if (this.isDataLoading) {
      console.log('Data already loading, skipping...');
      return;
    }
    
    this.isDataLoading = true;
    this.isLoading = true;
    
    // Annuler la souscription précédente si elle existe
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    
    this.dataSubscription = this.apiVariations.getMyEia().subscribe({
      next: (response) => {
        this.evaluations = response?.data || [];
        
        // Si nous avons des évaluations, sélectionner la première par défaut
        if (this.evaluations.length > 0) {
          this.selectedEvaluation = this.evaluations[0];
        }
        
        this.isLoading = false;
        this.isDataLoading = false;
        console.log('Data loaded successfully for Halfway Campaign auto-evaluation, evaluations count:', this.evaluations.length);
      },
      error: (error) => {
        console.error('Erreur API EIA Mi-Parcours auto-evaluation:', error);
        this.notificationService.error('Erreur lors du chargement des données EIA Mi-Parcours auto-evaluation');
        this.evaluations = [];
        this.selectedEvaluation = null;
        this.isLoading = false;
        this.isDataLoading = false;
      }
    });
  }
} 