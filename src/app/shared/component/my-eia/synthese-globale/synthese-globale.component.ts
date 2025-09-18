import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { StorageService } from 'src/app/core/services/storage.service';

@Component({
  selector: 'app-synthese-globale',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './synthese-globale.component.html',
  styleUrls: ['./synthese-globale.component.scss'],
})
export class SyntheseGlobaleComponent implements OnInit {
  @Input() evaluation: any;
  @Input() isViewOnly: boolean = false; // Nouvelle propriété pour le mode visualisation
  @Input() typeSheet: string = 'normal'; // Propriété pour déterminer le type de fiche
  @Input() isAcceptanceMode: boolean = false; // Nouvelle propriété pour le mode acceptation
  @Output() submitButtonStateChange = new EventEmitter<boolean>();
  @Output() agentCommentChange = new EventEmitter<string>();
  mode: 'agent-only' | 'all' = 'all';
  activeAccordion: string = 'n1';
  isLoadingSynthese = false;
  syntheseData: any = null;
  
  // Propriété pour gérer le modèle du commentaire de justification
  get justificationCommentModel(): string {
    return this.getJustificationComment();
  }
  
  set justificationCommentModel(value: string) {
    this.setJustificationComment(value);
  }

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
    
    // En mode acceptation, ouvrir automatiquement l'accordion agent
    if (this.isAcceptanceMode) {
      this.activeAccordion = 'agent';
      console.log('SyntheseGlobale: Mode acceptation détecté, ouverture de l\'accordion agent');
    }
    
    // Pour N+2 avec statut "validated", ouvrir automatiquement l'accordion N+2
    const userRole = this.getUserRole();
    const status = this.evaluation?.agent_evaluation_status;
    if (userRole === 'n2' && status === 'validated') {
      this.activeAccordion = 'n2';
      console.log('SyntheseGlobale: N+2 avec statut validated détecté, ouverture de l\'accordion n2');
    }
    
    // Pour le statut "approved", ne pas ouvrir automatiquement d'accordion (mode consultation)
    if (status === 'approved') {
      this.activeAccordion = '';
      console.log('SyntheseGlobale: Statut approved détecté, aucun accordion ouvert automatiquement');
    }
    
    // Détecter le mode auto-évaluation et ajuster le typeSheet si nécessaire
    if (isAgentOnly && !this.typeSheet) {
      this.typeSheet = 'submitted';
    }
    
    this.loadGlobalSynthese();
  }

  // Méthode pour déterminer le rôle de l'utilisateur
  getUserRole(): 'n1' | 'n2' | 'me' | 'all-my-collaborators' | 'sir' {
    const path = window.location.pathname;
    if (path.includes('/employee/me')) return 'me';
    if (path.includes('/employee/n1')) return 'n1';
    if (path.includes('/employee/n2')) return 'n2';
    if (path.includes('/api-variations/sir-objectives')) return 'sir';
    if (path.includes('/employee/all-my-collaborators')) return 'all-my-collaborators';
    return 'n1'; // fallback
  }

  // Méthode pour vérifier si une zone de commentaire doit être activée selon le rôle et statut
  isCommentZoneEnabled(zone: 'agent' | 'n1' | 'n2'): boolean {
    // En mode acceptation, seul le commentaire agent est activé
    if (this.isAcceptanceMode) {
      return zone === 'agent';
    }
    
    const userRole = this.getUserRole();
    const status = this.evaluation?.agent_evaluation_status;
    
    // Si le statut est "approved", aucune zone de commentaire n'est activée
    if (status === 'approved') {
      return false;
    }
    
    switch (zone) {
      case 'agent':
        // Agent peut commenter seulement si statut "completed" (pas "accepted")
        return userRole === 'me' && status === 'completed' && !this.isViewOnly;
      
      case 'n1':
        // N+1 peut commenter en mode normal ou si statut "accepted" ou "validated"
        return userRole === 'n1' && (this.typeSheet === 'normal' || status === 'accepted' || status === 'validated') && !this.isViewOnly;
      
      case 'n2':
        // N+2 peut commenter si statut "validated" même en mode view-only
        return userRole === 'n2' && status === 'validated';
      
      default:
        return false;
    }
  }

  // Méthode pour obtenir le placeholder selon le rôle et statut
  getCommentPlaceholder(zone: 'agent' | 'n1' | 'n2'): string {
    const userRole = this.getUserRole();
    const status = this.evaluation?.agent_evaluation_status;
    
    switch (zone) {
      case 'agent':
        if (status === 'completed') {
          return 'Commentaire d\'acceptation de l\'évaluation...';
        } else if (status === 'accepted') {
          return 'Commentaire de consultation...';
        } else if (status === 'approved') {
          return 'Commentaire de consultation (lecture seule)...';
        }
        break;
      
      case 'n1':
        if (this.typeSheet === 'normal') {
          return 'Commentaire de validation de l\'évaluation...';
        } else if (status === 'accepted') {
          return 'Commentaire de validation de l\'évaluation...';
        } else if (status === 'validated') {
          return 'Commentaire de consultation...';
        } else if (status === 'approved') {
          return 'Commentaire de consultation (lecture seule)...';
        }
        break;
      
      case 'n2':
        if (status === 'validated') {
          return 'Commentaire d\'approbation de l\'évaluation...';
        } else if (status === 'approved') {
          return 'Commentaire de consultation (lecture seule)...';
        }
        break;
    }
    
    return 'Commentaire...';
  }

  async loadGlobalSynthese() {
    this.isLoadingSynthese = true;
    
    let eiaNumber = '';
    
    // En mode auto-évaluation, récupérer depuis l'utilisateur connecté
    if (this.mode === 'agent-only') {
      console.log('SyntheseGlobale - loadGlobalSynthese - Mode auto-évaluation, récupération depuis utilisateur connecté');
      const user = await this.storageService.getData('user');
      eiaNumber = user?.eiaNumber || user?.campaign?.eiaNumber || '';
      console.log('SyntheseGlobale - loadGlobalSynthese - eiaNumber depuis utilisateur connecté:', eiaNumber);
    } else {
      // Utiliser la méthode robuste pour récupérer l'eiaNumber
      eiaNumber = this.getEiaNumber();
    }
    
    console.log('SyntheseGlobale - loadGlobalSynthese - eiaNumber:', eiaNumber, 'evaluation:', this.evaluation);
    console.log('SyntheseGlobale - loadGlobalSynthese - typeSheet:', this.typeSheet);
    
    // Utiliser le typeSheet passé en input ou 'submitted' par défaut
    const typeSheet = this.typeSheet || 'submitted';
    console.log('SyntheseGlobale - loadGlobalSynthese - typeSheet final:', typeSheet);
    if (eiaNumber) {
      console.log('SyntheseGlobale - loadGlobalSynthese - Appel API avec eiaNumber:', eiaNumber, 'typeSheet:', typeSheet);
      this.apiVariationsUseCases.getGlobalSynthese(eiaNumber, typeSheet).subscribe({
        next: (data) => {
          this.syntheseData = data;
          // Initialiser les objets de commentaires s'ils n'existent pas
          this.initializeCommentObjects();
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

  // Méthode pour initialiser les objets de commentaires s'ils n'existent pas
  private initializeCommentObjects() {
    if (!this.syntheseData?.data) {
      this.syntheseData = { data: {} };
    }
    
    if (!this.syntheseData.data.nPlusOne) {
      this.syntheseData.data.nPlusOne = { comment: '' };
    }
    
    if (!this.syntheseData.data.agent) {
      this.syntheseData.data.agent = { comment: '' };
    }
    
    if (!this.syntheseData.data.nPlusTwo) {
      this.syntheseData.data.nPlusTwo = { comment: '' };
    }
    
    // Initialiser les propriétés pour ngModel
    if (!this.syntheseData.data.mobilityComment) {
      this.syntheseData.data.mobilityComment = '';
    }
    
    // Initialiser les propriétés de commentaire de justification selon le type d'évaluation
    if (this.isAutoEvaluationMode()) {
      if (!this.syntheseData.data.submittedJustificationCommentEvaluation) {
        this.syntheseData.data.submittedJustificationCommentEvaluation = '';
      }
    } else {
      if (!this.syntheseData.data.normalJustificationCommentEvaluation) {
        this.syntheseData.data.normalJustificationCommentEvaluation = '';
      }
    }
  }

  // Méthode pour notifier le changement de commentaire de l'agent
  onAgentCommentChange() {
    const agentComment = this.syntheseData?.data?.agent?.comment || '';
    this.agentCommentChange.emit(agentComment);
  }
  
  isTextareaDisabled(section: string): boolean {
    // En mode acceptation, seul le commentaire agent est activé
    if (this.isAcceptanceMode) {
      return section !== 'agent';
    }
    
    // En mode simulated, tout est désactivé
    if (this.typeSheet === 'simulated') {
      return true;
    }
    
    // Si le statut est "approved", tout est désactivé
    const status = this.evaluation?.agent_evaluation_status;
    if (status === 'approved') {
      return true;
    }
    
    // Pour N+2 avec statut "validated", permettre la saisie même en mode view-only
    const userRole = this.getUserRole();
    if (userRole === 'n2' && status === 'validated' && section === 'n2') {
      return false;
    }
    
    // En mode visualisation, tout est désactivé sauf pour N+2 validé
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
    
    // En mode simulated, tout est désactivé
    if (this.typeSheet === 'simulated') {
      return true;
    }
    
    // Si le statut est "approved", tout est désactivé
    const status = this.evaluation?.agent_evaluation_status;
    if (status === 'approved') {
      return true;
    }
    
    return this.mode === 'agent-only';
  }

  // Méthode spécifique pour désactiver les radio buttons du tableau d'appréciation
  isAppreciationRadioDisabled(): boolean {
    // Les radio buttons du tableau d'appréciation sont toujours désactivés
    // car ils ne sont que pour l'affichage de la valeur sélectionnée
    return true;
  }

  // Nouvelle méthode pour les champs Date et Nom & Signature qui doivent toujours être désactivés
  isDateSignatureFieldDisabled(): boolean {
    // Ces champs doivent toujours être désactivés, peu importe le statut
    return true;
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
      // D'abord essayer d'utiliser les données de l'évaluation principale
      if (this.evaluation?.globalAppreciation) {
        return this.translateAppreciation(this.evaluation.globalAppreciation);
      }
      
      // Sinon utiliser les données de la synthèse
      const resultData = this.syntheseData?.data?.result;
      
      if (resultData && resultData.appreciation) {
        return this.translateAppreciation(resultData.appreciation);
      }
      
      return 'Pas évalué';
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'appréciation:', error);
      return 'Pas évalué';
    }
  }

  // Méthode pour traduire les appréciations
  private translateAppreciation(appreciation: string): string {
    if (!appreciation) return 'Pas évalué';
    
    switch (appreciation.toLowerCase()) {
      case 'not-evaluated':
        return 'Pas évalué';
      case 'exceptionnelle':
        return 'Exceptionnelle';
      case 'significative':
        return 'Significative';
      case 'normale':
      case 'normale / conforme':
        return 'Normale';
      case 'insuffisante':
        return 'Insuffisante';
      default:
        return appreciation; // Retourner la valeur originale si pas de traduction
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
    const comment = this.getJustificationComment();
    return !!(comment && comment.trim().length > 0);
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
    // En mode simulated, tout est désactivé
    if (this.typeSheet === 'simulated') {
      return true;
    }
    
    // Si le statut est "approved", tout est désactivé
    const status = this.evaluation?.agent_evaluation_status;
    if (status === 'approved') {
      return true;
    }
    
    // Si pas d'appréciation extrême, désactiver la zone
    if (!this.isExtremeAppreciation()) {
      return true;
    }
    
    // Seul le N1 peut renseigner cette zone
    const userRole = this.getUserRole();
    if (userRole !== 'n1') {
      return true;
    }
    
    // En mode view-only, désactiver
    if (this.isViewOnly) {
      return true;
    }
    
    return false;
  }

  // Méthode pour vérifier si le commentaire N+2 est rempli
  isN2CommentFilled(): boolean {
    if (this.getUserRole() !== 'n2') {
      return true; // Si ce n'est pas N+2, on considère que c'est rempli
    }
    
    // Vérifier si le commentaire N+2 existe et n'est pas vide
    const n2Comment = this.syntheseData?.data?.nPlusTwo?.comment;
    return n2Comment && n2Comment.trim().length > 0;
  }

  // Méthode pour déterminer si on est en mode auto-évaluation
  private isAutoEvaluationMode(): boolean {
    return this.mode === 'agent-only' || this.typeSheet === 'submitted';
  }

  // Méthode pour obtenir le commentaire de justification selon le type d'évaluation
  getJustificationComment(): string {
    if (this.isAutoEvaluationMode()) {
      return this.syntheseData?.data?.submittedJustificationCommentEvaluation || '';
    } else {
      return this.syntheseData?.data?.normalJustificationCommentEvaluation || '';
    }
  }

  // Méthode pour définir le commentaire de justification selon le type d'évaluation
  private setJustificationComment(value: string): void {
    if (this.isAutoEvaluationMode()) {
      if (!this.syntheseData?.data) {
        this.syntheseData = { data: {} };
      }
      this.syntheseData.data.submittedJustificationCommentEvaluation = value;
    } else {
      if (!this.syntheseData?.data) {
        this.syntheseData = { data: {} };
      }
      this.syntheseData.data.normalJustificationCommentEvaluation = value;
    }
  }

  // Méthode pour récupérer l'eiaNumber de manière robuste
  private getEiaNumber(): string {
    // En mode auto-évaluation, récupérer depuis l'utilisateur connecté
    if (this.mode === 'agent-only') {
      console.log('SyntheseGlobale - getEiaNumber() - Mode auto-évaluation, récupération depuis utilisateur connecté');
      // Pour l'instant, retourner une chaîne vide et laisser loadGlobalSynthese gérer l'async
      return '';
    }
    
    // Essayer d'abord depuis l'évaluation actuelle
    let eiaNumber = this.evaluation?.eiaNumber || 
                   this.evaluation?.campaign?.eiaNumber || 
                   this.evaluation?.agent?.eiaNumber;
    
    // Si pas trouvé, essayer depuis localStorage
    if (!eiaNumber) {
      const selectedEiaRow = localStorage.getItem('selectedEiaRow');
      if (selectedEiaRow) {
        try {
          const rowData = JSON.parse(selectedEiaRow);
          eiaNumber = rowData.eiaNumber || rowData.campaign?.eiaNumber || rowData.agent?.eiaNumber;
        } catch (error) {
          console.error('Erreur lors du parsing des données stockées:', error);
        }
      }
    }
    
    // Si toujours pas trouvé, essayer depuis l'URL
    if (!eiaNumber) {
      const urlParts = this.router.url.split('/');
      const eiaNumberIndex = urlParts.findIndex(part => part.includes('EIA-'));
      if (eiaNumberIndex !== -1) {
        // Extraire l'eiaNumber en supprimant les paramètres de requête
        let urlPart = urlParts[eiaNumberIndex];
        // Supprimer les paramètres de requête s'ils existent
        if (urlPart.includes('?')) {
          urlPart = urlPart.split('?')[0];
        }
        eiaNumber = urlPart;
        console.log('SyntheseGlobale - getEiaNumber() - Récupéré depuis l\'URL (nettoyé):', eiaNumber);
      }
    }
    
    console.log('SyntheseGlobale - getEiaNumber() returned:', eiaNumber);
    return eiaNumber || '';
  }
  

}
