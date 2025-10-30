import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-api-synthesis-global',
  standalone: true,
  imports: [CommonModule, FormsModule, TooltipModule],
  templateUrl: './api-synthesis-global.component.html',
  styleUrls: ['./api-synthesis-global.component.scss'],
})
export class ApiSynthesisGlobalComponent {
  @Input() synthesisData: any = null;
  @Input() isLoading: boolean = false;
  @Input() user: any = null;

  constructor() { }

  // Méthodes pour extraire les données de synthèse
  getAgentInfo(): any {
    return this.synthesisData?.data?.agent || null;
  }

  getCampaignInfo(): any {
    return this.synthesisData?.data?.campaign || null;
  }

  getNPlusOne(): any {
    return this.synthesisData?.data?.nPlusOne || null;
  }

  getNPlusTwo(): any {
    return this.synthesisData?.data?.nPlusTwo || null;
  }

  getStatus(): string {
    return this.synthesisData?.data?.status || '—';
  }

  getStatusLabel(status: string): string {
    const statusLabels: { [key: string]: string } = {
      'submitted': 'Soumis',
      'completed': 'Effectué',
      'accepted': 'Accepté',
      'validated': 'Validé',
      'approved': 'Approuvé',
      'initialized': 'Initialisé',
      'fixed': 'Fixé',
      'planned': 'Planifié'
    };
    return statusLabels[status] || status;
  }

  getStatusClass(status: string): string {
    const statusClasses: { [key: string]: string } = {
      'submitted': 'badge-info',
      'completed': 'badge-primary',
      'accepted': 'badge-success',
      'validated': 'badge-warning',
      'approved': 'badge-success',
      'initialized': 'badge-secondary',
      'fixed': 'badge-warning',
      'planned': 'badge-info'
    };
    return statusClasses[status] || 'badge-secondary';
  }

  getComments(): any {
    const data = this.synthesisData?.data;
    console.log('Synthesis Data Comments:', data);
    if (!data) return null;

    return {
      submitted: data.submittedComment,
      completed: data.completedComment,
      accepted: data.acceptedComment,
      validated: data.validatedComment,

      approved: data.approvedComment,
      n1Evaluation: data.n1EvaluationComment || data.reviewedComment
    };
  }

  getJustificationComments(): any {
    const data = this.synthesisData?.data;
    if (!data) return null;

    return {
      submitted: data.submittedJustificationComment,
      completed: data.completedJustificationComment,
      simulated: data.simulatedJustificationComment
    };
  }

  getJustificationDocuments(): any {
    const data = this.synthesisData?.data;
    if (!data) return null;

    return {
      submitted: data.submittedJustificationDocument,
      completed: data.completedJustificationDocument,
      simulated: data.simulatedJustificationDocument
    };
  }

  getResult(): any {
    return this.synthesisData?.data?.result || null;
  }

  hasResult(): boolean {
    const result = this.getResult();
    return result && (result.note !== undefined || result.appreciation !== undefined || result.average !== undefined);
  }

  getAppreciationClass(appreciation: string): string {
    const appreciationClasses: { [key: string]: string } = {
      'Point Fort': 'badge-success',
      'Point Faible': 'badge-danger',
      'Moyen': 'badge-warning',
      'Excellent': 'badge-primary',
      'Insuffisant': 'badge-secondary'
    };
    return appreciationClasses[appreciation] || 'badge-secondary';
  }

  formatNumber(value: string | number): string {
    if (value === null || value === undefined) return '—';
    let num: number;
    if (typeof value === 'string') {
      num = parseFloat(value);
      if (isNaN(num)) return '—';
    } else {
      num = value;
    }
    // Formater avec séparateur de milliers
    return num.toLocaleString('fr-FR');
  }

  formatPercentage(value: string | number): string {
    if (value === null || value === undefined) return '—';
    if (typeof value === 'string') {
      const num = parseFloat(value);
      return isNaN(num) ? '—' : `${num.toFixed(1)}%`;
    }
    return `${value.toFixed(1)}%`;
  }

  hasData(): boolean {
    return this.synthesisData && this.synthesisData.data;
  }

  hasComments(): boolean {
    const comments = this.getComments();
    return comments && Object.values(comments).some(comment => comment && typeof comment === 'string' && comment.trim() !== '');
  }

  hasJustificationComments(): boolean {
    const justificationComments = this.getJustificationComments();
    return justificationComments && Object.values(justificationComments).some(comment => comment && typeof comment === 'string' && comment.trim() !== '');
  }

  hasJustificationDocuments(): boolean {
    const justificationDocuments = this.getJustificationDocuments();
    return justificationDocuments && Object.values(justificationDocuments).some(doc => doc && typeof doc === 'string' && doc.trim() !== '');
  }

  // Méthodes pour la troncature et le tooltip
  truncateText(text: string, maxLength: number): string {
    if (!text || text === '—') return text;
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }

  isTextTruncated(text: string, maxLength: number): boolean {
    if (!text || text === '—') return false;
    return text.length > maxLength;
  }


  // Méthode pour obtenir l'URL de la fiche d'évaluation API
  getIpaEvaluationSheet(): string | null {
    return this.synthesisData?.data?.ipaEvaluationSheet || null;
  }

  // Méthode pour vérifier si la fiche d'évaluation API est disponible
  hasIpaEvaluationSheet(): boolean {
    const sheetUrl = this.getIpaEvaluationSheet();
    return !!(sheetUrl && sheetUrl.trim() !== '');
  }

  // Méthode pour télécharger/ouvrir la fiche d'évaluation API
  downloadIpaEvaluationSheet(): void {
    const sheetUrl = this.getIpaEvaluationSheet();
    if (sheetUrl) {
      try {
        // Vérifier que l'URL est valide
        if (sheetUrl.startsWith('http://') || sheetUrl.startsWith('https://')) {
          // Ouvrir dans un nouvel onglet
          const newWindow = window.open(sheetUrl, '_blank');

          // Vérifier si l'ouverture a réussi (peut être bloquée par le navigateur)
          if (!newWindow || newWindow.closed || typeof newWindow.closed == 'undefined') {
            console.error('❌ Impossible d\'ouvrir le fichier. Le popup a été bloqué par le navigateur.');
            // Fallback : essayer de forcer le téléchargement
            this.forceDownload(sheetUrl);
          } else {
            console.log('✅ Fichier ouvert dans un nouvel onglet');
          }
        } else {
          console.error('❌ URL invalide:', sheetUrl);
        }
      } catch (error) {
        console.error('❌ Erreur lors de l\'ouverture du fichier:', error);
        // Fallback : essayer de forcer le téléchargement
        this.forceDownload(sheetUrl);
      }
    } else {
      console.error('❌ Aucune URL de fiche d\'évaluation disponible');
    }
  }

  // Méthode de fallback pour forcer le téléchargement
  private forceDownload(url: string): void {
    try {
      // Créer un lien temporaire pour forcer le téléchargement
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.download = ''; // Forcer le téléchargement
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      console.log('✅ Téléchargement forcé initié');
    } catch (error) {
      console.error('❌ Erreur lors du téléchargement forcé:', error);
    }
  }

  // Méthode pour vérifier si l'API est approuvée
  // isApproved(): boolean {
  //   const status = this.getStatus();
  //   const hasApprovedComment = this.getComments()?.approved;

  //   // L'API est considérée comme approuvée si :
  //   // 1. Le statut global est 'approved'
  //   // 2. OU s'il y a un commentaire d'approbation
  //   return status === 'approved' || !!(hasApprovedComment && hasApprovedComment.trim() !== '');
  // }

  // Méthode pour télécharger un document de justification
  downloadDocument(documentUrl: string): void {
    if (documentUrl) {
      try {
        // Vérifier que l'URL est valide
        if (documentUrl.startsWith('http://') || documentUrl.startsWith('https://')) {
          // Ouvrir dans un nouvel onglet
          const newWindow = window.open(documentUrl, '_blank');

          // Vérifier si l'ouverture a réussi (peut être bloquée par le navigateur)
          if (!newWindow || newWindow.closed || typeof newWindow.closed == 'undefined') {
            console.error('❌ Impossible d\'ouvrir le fichier. Le popup a été bloqué par le navigateur.');
            // Fallback : essayer de forcer le téléchargement
            this.forceDownload(documentUrl);
          } else {
            console.log('✅ Document ouvert dans un nouvel onglet');
          }
        } else {
          console.error('❌ URL invalide:', documentUrl);
        }
      } catch (error) {
        console.error('❌ Erreur lors de l\'ouverture du document:', error);
        // Fallback : essayer de forcer le téléchargement
        this.forceDownload(documentUrl);
      }
    } else {
      console.error('❌ Aucune URL de document disponible');
    }
  }
}
