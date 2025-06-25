import { CommonModule, NgFor } from '@angular/common';
import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TooltipModule } from 'primeng/tooltip';
import { EiaCompetencesComponent } from './competences/eia-competences.component';
import { EiaCareerComponent } from './career/eia-career.component';
import { ModalConfirmComponent } from '@presenter/components/confirm-dialog/modal-confirm.component';
import { SyntheseGlobaleComponent } from './synthese-globale/synthese-globale.component';
import { Router } from '@angular/router';
import { StorageService } from 'src/app/core/services/storage.service';
import { PdfFicheService } from 'src/app/shared/services/pdf-fiche.service';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { HttpClient } from '@angular/common/http';

interface GState {
  opacity: number;
}

@Component({
  selector: 'app-my-eia',
  templateUrl: './my-eia.component.html',
  styleUrls: ['./my-eia.component.scss'],
  imports: [FormsModule, NgFor, CommonModule, TooltipModule, EiaCompetencesComponent, EiaCareerComponent, ModalConfirmComponent, SyntheseGlobaleComponent],
  standalone: true,
})
export class MyEiaComponent implements OnInit {
  @Input() evaluation: any;
  @ViewChild(EiaCompetencesComponent) competencesChild?: EiaCompetencesComponent;
  @ViewChild(EiaCareerComponent) careerChild?: EiaCareerComponent;
  @ViewChild(ModalConfirmComponent) confirmDialogChild?: ModalConfirmComponent;
  evaluationGrid = [
    { label: 'Insuffisant', score: 50 },
    { label: 'Point à améliorer', score: 75 },
    { label: 'Adéquat / Normal / Réalisé', score: 100 },
    { label: 'Point fort', score: 125 },
    { label: 'Exceptionnel', score: 150 },
  ];

  selectedCategoryIndex = 0;
  selectedSectionIndex = 0;
  competencesAllSelected = false;
  showConfirmDialog = false;
  confirmDialogType: 'save' | 'submit' | 'validate' | 'career' | 'synthese' = 'save';
  confirmDialogConfig = {
    save: {
      title: 'Confirmation',
      message: 'Êtes-vous sûr de vouloir enregistrer ces données ?',
      confirmText: 'Oui, enregistrer',
      cancelText: 'Annuler',
      icon: 'pi pi-save'
    },
    submit: {
      title: 'Confirmation de soumission',
      message: 'Êtes-vous sûr de vouloir soumettre cette fiche d\'évaluation ? Cette action ne peut pas être annulée.',
      confirmText: 'Oui, soumettre',
      cancelText: 'Annuler',
      icon: 'pi pi-send'
    },
    validate: {
      title: 'Confirmation de validation',
      message: 'Êtes-vous sûr de vouloir valider cette fiche d\'évaluation ? Cette action ne peut pas être annulée.',
      confirmText: 'Oui, valider',
      cancelText: 'Annuler',
      icon: 'pi pi-check-circle'
    },
    career: {
      title: 'Confirmation',
      message: 'Êtes-vous sûr de vouloir enregistrer l\'évolution de carrière ?',
      confirmText: 'Oui, enregistrer',
      cancelText: 'Annuler',
      icon: 'pi pi-briefcase'
    },
    synthese: {
      title: 'Confirmation',
      message: 'Êtes-vous sûr de vouloir enregistrer la synthèse globale ?',
      confirmText: 'Oui, enregistrer',
      cancelText: 'Annuler',
      icon: 'pi pi-save'
    }
  };
  careerAllFilled = false;
  careerData: any = null;
  isAutoEvaluation = false;
  isExportingPdf = false;

  constructor(private router: Router, private storageService: StorageService, private pdfFicheService: PdfFicheService, private http: HttpClient) {}

  async ngOnInit() {
    if (!this.careerData) {
      this.careerData = {
        id: 'career-1',
        agentId: 'agent-1',
        answers: [
          { question: 'Comment vous sentez-vous, dans votre poste actuel ?', answer: '' },
          { question: 'Quelle est de façon réaliste, votre projection professionnelle dans 2 ans, 3 ans, 5 ans ?', answer: '' },
          { question: 'Vous souhaitez évoluer vers quel (s) type (s) de poste ? A quel horizon ?', answer: '' },
          { question: 'Quels sont les moyens individuels que vous comptez mettre en œuvre pour atteindre votre projection professionnelle ?', answer: '' },
        ]
      };
    }
    const currentRoute = this.router.url;
    this.isAutoEvaluation = currentRoute.includes('/auto-evaluation');
    if (currentRoute.includes('/auto-evaluation')) {
      const user = await this.storageService.getData('user');
      if (user) {
        this.evaluation.agent = {
          last_name: user.lastName || user.nom || '',
          first_name: user.firstName || user.prenoms || '',
          matricule: user.matricule || user.employeeId || '',
          poste: user.poste || user.position || user.role || '',
          structure: user.structure || user.orgEntity?.fullName || user.direction || '',
        };
      }
    }
  }

  selectCategory(index: number) {
    this.selectedCategoryIndex = index;
    this.selectedSectionIndex = 0;
  }

  selectSection(index: number) {
    this.selectedSectionIndex = index;
  }

  getSelectedLabel(score: number | null): string {
    if (score === null) return '';
    const found = this.evaluationGrid.find(option => option.score === score);
    return found ? `${found.label} (${found.score})` : '';
  }
  

  selectBlockScore(block: any, score: number): void {
    block.selectedScore = score;
    this.calculateResults();
  }
  

  getStatusClass(status: string): string {
    switch ((status || '').toLowerCase()) {
      case 'ouvert':
        return 'status-card status-open';
      case 'planifié':
        return 'status-card status-planned';
      case 'clôturé':
        return 'status-card status-closed';
      case 'en attente':
        return 'status-card status-pending';
      default:
        return 'status-card';
    }
  }
  calculateResults(): void {
    let globalScored = 0;
    let globalMaxScore = 0;
  
    this.evaluation.categories.forEach((category: any) => {
      let categoryScored = 0;
      let categoryMaxScore = 0;
  
      category.sections.forEach((section: any) => {
        section.blocks.forEach((block: any) => {
          if (block.selectedScore !== null && block.selectedScore !== undefined) {
            categoryScored += block.selectedScore;
            categoryMaxScore += 150;
          }
        });
      });
  
      (category as any).category_result = categoryScored;
      (category as any).category_max_score = categoryMaxScore;
  
      globalScored += categoryScored;
      globalMaxScore += categoryMaxScore;
    });
  
    this.evaluation.globalScored = globalScored;
    this.evaluation.globalMaxScore = globalMaxScore;
  }

  getGlobalScoreDisplay(): string {
    const scored = this.evaluation.globalScored || 0;
    const max = this.evaluation.globalMaxScore || 0;
  
    return `${scored} / ${max || 150}`;
  }

  getCategoryScoreDisplay(category: any): string {
    if (!category.sections || !Array.isArray(category.sections)) {
      return '—';
    }
  
    const totalSelected = category.sections
      .flatMap((section: any) => section.blocks)
      .filter((block: any) => block.selectedScore !== null);
  
    const scored = totalSelected.reduce((sum: number, block: any) => sum + (block.selectedScore || 0), 0);
    const maxScore = totalSelected.length * 150;
  
    return `${scored} / ${maxScore || 150}`;
  }
  

  getAppreciation(result: number | null, max: number | null): string {
    if (result === null || max === null || max === 0) {
      return 'Non évalué';
    }
    
    const pourcentage = (result / max) * 100;
  
    if (pourcentage >= 85) {
      return 'Exceptionnelle';
    } else if (pourcentage >= 70) {
      return 'Significative';
    } else if (pourcentage >= 50) {
      return 'Normale / Conforme';
    } else {
      return 'Insuffisante';
    }
  }
  

  getAppreciationBadgeClass(result: number, max: number): string {
    if (result === null || max === null || max === 0) {
      return 'badge-insuffisante';
    }
    const percentage = (result / max) * 100;
  
    if (percentage >= 85) {
      return 'badge-exceptionnelle';
    } else if (percentage >= 70) {
      return 'badge-significative';
    } else if (percentage >= 50) {
      return 'badge-normale';
    } else {
      return 'badge-insuffisante';
    }
  }

  isCompetenceSaveDisabled(): boolean {
    const cat = this.evaluation?.categories?.[this.selectedCategoryIndex];
    if (cat?.title?.toLowerCase().includes('compétence') && this.competencesChild) {
      return !this.competencesChild.allSelected();
    }
    return false;
  }

  saveEvaluation(): void {
    const cat = this.evaluation?.categories?.[this.selectedCategoryIndex];
    if (cat?.title?.toLowerCase().includes('compétence') && this.competencesChild) {
      console.log('Compétences à enregistrer :', this.competencesChild.competences);
    } else {
      console.log('Données à enregistrer :', this.evaluation);
    }
  }

  submitEvaluation(): void {
    console.log('Soumission de la fiche d\'évaluation');
    // TODO: Implémenter la logique de soumission
    // - Validation des données
    // - Appel API pour soumettre
    // - Gestion des erreurs
  }

  validateEvaluation(): void {
    console.log('Validation de la fiche d\'évaluation');
    // TODO: Implémenter la logique de validation
    // - Vérification des scores
    // - Appel API pour valider
    // - Gestion des erreurs
  }

  onCompetenceSelectionChange(allSelected: boolean) {
    this.competencesAllSelected = allSelected;
  }

  openConfirmDialog(type: 'save' | 'submit' | 'validate' | 'career' | 'synthese' = 'save') {
    this.confirmDialogType = type;
    this.showConfirmDialog = true;
  }

  onConfirmSave() {
    this.showConfirmDialog = false;
    switch (this.confirmDialogType) {
      case 'save':
        this.saveEvaluation();
        break;
      case 'submit':
        this.submitEvaluation();
        break;
      case 'validate':
        this.validateEvaluation();
        break;
      case 'career':
        this.saveCareer();
        break;
      case 'synthese':
        this.saveSyntheseGlobale();
        break;
    }
  }

  onCancelSave() {
    this.showConfirmDialog = false;
  }


  onCareerSave(career: any) {
    this.careerData = career;
    this.openConfirmDialog('save');
  }

  onCareerFetch() {
    // TODO: Appeler le usecase pour récupérer les données carrière
  }

  saveCareer() {
    console.log('Carrière enregistrée :', this.careerData);
  }

  saveSyntheseGlobale() {
    // Logique de sauvegarde synthèse globale (à compléter selon besoin)
    console.log('Synthèse globale enregistrée');
  }

  calculateSyntheseGlobale() {
    // Logique de recalcul synthèse globale (à compléter selon besoin)
    console.log('Recalcul synthèse globale');
  }

  async exportSynthesePdf() {
    this.isExportingPdf = true;
    try {
      // Création du document PDF
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      let y = margin;

      // Configuration des styles
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(20);
      
      // En-tête avec logo
      pdf.addImage('assets/images/logo/logo_sir.gif', 'GIF', margin, y, 30, 15);
      y += 20;
      
      // Titre
      pdf.setTextColor(23, 118, 210); // Couleur bleue (#1976d2)
      pdf.text('ENTRETIEN INDIVIDUEL ANNUEL', pageWidth/2, y, { align: 'center' });
      pdf.setFontSize(12);
      pdf.setTextColor(136, 136, 136); // Gris pour le sous-titre
      y += 10;
      pdf.text('Une copie de ce document doit être conservée par le salarié', pageWidth/2, y, { align: 'center' });
      
      // Informations de l'agent
      y += 15;
      pdf.setFontSize(11);
      pdf.setTextColor(0, 0, 0);
      const infoColumns = [
        [
          { label: 'Nom:', value: this.evaluation.agent?.last_name || '' },
          { label: 'Prénoms:', value: this.evaluation.agent?.first_name || '' },
          { label: 'Matricule:', value: this.evaluation.agent?.matricule || '' }
        ],
        [
          { label: 'Structure:', value: this.evaluation.agent?.structure || '' },
          { label: 'Poste:', value: this.evaluation.agent?.poste || '' },
          { label: 'Ancienneté Poste:', value: this.evaluation.agent?.anciennete_poste || '' }
        ],
        [
          { label: 'Catégorie:', value: this.evaluation.agent?.categorie || '' },
          { label: 'Ancienneté Catégorie:', value: this.evaluation.agent?.anciennete_categorie || '' },
          { label: 'Au:', value: this.evaluation.agent?.date_au || '' }
        ]
      ];

      // Dessiner un rectangle gris clair pour le fond
      pdf.setFillColor(245, 245, 245);
      pdf.rect(margin, y, pageWidth - 2*margin, 30, 'F');
      
      // Ajouter les informations
      infoColumns.forEach((row, rowIndex) => {
        row.forEach((info, colIndex) => {
          const x = margin + colIndex * ((pageWidth - 2*margin) / 3);
          pdf.setFont("helvetica", "bold");
          pdf.text(info.label, x + 2, y + 7 + (rowIndex * 10));
          pdf.setFont("helvetica", "normal");
          pdf.text(info.value, x + 25, y + 7 + (rowIndex * 10));
        });
      });

      y += 40;

      // Notes
      pdf.setFont("helvetica", "bold");
      pdf.text(`Note Synthèse Compétences: ${this.evaluation.note_competences || ''}`, margin, y);
      y += 10;
      pdf.text(`Note Synthèse Performances: ${this.evaluation.note_performances || ''}`, margin, y);
      y += 10;
      pdf.text(`Appréciation Globale: ${this.evaluation.note_globale || ''}`, margin, y);
      y += 20;

      // Tableau des appréciations
      const appreciations = [
        { libelle: 'Vont très largement au-delà des objectifs fixés et des missions confiées.', type: 'Exceptionnelle', checked: this.evaluation.appreciation_exceptionnelle },
        { libelle: 'Vont au-delà des objectifs fixés et des missions confiées.', type: 'Significative', checked: this.evaluation.appreciation_significative },
        { libelle: 'Répondent pleinement à tous les objectifs fixés et aux missions confiées.', type: 'Normale / Conforme', checked: this.evaluation.appreciation_normale },
        { libelle: 'Répondent partiellement aux objectifs fixés et aux missions confiées.', type: 'Insuffisante', checked: this.evaluation.appreciation_insuffisante }
      ];

      pdf.setFontSize(12);
      pdf.setTextColor(23, 118, 210);
      pdf.text('Contribution par rapport aux missions et objectifs fixés', margin, y);
      y += 10;

      // En-têtes du tableau
      pdf.setFillColor(227, 240, 250);
      pdf.rect(margin, y, pageWidth - 2*margin, 10, 'F');
      pdf.setTextColor(0);
      pdf.setFontSize(10);
      pdf.text('Libellé', margin + 2, y + 6);
      pdf.text('Appréciation', pageWidth - 70, y + 6);
      pdf.text('Choix', pageWidth - 30, y + 6);
      y += 10;

      // Contenu du tableau
      appreciations.forEach(appreciation => {
        pdf.setDrawColor(191, 201, 209);
        pdf.line(margin, y, pageWidth - margin, y);
        pdf.setFontSize(9);
        // Libellé avec word wrap
        const splitLibelle = pdf.splitTextToSize(appreciation.libelle, pageWidth - 110);
        pdf.text(splitLibelle, margin + 2, y + 5);
        // Type d'appréciation
        pdf.text(appreciation.type, pageWidth - 70, y + 5);
        // Case cochée ou non
        if (appreciation.checked) {
          pdf.text('✓', pageWidth - 30, y + 5);
        }
        y += 10 + (splitLibelle.length - 1) * 5;
      });

      // Mobilité
      y += 10;
      pdf.setFontSize(12);
      pdf.setTextColor(23, 118, 210);
      pdf.text('Proposition pour une mobilité', margin, y);
      y += 10;
      pdf.setTextColor(0);
      pdf.setFontSize(10);
      pdf.text('OUI', margin + 30, y);
      pdf.text('NON', margin + 80, y);
      // Cases à cocher
      pdf.rect(margin + 20, y - 5, 5, 5);
      pdf.rect(margin + 70, y - 5, 5, 5);
      if (this.evaluation.mobilite === 'OUI') {
        pdf.text('✓', margin + 21, y);
      } else if (this.evaluation.mobilite === 'NON') {
        pdf.text('✓', margin + 71, y);
      }

      // Commentaires
      y += 20;
      pdf.setFontSize(12);
      pdf.setTextColor(23, 118, 210);
      pdf.text('Commentaires', margin, y);
      y += 10;
      pdf.setTextColor(0);
      pdf.setFontSize(10);

      const addComment = (label: string, text: string, signature?: string, date?: string) => {
        pdf.setFont("helvetica", "bold");
        pdf.text(label, margin, y);
        y += 5;
        pdf.setFont("helvetica", "normal");
        const splitText = pdf.splitTextToSize(text || '', pageWidth - 2*margin);
        pdf.text(splitText, margin, y);
        y += splitText.length * 5;
        if (signature || date) {
          pdf.text(`Date: ${date || ''}    Signature: ${signature || ''}`, margin, y);
          y += 10;
        }
      };

      addComment('Commentaire mobilité:', this.evaluation.commentaire_mobilite || '');
      addComment('Indicateur ou commentaire lié à la contribution:', this.evaluation.commentaire_contribution || '');
      addComment('Commentaire Hiérarchie (N+1):', this.evaluation.commentaire_n1 || '', 
                this.evaluation.signature_n1, this.evaluation.date_n1);
      addComment('Commentaire Agent:', this.evaluation.commentaire_agent || '',
                this.evaluation.signature_agent, this.evaluation.date_agent);
      addComment('Commentaire Hiérarchie (N+2):', this.evaluation.commentaire_n2 || '',
                this.evaluation.signature_n2, this.evaluation.date_n2);

      // Filigrane
      pdf.setTextColor(200, 220, 240); // Bleu très clair pour simuler l'opacité
      pdf.setFontSize(80);
      pdf.text('SIR', pageWidth/2, pageHeight/2, { align: 'center' });
      pdf.setTextColor(0); // Retour à la couleur noire

      // Sauvegarde du PDF
      const nom = this.evaluation.agent?.last_name || '';
      const matricule = this.evaluation.agent?.matricule || '';
      const date = new Date().toLocaleDateString('fr-FR').replace(/\//g, '-');
      const fileName = `Synthese_${nom}_${matricule}_${date}.pdf`;
      pdf.save(fileName);
    } catch (error) {
      console.error('Erreur lors de la génération du PDF:', error);
    } finally {
      this.isExportingPdf = false;
    }
  }
}
