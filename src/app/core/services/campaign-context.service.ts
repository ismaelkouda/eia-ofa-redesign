import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CampaignContextService {
  private activeCampaignIdSubject = new BehaviorSubject<string | null>(null);
  public activeCampaignId$ = this.activeCampaignIdSubject.asObservable();

  constructor() {
    // Récupérer l'ID depuis le localStorage au démarrage
    const storedId = localStorage.getItem('activeCampaignId');
    if (storedId) {
      this.setActiveCampaignId(storedId);
    }
  }

  setActiveCampaignId(campaignId: string): void {
    this.activeCampaignIdSubject.next(campaignId);
    localStorage.setItem('activeCampaignId', campaignId);
  }

  getActiveCampaignId(): string | null {
    return this.activeCampaignIdSubject.value;
  }

  clearActiveCampaignId(): void {
    console.log('🗑️ CampaignContextService: Effacement de l\'ID de campagne');
    console.log('🗑️ CampaignContextService: Ancien ID:', this.activeCampaignIdSubject.value);
    console.log('🗑️ CampaignContextService: Stack trace:', new Error().stack);
    
    this.activeCampaignIdSubject.next(null);
    localStorage.removeItem('activeCampaignId');
    
    console.log('🗑️ CampaignContextService: ID effacé avec succès');
  }

  // Méthode pour vérifier si une campagne est active
  hasActiveCampaign(): boolean {
    return !!this.getActiveCampaignId();
  }
}
