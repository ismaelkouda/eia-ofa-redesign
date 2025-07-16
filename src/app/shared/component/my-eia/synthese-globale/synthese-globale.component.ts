import { Component, Input, OnInit } from '@angular/core';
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
        },
        error: () => {
          this.isLoadingSynthese = false;
        }
      });
    } else {
      this.isLoadingSynthese = false;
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
}
