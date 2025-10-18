import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ToastManagerService } from '../../../core/services/toast-manager.service';

interface GlobalEvaluationData {
  agent: {
    firstName: string;
    lastName: string;
    email: string;
    employeeId: string;
    positionString: string;
    categoryCode: string;
    classificationCode: string;
    organizationalEntityCode: string;
    directionCode: string;
    seniorityInPosition: string;
    seniorityInCategory: string;
    seniorityInCompany: string;
    age: string;
  };
  eiaEvaluation: {
    result: {
      note: number;
      appreciation: string;
      description: string;
      average: number;
      total: number;
    };
  };
  apiEvaluation: {
    result: {
      note: string;
      appreciation: string;
      description: string;
      average: string;
      total: number;
    };
  };
  globalEvaluation: {
    average: number;
    appreciation: string;
    description: string;
  };
  globalEvaluationSynthesisSheet: string;
  eiaEvaluationSheet: string;
  eiaEvaluationCompleteSheet: string;
}

@Component({
  selector: 'app-global-evaluation-synthesis',
  standalone: true,
  imports: [CommonModule, ButtonModule, CardModule, TableModule],
  templateUrl: './global-evaluation-synthesis.component.html',
  styleUrls: ['./global-evaluation-synthesis.component.scss']
})
export class GlobalEvaluationSynthesisComponent implements OnInit {
  @Input() evaluationType: 'normal' | 'submitted' | 'simulated' = 'normal';
  @Input() apiEvalNumber?: string;
  @Input() eiaNumber?: string;
  @Input() apiCallFunction?: (params: any) => Promise<any>;

  data: GlobalEvaluationData | null = null;
  isLoading = false;

  constructor(private toastManager: ToastManagerService) {}

  ngOnInit() {
    this.loadData();
  }

  async loadData() {
    if (!this.apiCallFunction) {
      console.error('API call function not provided');
      return;
    }

    this.isLoading = true;
    try {
      const params = {
        evaluationType: this.evaluationType,
        ...(this.apiEvalNumber && { apiEvalNumber: this.apiEvalNumber }),
        ...(this.eiaNumber && { eiaNumber: this.eiaNumber })
      };

      const response = await this.apiCallFunction(params);
      this.data = response.data;
    } catch (error) {
      console.error('Error loading global evaluation synthesis:', error);
      this.toastManager.showToast({
        message: 'Erreur lors du chargement de la synthèse globale',
        type: 'error'
      });
    } finally {
      this.isLoading = false;
    }
  }

  downloadSynthesisSheet() {
    if (!this.data?.globalEvaluationSynthesisSheet) {
      this.toastManager.showToast({
        message: 'Aucune fiche de synthèse disponible',
        type: 'error'
      });
      return;
    }

    try {
      // Ouvrir dans un nouvel onglet
      window.open(this.data.globalEvaluationSynthesisSheet, '_blank');
    } catch (error) {
      console.error('Error downloading synthesis sheet:', error);
      this.toastManager.showToast({
        message: 'Erreur lors du téléchargement de la fiche',
        type: 'error'
      });
    }
  }

  downloadEiaEvaluationSheet() {
    if (!this.data?.eiaEvaluationSheet) {
      this.toastManager.showToast({
        message: 'Aucune fiche d\'évaluation EIA disponible',
        type: 'error'
      });
      return;
    }

    try {
      // Ouvrir dans un nouvel onglet
      window.open(this.data.eiaEvaluationSheet, '_blank');
    } catch (error) {
      console.error('Error downloading EIA evaluation sheet:', error);
      this.toastManager.showToast({
        message: 'Erreur lors du téléchargement de la fiche d\'évaluation',
        type: 'error'
      });
    }
  }

  downloadEiaCompleteSheet() {
    if (!this.data?.eiaEvaluationCompleteSheet) {
      this.toastManager.showToast({
        message: 'Aucune fiche complète EIA disponible',
        type: 'error'
      });
      return;
    }

    try {
      // Ouvrir dans un nouvel onglet
      window.open(this.data.eiaEvaluationCompleteSheet, '_blank');
    } catch (error) {
      console.error('Error downloading EIA complete sheet:', error);
      this.toastManager.showToast({
        message: 'Erreur lors du téléchargement de la fiche complète',
        type: 'error'
      });
    }
  }

  getLegendData() {
    return [
      { contribution: 'Insuffisant', range: '≤ 95', appreciation: 'Vont très largement au-delà des objectifs fixés et des missions confiées.' },
      { contribution: 'Normal', range: '[95 ; 110 [', appreciation: 'Vont au-delà des objectifs fixés et des missions confiées.' },
      { contribution: 'Significatif', range: '[110 ; 125 [', appreciation: 'Répondent pleinement à tous les objectifs fixés et aux missions confiées.' },
      { contribution: 'Exceptionnel', range: '≥ 125', appreciation: 'Répondent partiellement aux objectifs fixés et aux missions confiées.' }
    ];
  }

  getContributionClass(contribution: string): string {
    if (!contribution) return '';
    
    const contributionLower = contribution.toLowerCase();

    if (contributionLower.includes('insuffisant')) {
      return 'contribution-insuffisant';
    } else if (contributionLower.includes('normal')) {
      return 'contribution-normal';
    } else if (contributionLower.includes('significatif')) {
      return 'contribution-significatif';
    } else if (contributionLower.includes('exceptionnel')) {
      return 'contribution-exceptionnel';
    }

    return '';
  }
}
