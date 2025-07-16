import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { StorageService } from 'src/app/core/services/storage.service';

@Component({
  selector: 'app-synthese-globale',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './synthese-globale.component.html',
  styleUrls: ['./synthese-globale.component.scss'],
})
export class SyntheseGlobaleComponent implements OnInit {
  @Input() evaluation: any;
  @Input() isViewOnly: boolean = false; // Nouvelle propriété pour le mode visualisation
  @Output() submitButtonStateChange = new EventEmitter<boolean>();
  mode: 'agent-only' | 'all' = 'all';
  activeAccordion: string = 'n1';
  isLoadingSynthese = false;
  syntheseData: any = null;

  constructor(private router: Router, private apiVariationsUseCases: ApiVariationsUseCases, private storageService: StorageService) {}

  ngOnInit(): void {
    const currentRoute = this.router.url;
    const isAgentOnly =
      currentRoute.includes('/halfway-campaign/eia/auto-evaluation') ||
      currentRoute.includes('/final-campaign/eia/auto-evaluation');
    if (isAgentOnly) {
      this.mode = 'agent-only';
      this.activeAccordion = 'agent';
    }
    this.loadGlobalSynthese();
  }

  async loadGlobalSynthese() {
    this.isLoadingSynthese = true;
    const user = await this.storageService.getData('user');
    const eiaNumber = user?.eiaNumber || user?.campaign?.eiaNumber || '';
    const typeSheet = 'submitted';
    if (eiaNumber) {
      this.apiVariationsUseCases.getGlobalSynthese(eiaNumber, typeSheet).subscribe({
        next: (data) => {
          this.syntheseData = data;
          this.isLoadingSynthese = false;
          // Émettre l'état du bouton soumettre
          this.submitButtonStateChange.emit(this.isSubmitButtonDisabled());
        },
        error: () => {
          this.isLoadingSynthese = false;
          // En cas d'erreur, bouton désactivé
          this.submitButtonStateChange.emit(true);
        }
      });
    } else {
      this.isLoadingSynthese = false;
      // Si pas d'eiaNumber, bouton désactivé
      this.submitButtonStateChange.emit(true);
    }
  }

  openAccordion(section: string) {
    this.activeAccordion = this.activeAccordion === section ? '' : section;
  }
  
  isTextareaDisabled(section: string): boolean {
    // En mode visualisation, tout est désactivé
    if (this.isViewOnly) {
      return true;
    }
    
    if (this.mode === 'agent-only' && (section === 'n1' || section === 'n2')) {
      return true;
    }
    return false;
  }

  isFieldDisabled(): boolean {
    // En mode visualisation, tout est désactivé
    if (this.isViewOnly) {
      return true;
    }
    
    return this.mode === 'agent-only';
  }

  getNormalResultNote(): string {
    try {
      const resultData = this.syntheseData?.data?.result;
      
      if (resultData) {
        return resultData.note?.toString() || '0';
      }
      return '0';
    } catch (error) {
      console.error('Erreur lors de la récupération de result.note:', error);
      return '0';
    }
  }

  getNormalResultNbre(): string {
    try {
      const resultData = this.syntheseData?.data?.result;
      
      if (resultData) {
        return resultData.nbre?.toString() || '0';
      }
      return '0';
    } catch (error) {
      console.error('Erreur lors de la récupération de result.nbre:', error);
      return '0';
    }
  }

  // Méthode pour vérifier si les données sont complètes
  hasCompleteData(): boolean {
    const resultData = this.syntheseData?.data?.result;
    
    return !!(resultData && 
              resultData.note && 
              resultData.nbre && 
              resultData.appreciation);
  }

  getAppreciation(): string {
    try {
      const resultData = this.syntheseData?.data?.result;
      
      if (resultData && resultData.appreciation) {
        return resultData.appreciation;
      }
      return 'Non évalué';
    } catch (error) {
      console.error('Erreur lors de la récupération de result.appreciation:', error);
      return 'Non évalué';
    }
  }

  // Nouvelle méthode pour vérifier si l'appréciation est extrême
  isExtremeAppreciation(): boolean {
    const appreciation = this.getAppreciation();
    return appreciation === 'Insuffisante' || appreciation === 'Exceptionnelle';
  }

  // Nouvelle méthode pour vérifier si le commentaire de justification est requis
  isJustificationCommentRequired(): boolean {
    return this.isExtremeAppreciation();
  }

  // Nouvelle méthode pour vérifier si le commentaire de justification est renseigné
  isJustificationCommentFilled(): boolean {
    const comment = this.syntheseData?.data?.submittedJustificationCommentEvaluation;
    return comment && comment.trim().length > 0;
  }

  // Nouvelle méthode pour vérifier si le bouton soumettre doit être désactivé
  isSubmitButtonDisabled(): boolean {
    if (!this.isJustificationCommentRequired()) {
      return false; // Si pas d'appréciation extrême, bouton actif
    }
    return !this.isJustificationCommentFilled(); // Si appréciation extrême, vérifier si commentaire renseigné
  }

  // Nouvelle méthode pour vérifier si les accordéons doivent être visibles
  shouldShowAccordionGroup(): boolean {
    // En mode auto-évaluation, masquer les accordéons
    if (this.mode === 'agent-only') {
      return false;
    }
    
    return true;
  }

  // Nouvelle méthode pour vérifier si la zone de commentaire de justification doit être désactivée
  isJustificationCommentDisabled(): boolean {
    // Si pas d'appréciation extrême, désactiver la zone
    return !this.isExtremeAppreciation();
  }
}
