import { Injectable, EventEmitter } from '@angular/core';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class PdfFicheService {
  private templateUrl = 'assets/pdf-templates/fiche-api-template.html';
  private syntheseTemplateUrl = 'assets/pdf-templates/synthese-globale-export.html';  
  // Nouveaux templates EIA
  private eiaTemplates = {
    synthese: 'assets/pdf-templates/fiche-eia/0.Synthese.html',
    tenueDuPoste: 'assets/pdf-templates/fiche-eia/1.Tenue-du-Poste.html',
    competences: 'assets/pdf-templates/fiche-eia/4.Competences.html',
    formations: 'assets/pdf-templates/fiche-eia/5.Formations.html',
    carriere: 'assets/pdf-templates/fiche-eia/6.Carriere.html'
  };

  // EventEmitter pour la progression
  public progressEvent = new EventEmitter<{progress: number, message: string, currentStep: number, totalSteps: number}>();
  public progress = new EventEmitter<number>();
  public currentStep = new EventEmitter<string>();
  public totalSteps = new EventEmitter<number>();

  constructor(private http: HttpClient) {}

  async generatePdf(agent: any, objectifs: any[]): Promise<void> {
    try {
      // 1. Charge le template HTML
      const ficheHtml = await this.http.get(this.templateUrl, { responseType: 'text' }).toPromise();

      // 2. Injecte les variables dans le template
      let html = this.injectVariables(ficheHtml!, agent);

      // 3. Injecte les objectifs dans le tableau
      html = html.replace(
        /<tbody id="objectives-tbody">[\s\S]*?<\/tbody>/,
        `<tbody id="objectives-tbody">${this.buildObjectivesRows(objectifs)}</tbody>`
      );

      // 4. Insère le HTML dans le DOM (caché)
      const container = document.createElement('div');
      container.style.position = 'fixed';
      container.style.left = '-9999px';
      container.style.top = '-9999px';
      container.style.width = '210mm';
      container.style.height = '297mm';
      container.style.opacity = '0';
      container.style.pointerEvents = 'none';
      container.style.zIndex = '-1';
      container.innerHTML = html;
      document.body.appendChild(container);

      // 5. Génère le PDF
      let ficheDiv = container.querySelector('.document-wrapper') as HTMLElement;
      if (!ficheDiv) {
        console.warn('document-wrapper non trouvé, fallback sur firstElementChild');
        ficheDiv = container.firstElementChild as HTMLElement;
      }
      if (!ficheDiv) {
        throw new Error('Aucun élément racine trouvé pour la génération du PDF');
      }
      const canvas = await html2canvas(ficheDiv, { 
        scale: 2,
        width: 794, // A4 width in pixels at 96 DPI
        height: 1123, // A4 height in pixels at 96 DPI
        useCORS: true,
        allowTaint: true
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      
      // Nom du fichier avec nom, matricule et date
      const nom = agent.nom || agent.lastName || '';
      const matricule = agent.matricule || agent.employeeId || '';
      const date = new Date().toLocaleDateString('fr-FR').replace(/\//g, '-');
      const fileName = `API_${nom}_${matricule}_${date}.pdf`;
      pdf.save(fileName);

      // 6. Nettoie le DOM
      document.body.removeChild(container);
    } catch (error) {
      console.error('Erreur lors de la génération du PDF:', error);
      throw error;
    }
  }

  async generateSynthesePdf(evaluation: any): Promise<void> {
    try {
      // 1. Charge le template HTML de synthèse
      const syntheseHtml = await this.http.get(this.syntheseTemplateUrl, { responseType: 'text' }).toPromise();

      // 2. Injecte les variables dans le template
      const html = this.injectSyntheseVariables(syntheseHtml!, evaluation);

      // 3. Insère le HTML dans le DOM (caché)
      const container = document.createElement('div');
      container.style.position = 'fixed';
      container.style.left = '-9999px';
      container.style.top = '-9999px';
      container.style.width = '210mm';
      container.style.height = '297mm';
      container.style.opacity = '0';
      container.style.pointerEvents = 'none';
      container.style.zIndex = '-1';
      container.innerHTML = html;
      document.body.appendChild(container);

      // 4. Génère le PDF
      const syntheseDiv = container.querySelector('.document-container') as HTMLElement;
      const canvas = await html2canvas(syntheseDiv, { 
        scale: 2,
        width: 794, // A4 width in pixels at 96 DPI
        height: 1123, // A4 height in pixels at 96 DPI
        useCORS: true,
        allowTaint: true
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      
      // Nom du fichier avec nom, matricule et date
      const nom = evaluation.agent?.lastName || evaluation.agent?.last_name || '';
      const matricule = evaluation.agent?.employeeId || evaluation.agent?.matricule || '';
      const date = new Date().toLocaleDateString('fr-FR').replace(/\//g, '-');
      const fileName = `Synthese_${nom}_${matricule}_${date}.pdf`;
      pdf.save(fileName);

      // 5. Nettoie le DOM
      document.body.removeChild(container);
    } catch (error) {
      console.error('Erreur lors de la génération du PDF de synthèse:', error);
      throw error;
    }
  }

  async generateCompleteEiaPdf(evaluation: any, competencesData: any[], careerData: any, formationsData: any[], agentInfo?: any): Promise<void> {
    try {
      console.log('Début de la génération du PDF complet EIA');
      
      // Émettre la progression initiale
      this.progressEvent.emit({
        progress: 0,
        message: 'Préparation des données...',
        currentStep: 1,
        totalSteps: 4
      });

      // Préparer les données pour tous les templates
      const allTemplatesData = await this.populateAllTemplates({}, evaluation, competencesData, careerData, formationsData, agentInfo);
      
      // Émettre la progression pour la préparation des templates
      this.progressEvent.emit({
        progress: 25,
        message: 'Génération des templates...',
        currentStep: 2,
        totalSteps: 4
      });

      // Créer le PDF principal avec des options optimisées
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20; // Marges en mm
      const contentWidth = pageWidth - (2 * margin);
      const contentHeight = pageHeight - (2 * margin);

      // Liste des templates à traiter avec gestion d'erreur améliorée
      const templateEntries = [
        { name: 'Synthese', template: this.eiaTemplates.synthese, data: allTemplatesData['synthese'] },
        { name: 'Tenue du Poste', template: this.eiaTemplates.tenueDuPoste, data: allTemplatesData['tenueDuPoste'] },
        { name: 'Competences', template: this.eiaTemplates.competences, data: allTemplatesData['competences'] },
        { name: 'Formations', template: this.eiaTemplates.formations, data: allTemplatesData['formations'] },
        { name: 'Carriere', template: this.eiaTemplates.carriere, data: allTemplatesData['carriere'] }
      ];

      console.log('Templates à traiter:', templateEntries.length);

      // Traiter chaque template avec gestion d'erreur robuste et validation
      const templateErrors: Array<{name: string, error: any}> = [];
      
      for (let i = 0; i < templateEntries.length; i++) {
        const { name: templateName, template: templateUrl, data: templateData } = templateEntries[i];
        
        console.log(`Traitement du template ${i + 1}/${templateEntries.length}: ${templateName}`);
        
        try {
          // Charger le template HTML
          const templateHtml = await this.http.get(templateUrl, { responseType: 'text' }).toPromise();
          if (!templateHtml) {
            console.warn(`Template ${templateName} vide, passage au suivant`);
            continue;
          }

          // Remplacer les placeholders par les données
          const populatedHtml = templateData || templateHtml;
          
          // Vérifier que le contenu n'est pas vide après remplacement
          if (!populatedHtml || populatedHtml.trim().length === 0) {
            console.warn(`Template ${templateName} vide après remplacement, passage au suivant`);
            continue;
          }

          console.log(`Conversion en PDF du template ${templateName}...`);
          
          // Utiliser jsPDF().html() avec des options optimisées
          const htmlContent = this.generateOptimizedHtmlContent(populatedHtml, templateName);

          // Ajouter une nouvelle page pour chaque template (sauf le premier)
          if (i > 0) {
            pdf.addPage();
          }

          // Utiliser jsPDF().html() avec options optimisées
          await pdf.html(htmlContent, {
            html2canvas: {
              scale: 2,
              useCORS: true,
              allowTaint: true,
              backgroundColor: '#ffffff',
              logging: false,
              removeContainer: true,
              foreignObjectRendering: false,
              imageTimeout: 15000,
              // Options supplémentaires pour améliorer la performance
              letterRendering: true,
              scrollX: 0,
              scrollY: 0
            },
            autoPaging: true,
            margin: [margin, margin, margin, margin],
            width: contentWidth,
            windowWidth: 794, // Largeur A4 en pixels
            callback: (pdf) => {
              console.log(`Template ${templateName} converti avec succès`);
            }
          });

          // Valider la génération du PDF
          if (!this.validatePdfGeneration(pdf, templateName)) {
            throw new Error(`Échec de la validation du PDF pour ${templateName}`);
          }

          // Émettre la progression pour chaque template traité
          const templateProgress = 25 + ((i + 1) * 15); // 25% + 15% par template
          this.progressEvent.emit({
            progress: Math.min(templateProgress, 90),
            message: `Template ${templateName} traité et validé...`,
            currentStep: 3,
            totalSteps: 4
          });

        } catch (templateError) {
          console.error(`Erreur lors du traitement du template ${templateName}:`, templateError);
          templateErrors.push({ name: templateName, error: templateError });
          // Continuer avec le template suivant au lieu d'échouer complètement
          continue;
        }
      }

      // Afficher un rapport des erreurs s'il y en a eu
      if (templateErrors.length > 0) {
        console.warn('Erreurs rencontrées lors de la génération:', this.generateErrorReport(templateErrors));
        
        // Si aucun template n'a été traité avec succès, lancer une erreur
        if (templateErrors.length === templateEntries.length) {
          throw new Error(`Aucun template n'a pu être traité. Erreurs: ${templateErrors.map(e => e.name).join(', ')}`);
        }
      }

      // Émettre la progression finale
      this.progressEvent.emit({
        progress: 100,
        message: 'Sauvegarde du PDF...',
        currentStep: 4,
        totalSteps: 4
      });

      // Nom du fichier avec nom, matricule et date
      const nom = evaluation.agent?.lastName || evaluation.agent?.last_name || agentInfo?.lastName || '';
      const matricule = evaluation.agent?.employeeId || evaluation.agent?.matricule || agentInfo?.matricule || '';
      const date = new Date().toLocaleDateString('fr-FR').replace(/\//g, '-');
      const fileName = `EIA_Complet_${nom}_${matricule}_${date}.pdf`;

      // Sauvegarder le PDF
      pdf.save(fileName);
      
      console.log('PDF complet EIA généré avec succès:', fileName);

    } catch (error) {
      console.error('Erreur lors de la génération du PDF complet EIA:', error);
      
      // En cas d'erreur, essayer de générer un PDF de fallback
      try {
        console.log('Tentative de génération d\'un PDF de fallback...');
        await this.generateFallbackPdf(evaluation, competencesData, careerData, formationsData, agentInfo);
      } catch (fallbackError) {
        console.error('Erreur lors de la génération du PDF de fallback:', fallbackError);
        throw new Error('Impossible de générer le PDF EIA complet');
      }
    }
  }

  /**
   * Génère le contenu HTML optimisé pour jsPDF avec des styles améliorés
   */
  private generateOptimizedHtmlContent(content: string, templateName: string): string {
    // Optimiser le contenu HTML avant génération
    const optimizedContent = this.optimizeHtmlForPdf(content);
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          /* Styles de base optimisés pour jsPDF */
          body {
            font-family: Arial, sans-serif;
            font-size: 10pt;
            line-height: 1.3;
            color: #333;
            margin: 0;
            padding: 0;
            background: white;
          }
          
          /* Container principal */
          .document-container {
            width: 100%;
            max-width: none;
            margin: 0;
            padding: 0;
            background: white;
          }
          
          /* Gestion des sauts de page améliorée */
          .section {
            page-break-inside: avoid;
            break-inside: avoid;
            margin-bottom: 15px;
          }
          
          .main-category {
            page-break-before: always;
            page-break-inside: avoid;
            break-inside: avoid;
            margin-top: 20px;
          }
          
          .result-section {
            page-break-before: always;
            page-break-inside: avoid;
            break-inside: avoid;
            margin-top: 20px;
          }
          
          /* Tables optimisées pour jsPDF */
          .table-container {
            page-break-inside: avoid;
            break-inside: avoid;
            margin: 10px 0;
          }
          
          .data-table {
            page-break-inside: avoid;
            break-inside: avoid;
            width: 100%;
            border-collapse: collapse;
            font-size: 9pt;
          }
          
          .data-table th,
          .data-table td {
            border: 1px solid #ddd;
            padding: 8px;
            page-break-inside: avoid;
            break-inside: avoid;
            vertical-align: top;
          }
          
          .data-table th {
            background: #f8f9fa;
            font-weight: bold;
            text-align: center;
          }
          
          /* Colonnes spécifiques avec largeurs fixes */
          .criteria-col {
            width: 25%;
            vertical-align: top;
            text-align: center;
            font-weight: 500;
          }
          
          .expected-col {
            width: 60%;
            word-wrap: break-word;
            white-space: normal;
            text-align: left;
          }
          
          .score-col {
            width: 15%;
            vertical-align: middle;
            text-align: center;
            font-weight: bold;
            color: #39B54A;
          }
          
          /* Styles pour les rowspan */
          .data-table td[rowspan] {
            border-right: 2px solid #39B54A;
            background: #f8f9fa;
          }
          
          /* En-têtes et sections */
          .header {
            text-align: center;
            margin-bottom: 20px;
            padding-bottom: 10px;
            border-bottom: 2px solid #39B54A;
          }
          
          .header-title {
            color: #39B54A;
            font-size: 16pt;
            font-weight: bold;
            margin: 0;
            text-transform: uppercase;
          }
          
          .header-subtitle {
            color: #666;
            font-size: 10pt;
            margin: 5px 0 0 0;
          }
          
          /* Grille d'informations */
          .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
            background: #f8f9fa;
            padding: 12px;
            border-radius: 4px;
            border-left: 4px solid #39B54A;
            margin-bottom: 15px;
          }
          
          .info-row {
            display: flex;
            align-items: center;
            min-height: 20px;
          }
          
          .info-label {
            font-weight: bold;
            margin-right: 8px;
            min-width: 80px;
          }
          
          .info-value {
            color: #39B54A;
            font-weight: 500;
          }
          
          /* Résultats par catégorie */
          .category-result {
            background: #e8f5e8;
            padding: 10px 15px;
            margin: 15px 0;
            border-radius: 4px;
            border-left: 4px solid #39B54A;
          }
          
          .category-result-title {
            font-weight: bold;
            margin-bottom: 5px;
            color: #2c3e50;
          }
          
          .category-result-content {
            color: #39B54A;
            font-weight: 500;
          }
          
          /* Règles de page */
          @page {
            size: A4;
            margin: 20mm;
          }
          
          @media print {
            body { font-size: 10pt; }
            .section { page-break-inside: avoid; }
            .main-category { page-break-before: always; }
            .result-section { page-break-before: always; }
            .table-container { page-break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        ${optimizedContent}
      </body>
      </html>
    `;
  }

  /**
   * Optimise le contenu HTML pour une meilleure génération PDF
   */
  private optimizeHtmlForPdf(html: string): string {
    if (!html) return '';
    
    let optimized = html;
    
    // Supprimer les commentaires HTML
    optimized = optimized.replace(/<!--[\s\S]*?-->/g, '');
    
    // Nettoyer les espaces multiples
    optimized = optimized.replace(/\s+/g, ' ');
    
    // S'assurer que les tableaux ont des largeurs explicites
    optimized = optimized.replace(
      /<table([^>]*)>/g,
      '<table$1 style="width: 100%; border-collapse: collapse;">'
    );
    
    // Optimiser les cellules de tableau
    optimized = optimized.replace(
      /<td([^>]*)>/g,
      '<td$1 style="page-break-inside: avoid; break-inside: avoid;">'
    );
    
    // S'assurer que les rowspan sont bien appliqués
    optimized = optimized.replace(
      /<td([^>]*rowspan="\d+"[^>]*)>/g,
      '<td$1 style="page-break-inside: avoid; break-inside: avoid; vertical-align: top;">'
    );
    
    // Nettoyer les styles inline redondants
    optimized = optimized.replace(/style="[^"]*"/g, (match) => {
      // Supprimer les propriétés redondantes
      return match
        .replace(/margin:\s*0\s*;?\s*/g, '')
        .replace(/padding:\s*0\s*;?\s*/g, '')
        .replace(/border:\s*none\s*;?\s*/g, '');
    });
    
    return optimized.trim();
  }

  private async generateFallbackPdf(evaluation: any, competencesData: any[], careerData: any, formationsData: any[], agentInfo?: any): Promise<void> {
    console.log('Génération du PDF de fallback...');
    
    // Émettre les événements de progression pour le fallback
    this.progressEvent.emit({
      progress: 25,
      message: 'Génération du PDF de fallback...',
      currentStep: 1,
      totalSteps: 3
    });
    
    // Créer un HTML simple pour le fallback
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; font-size: 24px; margin-bottom: 30px; }
          .section { margin-bottom: 20px; }
          .section-title { font-size: 18px; font-weight: bold; margin-bottom: 10px; }
          .info { margin-bottom: 5px; }
        </style>
      </head>
      <body>
        <div class="header">ENTRETIEN INDIVIDUEL ANNUEL (EIA)</div>
        
        <div class="section">
          <div class="section-title">Informations de l'agent</div>
          <div class="info">Nom: ${evaluation.agent?.lastName || evaluation.agent?.last_name || 'Non renseigné'}</div>
          <div class="info">Prénom: ${evaluation.agent?.firstName || evaluation.agent?.first_name || 'Non renseigné'}</div>
          <div class="info">Matricule: ${evaluation.agent?.employeeId || evaluation.agent?.matricule || 'Non renseigné'}</div>
        </div>
        
        <div class="section">
          <div class="section-title">Évaluation</div>
          <div class="info">Note globale: ${evaluation.globalScored || 'Non évalué'}</div>
          <div class="info">Appréciation: ${evaluation.globalAppreciation || 'Non évalué'}</div>
        </div>
        
        <div class="section">
          <div class="section-title">Compétences (${competencesData?.length || 0})</div>
          ${competencesData?.map(comp => `
            <div class="info">- ${comp.name || comp.nom || 'Compétence'}: ${comp.realLevelCode || 'Non évalué'}</div>
          `).join('') || 'Aucune compétence évaluée'}
        </div>
        
        <div class="section">
          <div class="section-title">Formations (${formationsData?.length || 0})</div>
          ${formationsData?.map(formation => `
            <div class="info">- ${formation.name || formation.nom || 'Formation'}: ${formation.status || formation.statut || 'Non défini'}</div>
          `).join('') || 'Aucune formation planifiée'}
        </div>
      </body>
      </html>
    `;
    
    // Créer le conteneur
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.left = '-9999px';
    container.style.top = '-9999px';
    container.style.width = '210mm';
    container.style.height = 'auto';
    container.style.opacity = '0';
    container.style.pointerEvents = 'none';
    container.style.zIndex = '-1';
    container.innerHTML = html;
    document.body.appendChild(container);
    
    // Émettre la progression pour la conversion
    this.progressEvent.emit({
      progress: 75,
      message: 'Conversion en PDF...',
      currentStep: 2,
      totalSteps: 3
    });
    
    // Générer le PDF
    const canvas = await html2canvas(container, { 
      scale: 2,
      width: 794,
      height: 1123,
      useCORS: true,
      allowTaint: true
    });
    
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    
    // Émettre la progression finale
    this.progressEvent.emit({
      progress: 100,
      message: 'Sauvegarde du PDF...',
      currentStep: 3,
      totalSteps: 3
    });
    
    // Sauvegarder
    const nom = evaluation.agent?.lastName || evaluation.agent?.last_name || '';
    const matricule = evaluation.agent?.employeeId || evaluation.agent?.matricule || '';
    const date = new Date().toLocaleDateString('fr-FR').replace(/\//g, '-');
    const fileName = `EIA_Fallback_${nom}_${matricule}_${date}.pdf`;
    pdf.save(fileName);
    
    // Nettoyer
    document.body.removeChild(container);
    console.log('PDF de fallback généré avec succès!');
  }

  private async testTemplatesAccessibility(): Promise<void> {
    console.log('Test d\'accessibilité des templates...');
    
    for (const [key, url] of Object.entries(this.eiaTemplates)) {
      try {
        console.log(`Test du template ${key} (${url})...`);
        const response = await this.http.get(url, { responseType: 'text' }).toPromise();
        console.log(`✅ Template ${key} accessible (${response?.length || 0} caractères)`);
      } catch (error: any) {
        console.error(`❌ Template ${key} non accessible:`, error);
        throw new Error(`Template ${key} non accessible: ${error.message}`);
      }
    }
    
    console.log('✅ Tous les templates sont accessibles');
  }

  private async loadAllEiaTemplates(): Promise<{ [key: string]: string }> {
    const templates: { [key: string]: string } = {};
    
    try {
      console.log('loadAllEiaTemplates - Début du chargement');
      console.log('URLs des templates:', this.eiaTemplates);
      
      // Charger tous les templates en parallèle
      const templatePromises = Object.entries(this.eiaTemplates).map(async ([key, url]) => {
        console.log(`Chargement du template ${key} depuis ${url}...`);
        try {
          const html = await this.http.get(url, { responseType: 'text' }).toPromise();
          console.log(`Template ${key} chargé avec succès (${html?.length || 0} caractères)`);
          return [key, html!];
        } catch (templateError: any) {
          console.error(`Erreur lors du chargement du template ${key}:`, templateError);
          throw templateError;
        }
      });
      
      console.log('Attente de la résolution de tous les templates...');
      const results = await Promise.all(templatePromises);
      
      results.forEach(([key, html]) => {
        templates[key] = html;
      });
      
      console.log('Templates chargés:', Object.keys(templates));
      return templates;
    } catch (error: any) {
      console.error('Erreur lors du chargement des templates:', error);
      console.error('Stack trace:', error.stack);
      throw error;
    }
  }

  private async populateAllTemplates(
    templates: { [key: string]: string }, 
    evaluation: any, 
    competencesData: any[], 
    careerData: any, 
    formationsData: any[],
    agentInfo?: any
  ): Promise<{ [key: string]: string }> {
    console.log('populateAllTemplates - Début de la population');
    console.log('Templates reçus:', Object.keys(templates));
    console.log('Données reçues:');
    console.log('- evaluation:', evaluation);
    console.log('- competencesData:', competencesData);
    console.log('- careerData:', careerData);
    console.log('- formationsData:', formationsData);

    const populatedTemplates: { [key: string]: string } = {};

    // Données communes pour tous les templates
    const agentName = agentInfo?.agentName || evaluation?.agent?.lastName || evaluation?.agent?.name || 'N/A';
    const agentFirstName = agentInfo?.agentFirstName || evaluation?.agent?.firstName || evaluation?.agent?.firstName || 'N/A';
    const agentMatricule = agentInfo?.agentMatricule || evaluation?.agent?.matricule || evaluation?.agent?.employeeId || 'N/A';
    const agentStructure = agentInfo?.agentStructure || evaluation?.agent?.orgEntity || evaluation?.agent?.organizationalEntityCode || 'N/A';
    const agentPosition = agentInfo?.agentPosition || evaluation?.agent?.position || evaluation?.agent?.poste || 'N/A';
    const agentCategory = agentInfo?.agentCategory || evaluation?.agent?.category || evaluation?.agent?.categoryCode || 'N/A';

    console.log('Données communes préparées:');
    console.log('- agentName:', agentName);
    console.log('- agentFirstName:', agentFirstName);
    console.log('- agentMatricule:', agentMatricule);

    // Traitement de chaque template avec des contextes spécifiques
    for (const [templateName, templateContent] of Object.entries(templates)) {
      console.log(`\nTraitement du template: ${templateName}`);

      let populatedTemplate = templateContent;

      // Création des contextes spécifiques pour chaque template
      if (templateName === 'synthese') {
        const isSubmitted = evaluation?.typeSheet === 'submitted';
        const appreciation = evaluation?.globalAppreciation || evaluation?.appreciation || '';
        
        const ctxSynthese = {
          // Informations de base
          last_name: agentName,
          first_name: agentFirstName,
          matricule: agentMatricule,
          structure: agentStructure,
          poste: agentPosition,
          categorie: agentCategory,
          anciennete_poste: evaluation?.agent?.seniorityInPosition || '',
          anciennete_categorie: evaluation?.agent?.seniorityInCategory || '',

          // Notes et appréciations
          note_competences: (isSubmitted ? evaluation?.submittedScore : evaluation?.normalScore) || '',
          note_globale: (isSubmitted ? evaluation?.submittedAppreciation : evaluation?.normalAppreciation) || '',

          // Cases à cocher pour l'appréciation
          appreciation_exceptionnelle: appreciation === 'Exceptionnelle' ? 'checked' : 'unchecked',
          appreciation_significative: appreciation === 'Significative' ? 'checked' : 'unchecked',
          appreciation_normale: /Normale|Conforme/.test(appreciation) ? 'checked' : 'unchecked',
          appreciation_insuffisante: appreciation === 'Insuffisante' ? 'checked' : 'unchecked',

          // Mobilité
          mobilite_oui: evaluation?.mobilityProposal === true ? 'checked' : 'unchecked',
          mobilite_non: evaluation?.mobilityProposal === false ? 'checked' : 'unchecked',
          commentaire_mobilite: evaluation?.mobilityComment || '',
          commentaire_contribution: evaluation?.submittedJustificationCommentEvaluation || evaluation?.normalJustificationCommentEvaluation || '',

          // Commentaires et signatures
          commentaire_n1: evaluation?.nPlusOne?.comment || '',
          date_n1: evaluation?.nPlusOne?.completedAt || '',
          signature_n1: [evaluation?.nPlusOne?.lastName, evaluation?.nPlusOne?.firstName].filter(Boolean).join(' ') || '',

          commentaire_agent: evaluation?.agent?.comment || '',
          date_agent: evaluation?.agent?.acceptedAt || '',
          signature_agent: [evaluation?.agent?.lastName, evaluation?.agent?.firstName].filter(Boolean).join(' ') || '',

          commentaire_n2: evaluation?.nPlusTwo?.comment || '',
          date_n2: evaluation?.nPlusTwo?.approvedAt || '',
          signature_n2: [evaluation?.nPlusTwo?.lastName, evaluation?.nPlusTwo?.firstName].filter(Boolean).join(' ') || ''
        };

        console.log('Contexte synthèse créé:', ctxSynthese);
        populatedTemplate = this.renderTemplate(templateContent, ctxSynthese);
        console.log('Template synthese: Rendu avec contexte spécifique');
        console.log('Placeholders restants après rendu:', populatedTemplate.match(/\{\{[^}]+\}\}/g));

      } else if (templateName === 'tenueDuPoste') {
        // Recherche des catégories Savoir-faire et Savoir-être avec fallback sur workbooks
        const norm = (s: string) => s?.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
        const savoirFaire = evaluation?.categories?.find((c: any) => 
          norm(c.title).includes('savoir') && norm(c.title).includes('faire')
        ) || evaluation?.categories?.find((c: any) => 
          norm(c.name).includes('savoir') && norm(c.name).includes('faire')
        ) || evaluation?.workbooks?.find((w: any) => 
          norm(w.title).includes('savoir') && norm(w.title).includes('faire')
        );
        const savoirEtre = evaluation?.categories?.find((c: any) => 
          norm(c.title).includes('savoir') && (norm(c.title).includes('etre') || norm(c.title).includes('être'))
        ) || evaluation?.categories?.find((c: any) => 
          norm(c.name).includes('savoir') && (norm(c.name).includes('etre') || norm(c.name).includes('être'))
        ) || evaluation?.workbooks?.find((w: any) => 
          norm(w.title).includes('savoir') && (norm(w.title).includes('etre') || norm(w.title).includes('être'))
        );

        console.log('Catégories trouvées:', { savoirFaire, savoirEtre });

        const ctxTenue = {
          // Informations de l'agent
          agent_last_name: agentName,
          agent_first_name: agentFirstName,
          agent_matricule: agentMatricule,
          agent_structure: agentStructure,
          agent_poste: agentPosition,
          agent_categorie: agentCategory,

          // Sections Savoir-faire avec fallback sur sheets
          savoir_faire_sections: (savoirFaire?.sections || savoirFaire?.sheets || [])
            .map((s: any) => this.buildSectionHTML(s)).join(''),
          savoir_faire_score_total: this.calculateSavoirFaireScores(evaluation).total,
          savoir_faire_score_max: this.calculateSavoirFaireScores(evaluation).max,
          savoir_faire_appreciation: this.calculateSavoirFaireScores(evaluation).appreciation,

          // Sections Savoir-être avec fallback sur sheets
          savoir_etre_sections: (savoirEtre?.sections || savoirEtre?.sheets || [])
            .map((s: any) => this.buildSectionHTML(s)).join(''),
          savoir_etre_score_total: this.calculateSavoirEtreScores(evaluation).total,
          savoir_etre_score_max: this.calculateSavoirEtreScores(evaluation).max,
          savoir_etre_appreciation: this.calculateSavoirEtreScores(evaluation).appreciation,

          // Scores totaux
          tenue_poste_score_total: this.calculateTenuePosteScores(evaluation).total,
          tenue_poste_score_max: (savoirFaire?.category_max_score || savoirFaire?.maxScore || 0) + (savoirEtre?.category_max_score || savoirEtre?.maxScore || 0),
          tenue_poste_appreciation: evaluation?.globalAppreciation || evaluation?.appreciation || ''
        };

        console.log('Contexte tenue du poste créé:', ctxTenue);
        populatedTemplate = this.renderTemplate(templateContent, ctxTenue);
        console.log('Template tenueDuPoste: Rendu avec contexte spécifique');
        console.log('Placeholders restants après rendu:', populatedTemplate.match(/\{\{[^}]+\}\}/g));

      } else if (templateName === 'competences') {
        // Calcul des statistiques des compétences
        const competencesCount = competencesData?.length || 0;
        const competencesMaitrisees = competencesData?.filter((c: any) => {
          const realLevel = c.realLevelCode || c.realLevel?.code || c.realLevel || 0;
          const requiredLevel = c.requiredLevel?.requiredLevelCode || c.requiredLevelCode || c.requiredLevel || 0;
          return realLevel >= requiredLevel;
        }).length || 0;
        const competencesAAmeliorer = competencesCount - competencesMaitrisees;

        const ctxCompetences = {
          // Informations de l'agent
          agent_last_name: agentName,
          agent_first_name: agentFirstName,
          agent_matricule: agentMatricule,
          agent_structure: agentStructure,
          agent_poste: agentPosition,
          agent_categorie: agentCategory,

          // Indicateurs de compétences
          competences_indicators: this.buildCompetencesIndicators(competencesData),
          competences_count: competencesCount,
          competences_maitrisees: competencesMaitrisees,
          competences_a_ameliorer: competencesAAmeliorer,
          competences_appreciation: evaluation?.globalAppreciation || evaluation?.appreciation || ''
        };

        console.log('Contexte compétences créé:', ctxCompetences);
        populatedTemplate = this.renderTemplate(templateContent, ctxCompetences);
        console.log('Template competences: Rendu avec contexte spécifique');
        console.log('Placeholders restants après rendu:', populatedTemplate.match(/\{\{[^}]+\}\}/g));

      } else if (templateName === 'formations') {
        const ctxFormations = {
          // Informations de l'agent
          agent_last_name: agentName,
          agent_first_name: agentFirstName,
          agent_matricule: agentMatricule,
          agent_structure: agentStructure,
          agent_poste: agentPosition,
          agent_categorie: agentCategory,

          // Indicateurs de formations
          formations_indicators: this.buildFormationsIndicators(formationsData),
          formations_count: formationsData?.length || 0,
          formations_realisees: formationsData?.filter((f: any) => f.status === 'completed' || f.status === 'realisee').length || 0,
          formations_en_cours: formationsData?.filter((f: any) => f.status === 'in_progress' || f.status === 'en_cours').length || 0,
          formations_planifiees: formationsData?.filter((f: any) => f.status === 'planned' || f.status === 'planifiee').length || 0,
          formations_budget: formationsData?.reduce((sum: number, f: any) => sum + (f.budget || 0), 0) || 0
        };

        console.log('Contexte formations créé:', ctxFormations);
        populatedTemplate = this.renderTemplate(templateContent, ctxFormations);
        console.log('Template formations: Rendu avec contexte spécifique');
        console.log('Placeholders restants après rendu:', populatedTemplate.match(/\{\{[^}]+\}\}/g));

      } else if (templateName === 'carriere') {
        const ctxCarriere = {
          // Informations de l'agent
          agent_last_name: agentName,
          agent_first_name: agentFirstName,
          agent_matricule: agentMatricule,
          agent_structure: agentStructure,
          agent_poste: agentPosition,
          agent_categorie: agentCategory,

          // Questions et réponses de carrière
          carriere_questions_reponses: this.buildCareerQuestionsReponses(careerData),
          carriere_objectifs: evaluation?.careerObjectives || '',
          carriere_horizon: evaluation?.careerHorizon || '',
          carriere_mobilite: evaluation?.mobilityType || '',
          carriere_domaine: evaluation?.interestDomain || '',
          carriere_actions: evaluation?.priorityActions || ''
        };

        console.log('Contexte carrière créé:', ctxCarriere);
        populatedTemplate = this.renderTemplate(templateContent, ctxCarriere);
        console.log('Template carriere: Rendu avec contexte spécifique');
        console.log('Placeholders restants après rendu:', populatedTemplate.match(/\{\{[^}]+\}\}/g));
      }

      console.log(`Template ${templateName}: Population terminée`);
      populatedTemplates[templateName] = populatedTemplate;
    }

    console.log('populateAllTemplates - Fin de la population');
    return populatedTemplates;
  }

  // Cette méthode n'est plus utilisée car remplacée par renderTemplate avec des contextes spécifiques
  private replaceStaticData(template: string, data: any): string {
    console.log('replaceStaticData - méthode obsolète, utilisation de renderTemplate recommandée');
    return template;
  }

  private injectEvaluationData(template: string, evaluation: any): string {
    console.log('injectEvaluationData - evaluation:', evaluation);
    
    // Pour le template "Tenue du poste", générer le contenu HTML des sections
    if (template.includes('Tenue du Poste')) {
      // Générer les sections pour "Savoir & Savoir Faire"
      const savoirFaireSections = this.generateSavoirFaireSections(evaluation);
      template = template.replace('{{savoir_faire_sections}}', savoirFaireSections);
      
      // Générer les sections pour "Savoir Être"
      const savoirEtreSections = this.generateSavoirEtreSections(evaluation);
      template = template.replace('{{savoir_etre_sections}}', savoirEtreSections);
      
      // Calculer et injecter les scores pour chaque catégorie
      const savoirFaireScores = this.calculateSavoirFaireScores(evaluation);
      template = template.replace('{{savoir_faire_score_total}}', savoirFaireScores.total.toString());
      template = template.replace('{{savoir_faire_score_max}}', savoirFaireScores.max.toString());
      template = template.replace('{{savoir_faire_appreciation}}', savoirFaireScores.appreciation);
      
      const savoirEtreScores = this.calculateSavoirEtreScores(evaluation);
      template = template.replace('{{savoir_etre_score_total}}', savoirEtreScores.total.toString());
      template = template.replace('{{savoir_etre_score_max}}', savoirEtreScores.max.toString());
      template = template.replace('{{savoir_etre_appreciation}}', savoirEtreScores.appreciation);
      
      // Injecter aussi les scores globaux
      const globalScores = this.calculateTenuePosteScores(evaluation);
      template = template.replace('{{tenue_poste_score_total}}', globalScores.total.toString());
      template = template.replace('{{tenue_poste_score_max}}', globalScores.max.toString());
      template = template.replace('{{tenue_poste_appreciation}}', globalScores.appreciation);
    }
    
    // Pour les autres templates d'évaluation, remplacer les scores dans les cellules appropriées
    if (evaluation.workbooks) {
      evaluation.workbooks.forEach((workbook: any) => {
        if (workbook.sheets) {
          workbook.sheets.forEach((sheet: any) => {
            if (sheet.indicators) {
              sheet.indicators.forEach((indicator: any) => {
                // Chercher la cellule correspondante dans le template
                const indicatorText = indicator.label || '';
                if (indicatorText) {
                  // Remplacer le texte de l'indicateur par le score sélectionné
                  const selectedLevel = indicator.indicatorLevels?.find((level: any) => 
                    indicator.selectedScore == level.score
                  );
                  
                  if (selectedLevel) {
                    // Remplacer le texte de l'indicateur par le score
                    const scoreText = `${selectedLevel.score}`;
                    template = template.replace(
                      new RegExp(indicatorText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'),
                      scoreText
                    );
                  }
                }
              });
            }
          });
        }
      });
    }
    
    return template;
  }

  private injectCompetencesData(template: string, competencesData: any[]): string {
    console.log('injectCompetencesData - competencesData:', competencesData);
    
    // Pour le template "Compétences", générer le contenu HTML des compétences
    if (template.includes('Compétences') || template.includes('COMPETENCES')) {
      const competencesHtml = this.generateCompetencesIndicators(competencesData);
      template = template.replace('{{competences_indicators}}', competencesHtml);
      
      // Injecter aussi les statistiques
      const stats = this.calculateCompetencesStats(competencesData);
      template = template.replace('{{competences_count}}', stats.count.toString());
      template = template.replace('{{competences_maitrisees}}', stats.maitrisees.toString());
      template = template.replace('{{competences_a_ameliorer}}', stats.aAmeliorer.toString());
      template = template.replace('{{competences_appreciation}}', stats.appreciation);
    }
    
    // Pour les autres templates, remplacer les données de compétences dans le template
    if (competencesData && competencesData.length > 0) {
      competencesData.forEach((comp: any, index: number) => {
        // Remplacer les données de compétences dans le template
        const compName = comp.name || comp.nom || '';
        const requiredLevel = comp.requiredLevel?.requiredLevelCode || '';
        const realLevel = comp.realLevelCode || '';
        
        // Chercher et remplacer les données dans le template
        if (compName) {
          template = template.replace(
            new RegExp(`Compétence ${index + 1}`, 'g'),
            compName
          );
        }
        
        if (requiredLevel) {
          template = template.replace(
            new RegExp(`Niveau requis ${index + 1}`, 'g'),
            requiredLevel
          );
        }
        
        if (realLevel) {
          template = template.replace(
            new RegExp(`Niveau réel ${index + 1}`, 'g'),
            realLevel
          );
        }
      });
    }
    
    return template;
  }

  private injectFormationsData(template: string, formationsData: any[]): string {
    console.log('injectFormationsData - formationsData:', formationsData);
    
    // Pour le template "Formations", générer le contenu HTML des formations
    if (template.includes('Formations') || template.includes('FORMATIONS')) {
      const formationsHtml = this.generateFormationsIndicators(formationsData);
      template = template.replace('{{formations_indicators}}', formationsHtml);
      
      // Injecter aussi les statistiques
      const stats = this.calculateFormationsStats(formationsData);
      template = template.replace('{{formations_count}}', stats.count.toString());
      template = template.replace('{{formations_realisees}}', stats.realisees.toString());
      template = template.replace('{{formations_en_cours}}', stats.enCours.toString());
      template = template.replace('{{formations_planifiees}}', stats.planifiees.toString());
      template = template.replace('{{formations_budget}}', stats.budget);
    }
    
    // Pour les autres templates, remplacer les données de formations dans le template
    if (formationsData && formationsData.length > 0) {
      formationsData.forEach((formation: any, index: number) => {
        // Remplacer les données de formations dans le template
        const formationName = formation.name || formation.nom || '';
        const formationType = formation.type || '';
        const formationStatus = formation.status || formation.statut || '';
        const formationDate = formation.date || '';
        
        // Chercher et remplacer les données dans le template
        if (formationName) {
          template = template.replace(
            new RegExp(`Formation ${index + 1}`, 'g'),
            formationName
          );
        }
        
        if (formationType) {
          template = template.replace(
            new RegExp(`Type ${index + 1}`, 'g'),
            formationType
          );
        }
        
        if (formationStatus) {
          template = template.replace(
            new RegExp(`Statut ${index + 1}`, 'g'),
            formationStatus
          );
        }
        
        if (formationDate) {
          template = template.replace(
            new RegExp(`Date ${index + 1}`, 'g'),
            formationDate
          );
        }
      });
    }
    
    return template;
  }

  private injectCareerData(template: string, careerData: any): string {
    console.log('injectCareerData - careerData:', careerData);
    
    // Pour le template "Carrière", générer le contenu HTML de la carrière
    if (template.includes('Carrière') || template.includes('CARRIERE')) {
      const questionsReponsesHtml = this.generateCareerQuestionsReponses(careerData);
      template = template.replace('{{carriere_questions_reponses}}', questionsReponsesHtml);
      
      const objectifsHtml = this.generateCareerObjectifs(careerData);
      template = template.replace('{{carriere_objectifs}}', objectifsHtml);
      
      // Injecter aussi les synthèses
      const synthese = this.calculateCareerSynthese(careerData);
      template = template.replace('{{carriere_horizon}}', synthese.horizon);
      template = template.replace('{{carriere_mobilite}}', synthese.mobilite);
      template = template.replace('{{carriere_domaine}}', synthese.domaine);
      template = template.replace('{{carriere_actions}}', synthese.actions);
    }
    
    // Pour les autres templates, remplacer les données de carrière dans le template
    if (careerData && careerData.answers) {
      careerData.answers.forEach((answer: any, index: number) => {
        const question = answer.question || '';
        const response = answer.response || answer.answer || '';
        
        // Remplacer les données de carrière dans le template
        if (question) {
          template = template.replace(
            new RegExp(`Question carrière ${index + 1}`, 'g'),
            question
          );
        }
        
        if (response) {
          template = template.replace(
            new RegExp(`Réponse carrière ${index + 1}`, 'g'),
            response
          );
        }
      });
    }
    
    return template;
  }

  private injectObjectifsData(template: string, evaluation: any): string {
    console.log('injectObjectifsData - evaluation:', evaluation);
    
    // Injecter les objectifs depuis l'évaluation
    if (evaluation.objectives || evaluation.objectifs) {
      const objectives = evaluation.objectives || evaluation.objectifs || [];
      objectives.forEach((objective: any, index: number) => {
        const objectiveText = objective.description || objective.objectif || '';
        const target = objective.target || objective.cible || '';
        const deadline = objective.deadline || objective.delai || '';
        
        // Remplacer les données d'objectifs dans le template
        if (objectiveText) {
          template = template.replace(
            new RegExp(`Objectif ${index + 1}`, 'g'),
            objectiveText
          );
        }
        
        if (target) {
          template = template.replace(
            new RegExp(`Cible ${index + 1}`, 'g'),
            target
          );
        }
        
        if (deadline) {
          template = template.replace(
            new RegExp(`Échéance ${index + 1}`, 'g'),
            deadline
          );
        }
      });
    }
    
    return template;
  }









  private buildCarriereContent(careerData: any): string {
    if (!careerData) {
      return 'Aucune donnée de carrière disponible';
    }

    let content = '<h4>Objectifs de carrière</h4>';
    
    if (careerData.answers && careerData.answers.length > 0) {
      careerData.answers.forEach((answer: any, index: number) => {
        content += `<div style="margin: 10px 0;">`;
        content += `<strong>Question ${index + 1}:</strong> ${answer.question || ''}<br>`;
        content += `<strong>Réponse:</strong> ${answer.response || answer.answer || 'Non renseigné'}`;
        content += `</div>`;
      });
    } else {
      content += '<p>Aucun objectif de carrière défini</p>';
    }
    
    return content;
  }

  private getSyntheseNote(evaluation: any): string {
    return evaluation.globalScored?.toString() || '0';
  }

  private getSyntheseMax(evaluation: any): string {
    return evaluation.globalMaxScore?.toString() || '0';
  }

  private getSyntheseAppreciation(evaluation: any): string {
    return evaluation.globalAppreciation || this.getScoreAppreciation(evaluation.globalScored);
  }

  private getScoreAppreciation(score: number | string): string {
    const numScore = typeof score === 'string' ? parseFloat(score) : score;
    
    if (numScore >= 85) {
      return 'Exceptionnelle';
    } else if (numScore >= 70) {
      return 'Significative';
    } else if (numScore >= 50) {
      return 'Normale / Conforme';
    } else {
      return 'Insuffisante';
    }
  }

  private getCampaignPeriod(evaluation: any): string {
    if (evaluation.campaign) {
      const startDate = evaluation.campaign.startDate || evaluation.campaign.start_date;
      const endDate = evaluation.campaign.endDate || evaluation.campaign.end_date;
      if (startDate && endDate) {
        return `${startDate} au ${endDate}`;
      }
    }
    return 'Non défini';
  }



  private injectSyntheseVariables(html: string, syntheseData: any): string {
    let result = html;
    
    // Mapping des variables pour la synthèse globale avec les vraies données de l'API
    const variableMapping: { [key: string]: string } = {
      // Informations agent - utiliser les mêmes noms que le template HTML
      'last_name': syntheseData.agent?.lastName || syntheseData.agent?.last_name || '',
      'first_name': syntheseData.agent?.firstName || syntheseData.agent?.first_name || '',
      'matricule': syntheseData.agent?.employeeId || syntheseData.agent?.matricule || '',
      'structure': syntheseData.agent?.organizationalEntityCode || syntheseData.agent?.structure || '',
      'poste': syntheseData.agent?.position || syntheseData.agent?.poste || '',
      'categorie': syntheseData.agent?.categoryCode || syntheseData.agent?.categorie || '',
      'anciennete_poste': syntheseData.agent?.seniorityInPosition || syntheseData.agent?.anciennete_poste || '',
      'anciennete_categorie': syntheseData.agent?.seniorityInCategory || syntheseData.agent?.anciennete_categorie || '',
      
      // Notes de synthèse - utiliser normalResult
      'note_competences': this.getNormalResultValue(syntheseData.normalResult, 'note'),
      'note_globale': syntheseData.normalScore ? this.getScoreAppreciation(syntheseData.normalScore) : 'Non évalué',
      
      // Appréciations - déterminer quelle appréciation est sélectionnée
      'appreciation_exceptionnelle': this.getAppreciationClass(syntheseData.normalScore, 'Exceptionnelle'),
      'appreciation_significative': this.getAppreciationClass(syntheseData.normalScore, 'Significative'),
      'appreciation_normale': this.getAppreciationClass(syntheseData.normalScore, 'Normale'),
      'appreciation_insuffisante': this.getAppreciationClass(syntheseData.normalScore, 'Insuffisante'),
      
      // Mobilité
      'mobilite_oui': syntheseData.mobilityProposal === true ? 'checked' : 'unchecked',
      'mobilite_non': syntheseData.mobilityProposal === false ? 'checked' : 'unchecked',
      
      // Commentaires
      'commentaire_mobilite': syntheseData.mobilityComment || '',
      'commentaire_contribution': syntheseData.submittedJustificationCommentEvaluation || '',
      'commentaire_n1': syntheseData.nPlusOne?.comment || '',
      'commentaire_agent': syntheseData.comment || syntheseData.agent?.comment || '',
      'commentaire_n2': syntheseData.nPlusTwo?.comment || '',
      
      // Signatures et dates
      'date_n1': syntheseData.nPlusOne?.completedAt || '',
      'signature_n1': `${syntheseData.nPlusOne?.firstName || ''} ${syntheseData.nPlusOne?.lastName || ''}`.trim(),
      'date_agent': syntheseData.acceptedAt || syntheseData.agent?.acceptedAt || '',
      'signature_agent': `${syntheseData.agent?.firstName || syntheseData.agent?.first_name || ''} ${syntheseData.agent?.lastName || syntheseData.agent?.last_name || ''}`.trim(),
      'date_n2': syntheseData.nPlusTwo?.approvedAt || '',
      'signature_n2': `${syntheseData.nPlusTwo?.firstName || syntheseData.nPlusTwo?.first_name || ''} ${syntheseData.nPlusTwo?.lastName || syntheseData.nPlusTwo?.last_name || ''}`.trim()
    };

    // Remplacement des variables dans le template
    Object.keys(variableMapping).forEach(key => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      result = result.replace(regex, variableMapping[key]);
    });

    return result;
  }

  private getNormalResultValue(normalResult: any, key: string): string {
    try {
      if (normalResult && normalResult !== null) {
        const parsed = typeof normalResult === 'string' ? JSON.parse(normalResult) : normalResult;
        return parsed[key]?.toString() || '0';
      }
      return '0';
    } catch (error) {
      console.error('Erreur lors du parsing de normalResult:', error);
      return '0';
    }
  }

  private getAppreciationClass(normalScore: string, expectedAppreciation: string): string {
    if (!normalScore || normalScore === '0' || normalScore === 'Non évalué') {
      return 'unchecked';
    }
    
    // Convertir le score en appréciation pour la comparaison
    const score = parseFloat(normalScore);
    let actualAppreciation = '';
    
    if (score >= 85) {
      actualAppreciation = 'Exceptionnelle';
    } else if (score >= 70) {
      actualAppreciation = 'Significative';
    } else if (score >= 50) {
      actualAppreciation = 'Normale';
    } else {
      actualAppreciation = 'Insuffisante';
    }
    
    // Comparer l'appréciation calculée avec celle attendue
    if (actualAppreciation === expectedAppreciation) {
      return 'checked';
    }
    
    return 'unchecked';
  }

  private injectVariables(html: string, data: any): string {
    let result = html;
    // Mapping des variables vers les IDs du template
    const variableMapping: { [key: string]: string } = {
      // Informations employé
      'nom': data.nom || data.lastName || '',
      'prenoms': data.prenoms || data.firstName || '',
      'matricule': data.matricule || data.employeeId || '',
      'date-embauche': data.dateEmbauche || data.hireDate || '',
      'poste': data.poste || data.profile || '',
      'direction': data.direction || '',
      'structure': data.structure || '',
      // Informations responsable
      'responsable-nom': data.responsable || data.managerName || '',
      'responsable-matricule': data.responsableMatricule || data.managerId || '',
      // Informations document
      'year': new Date().getFullYear().toString(),
      'document-date': new Date().toLocaleDateString('fr-FR'),
      'version': '00',
      'agent-date': new Date().toLocaleDateString('fr-FR'),
      'categorie': data.categorie || 'B3'
    };
    console.log('Valeur de categorie transmise:', data.categorie);
    // Injection des variables dans les spans/divs avec ID spécifiques
    Object.keys(variableMapping).forEach(key => {
      const regexSpan = new RegExp(`<span id="${key}">[^<]*</span>`, 'g');
      result = result.replace(regexSpan, `<span id="${key}">${variableMapping[key]}</span>`);
      const regexDiv = new RegExp(`<div id="${key}">[^<]*</div>`, 'g');
      result = result.replace(regexDiv, `<div id="${key}">${variableMapping[key]}</div>`);
      // Remplacement direct des {{key}} et {{ key }}
      const regexMustache = new RegExp(`{{${key}}}`, 'g');
      result = result.replace(regexMustache, variableMapping[key]);
      const regexMustacheSpace = new RegExp(`{{\s*${key}\s*}}`, 'g');
      result = result.replace(regexMustacheSpace, variableMapping[key]);
    });
    console.log('HTML après injection des variables:', result);
    return result;
  }

  private buildObjectivesRows(objectifs: any[]): string {
    return objectifs.map(obj => `
      <tr>
        <td class="code-cell">${obj.code || obj.reference || obj.codeObjectif || ''}</td>
        <td class="objective-cell">${obj.objectif || obj.description || obj.objectifsIndividuels || ''}</td>
        <td class="target-cell">${obj.cible || obj.cibles || obj.target || ''}</td>
        <td class="deadline-cell">${obj.delai || obj.deadline || obj.date || obj.echeance || ''}</td>
      </tr>
    `).join('');
  }

  private generateTenuePosteIndicators(evaluation: any): string {
    let indicatorsHtml = '';
    
    if (evaluation.workbooks) {
      evaluation.workbooks.forEach((workbook: any) => {
        if (workbook.sheets) {
          workbook.sheets.forEach((sheet: any) => {
            if (sheet.indicators) {
              sheet.indicators.forEach((indicator: any) => {
                // Générer les niveaux attendus
                let expectedLevelsHtml = '';
                if (indicator.indicatorLevels && indicator.indicatorLevels.length > 0) {
                  expectedLevelsHtml = '<ul class="expected-levels">';
                  indicator.indicatorLevels.forEach((level: any) => {
                    expectedLevelsHtml += `<li>${level.label || level.indicatorLevelTitle || ''}</li>`;
                  });
                  expectedLevelsHtml += '</ul>';
                }
                
                // Trouver le niveau sélectionné
                const selectedLevel = indicator.indicatorLevels?.find((level: any) => 
                  indicator.selectedScore == level.score
                );
                
                const scoreText = selectedLevel ? 
                  `${selectedLevel.appreciation || selectedLevel.label || ''} (${selectedLevel.score})` : 
                  'Non évalué';
                
                indicatorsHtml += `
                  <tr>
                    <td class="criteria-col">${indicator.label || ''}</td>
                    <td class="expected-col">${expectedLevelsHtml}</td>
                    <td class="score-col">${scoreText}</td>
                  </tr>
                `;
              });
            }
          });
        }
      });
    }
    
    return indicatorsHtml;
  }

  private generateSavoirFaireSections(evaluation: any): string {
    let sectionsHtml = '';
    
    // Chercher la catégorie "Savoir & Savoir Faire"
    const savoirFaireCategory = this.findCategoryByTitle(evaluation, 'Savoir & Savoir Faire');
    
    if (savoirFaireCategory && savoirFaireCategory.sections) {
      savoirFaireCategory.sections.forEach((section: any) => {
        sectionsHtml += this.generateSectionHtml(section, 'Savoir & Savoir Faire');
      });
    }
    
    return sectionsHtml;
  }

  private generateSavoirEtreSections(evaluation: any): string {
    let sectionsHtml = '';
    
    // Chercher la catégorie "Savoir Être"
    const savoirEtreCategory = this.findCategoryByTitle(evaluation, 'Savoir Être');
    
    if (savoirEtreCategory && savoirEtreCategory.sections) {
      savoirEtreCategory.sections.forEach((section: any) => {
        sectionsHtml += this.generateSectionHtml(section, 'Savoir Être');
      });
    }
    
    return sectionsHtml;
  }

  private findCategoryByTitle(evaluation: any, title: string): any {
    // Chercher dans evaluation.categories (structure mappée)
    if (evaluation.categories) {
      return evaluation.categories.find((cat: any) => 
        cat.title && cat.title.toLowerCase().includes(title.toLowerCase())
      );
    }
    
    // Chercher dans evaluation.workbooks (structure API)
    if (evaluation.workbooks) {
      return evaluation.workbooks.find((workbook: any) => 
        workbook.title && workbook.title.toLowerCase().includes(title.toLowerCase())
      );
    }
    
    return null;
  }

  private generateSectionHtml(section: any, categoryType: string): string {
    let sectionHtml = `
      <div class="section">
        <div class="section-title">${section.title || ''}</div>
        <div class="notation-info">
          Notation : 50 Insuffisant ; 75 Point à améliorer ; 100 Adéquat/Normal/Réalisé ; 125 Point fort ; 150 Exceptionnel
        </div>
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th class="criteria-col">Critère</th>
                <th class="expected-col">Niveau attendu</th>
                <th class="score-col">Score & Appréciation</th>
              </tr>
            </thead>
            <tbody>
    `;
    
    // Générer les lignes pour les indicateurs/blocks
    if (section.blocks) {
      section.blocks.forEach((block: any) => {
        sectionHtml += this.generateIndicatorRow(block);
      });
    } else if (section.indicators) {
      section.indicators.forEach((indicator: any) => {
        sectionHtml += this.generateIndicatorRow(indicator);
      });
    }
    
    sectionHtml += `
            </tbody>
          </table>
        </div>
      </div>
    `;
    
    return sectionHtml;
  }

  private generateIndicatorRow(indicator: any): string {
    // Générer les niveaux attendus
    let expectedLevelsHtml = '';
    if (indicator.objectives) {
      expectedLevelsHtml = '<ul class="expected-levels">';
      indicator.objectives.forEach((objective: any) => {
        expectedLevelsHtml += `<li>${objective.title || ''}</li>`;
      });
      expectedLevelsHtml += '</ul>';
    } else if (indicator.indicatorLevels) {
      expectedLevelsHtml = '<ul class="expected-levels">';
      indicator.indicatorLevels.forEach((level: any) => {
        expectedLevelsHtml += `<li>${level.label || level.indicatorLevelTitle || ''}</li>`;
      });
      expectedLevelsHtml += '</ul>';
    }
    
    // Trouver le niveau sélectionné
    let selectedLevel = null;
    if (indicator.objectives) {
      selectedLevel = indicator.objectives.find((obj: any) => 
        indicator.selectedScore == obj.score
      );
    } else if (indicator.indicatorLevels) {
      selectedLevel = indicator.indicatorLevels.find((level: any) => 
        indicator.selectedScore == level.score
      );
    }
    
    const scoreText = selectedLevel ? 
      `${selectedLevel.title || selectedLevel.appreciation || selectedLevel.label || ''} (${selectedLevel.score})` : 
      'Non évalué';
    
    return `
      <tr>
        <td class="criteria-col">${indicator.label || ''}</td>
        <td class="expected-col">${expectedLevelsHtml}</td>
        <td class="score-col">${scoreText}</td>
      </tr>
    `;
  }

  private calculateSavoirFaireScores(evaluation: any): { total: number; max: number; appreciation: string } {
    let totalScore = 0;
    let indicatorCount = 0;
    let maxPossibleScore = 0;

    const savoirFaireCategory = this.findCategoryByTitle(evaluation, 'Savoir & Savoir Faire');
    
    if (savoirFaireCategory && savoirFaireCategory.sections) {
      savoirFaireCategory.sections.forEach((section: any) => {
        if (section.blocks) {
          section.blocks.forEach((block: any) => {
            indicatorCount++;
            const score = block.selectedScore || 0;
            totalScore += score;
            maxPossibleScore += 150;
          });
        } else if (section.indicators) {
          section.indicators.forEach((indicator: any) => {
            indicatorCount++;
            const score = indicator.selectedScore || 0;
            totalScore += score;
            maxPossibleScore += 150;
          });
        }
      });
    }

    let appreciation = 'Non évalué';
    if (indicatorCount > 0) {
      const averageScore = totalScore / indicatorCount;
      appreciation = this.getScoreAppreciation(averageScore);
    }

    return { 
      total: totalScore, 
      max: maxPossibleScore, 
      appreciation: appreciation 
    };
  }

  private calculateSavoirEtreScores(evaluation: any): { total: number; max: number; appreciation: string } {
    let totalScore = 0;
    let indicatorCount = 0;
    let maxPossibleScore = 0;

    const savoirEtreCategory = this.findCategoryByTitle(evaluation, 'Savoir Être');
    
    if (savoirEtreCategory && savoirEtreCategory.sections) {
      savoirEtreCategory.sections.forEach((section: any) => {
        if (section.blocks) {
          section.blocks.forEach((block: any) => {
            indicatorCount++;
            const score = block.selectedScore || 0;
            totalScore += score;
            maxPossibleScore += 150;
          });
        } else if (section.indicators) {
          section.indicators.forEach((indicator: any) => {
            indicatorCount++;
            const score = indicator.selectedScore || 0;
            totalScore += score;
            maxPossibleScore += 150;
          });
        }
      });
    }

    let appreciation = 'Non évalué';
    if (indicatorCount > 0) {
      const averageScore = totalScore / indicatorCount;
      appreciation = this.getScoreAppreciation(averageScore);
    }

    return { 
      total: totalScore, 
      max: maxPossibleScore, 
      appreciation: appreciation 
    };
  }

  private calculateTenuePosteScores(evaluation: any): { total: number; max: number; appreciation: string } {
    let totalScore = 0;
    let indicatorCount = 0;
    let maxPossibleScore = 0;

    if (evaluation.workbooks) {
      evaluation.workbooks.forEach((workbook: any) => {
        if (workbook.sheets) {
          workbook.sheets.forEach((sheet: any) => {
            if (sheet.indicators) {
              sheet.indicators.forEach((indicator: any) => {
                indicatorCount++;
                const score = indicator.selectedScore || 0;
                totalScore += score;
                
                // Calculer le score maximum possible (150 par indicateur)
                maxPossibleScore += 150;
              });
            }
          });
        }
      });
    }

    let appreciation = 'Non évalué';
    if (indicatorCount > 0) {
      const averageScore = totalScore / indicatorCount;
      appreciation = this.getScoreAppreciation(averageScore);
    }

    return { 
      total: totalScore, 
      max: maxPossibleScore, 
      appreciation: appreciation 
    };
  }

  private generateCompetencesIndicators(competencesData: any[]): string {
    console.log('generateCompetencesIndicators - données reçues:', competencesData);
    
    let indicatorsHtml = '';
    
    if (competencesData && competencesData.length > 0) {
      competencesData.forEach((comp: any, index: number) => {
        console.log(`Compétence ${index + 1}:`, comp);
        
        // Adapter aux différentes structures possibles des données
        const compName = comp.name || comp.nom || comp.skillTitle || comp.title || `Compétence ${index + 1}`;
        const requiredLevel = comp.requiredLevel?.requiredLevelCode || comp.requiredLevel || comp.requiredLevelCode || 'N/A';
        const realLevel = comp.realLevelCode || comp.realLevel || comp.actualLevel || 'N/A';
        
        // Calculer l'écart si possible
        let gapText = 'N/A';
        let gapClass = 'level-average';
        
        if (requiredLevel !== 'N/A' && realLevel !== 'N/A') {
          const requiredScore = parseFloat(requiredLevel) || 0;
          const realScore = parseFloat(realLevel) || 0;
          const gap = realScore - requiredScore;
          gapText = gap >= 0 ? `+${gap}` : gap.toString();
          gapClass = gap >= 0 ? 'level-excellent' : 'level-poor';
        }
        
        // Déterminer la classe du niveau réel
        let realLevelClass = 'level-average';
        if (realLevel !== 'N/A') {
          const realScore = parseFloat(realLevel) || 0;
          if (realScore >= 85) realLevelClass = 'level-excellent';
          else if (realScore >= 70) realLevelClass = 'level-good';
          else if (realScore < 50) realLevelClass = 'level-poor';
        }
        
        indicatorsHtml += `
          <tr>
            <td class="competence-col">${compName}</td>
            <td class="required-col">
              <span class="level-badge level-average">${requiredLevel}</span>
            </td>
            <td class="real-col">
              <span class="level-badge ${realLevelClass}">${realLevel}</span>
            </td>
            <td class="gap-col">
              <span class="level-badge ${gapClass}">${gapText}</span>
            </td>
          </tr>
        `;
      });
    } else {
      indicatorsHtml = `
        <tr>
          <td colspan="4" style="text-align: center; color: #666; font-style: italic;">
            Aucune compétence évaluée
          </td>
        </tr>
      `;
    }
    
    console.log('HTML généré pour les compétences:', indicatorsHtml);
    return indicatorsHtml;
  }

  private calculateCompetencesStats(competencesData: any[]): { count: number; maitrisees: number; aAmeliorer: number; appreciation: string } {
    let count = 0;
    let maitrisees = 0;
    let aAmeliorer = 0;
    let totalScore = 0;

    if (competencesData && competencesData.length > 0) {
      competencesData.forEach((comp: any) => {
        count++;
        const realLevel = comp.realLevelCode || '';
        if (realLevel) {
          const score = parseFloat(realLevel);
          totalScore += score;
          if (score >= 70) { // Seuil pour "Maîtrisé"
            maitrisees++;
          } else {
            aAmeliorer++;
          }
        }
      });
    }

    let appreciation = 'Non évalué';
    if (count > 0) {
      const averageScore = totalScore / count;
      appreciation = this.getScoreAppreciation(averageScore);
    }

    return {
      count: count,
      maitrisees: maitrisees,
      aAmeliorer: aAmeliorer,
      appreciation: appreciation
    };
  }

  private generateFormationsIndicators(formationsData: any[]): string {
    console.log('generateFormationsIndicators - données reçues:', formationsData);
    
    let indicatorsHtml = '';
    
    if (formationsData && formationsData.length > 0) {
      formationsData.forEach((formation: any, index: number) => {
        console.log(`Formation ${index + 1}:`, formation);
        
        // Adapter aux différentes structures possibles des données
        const formationName = formation.name || formation.nom || formation.skillTitle || formation.title || `Formation ${index + 1}`;
        const formationType = formation.type || formation.trainingType || 'N/A';
        const formationDate = formation.date || formation.demandDate || 'N/A';
        const formationStatus = formation.status || formation.statut || 'N/A';
        const formationPriority = formation.priority || formation.priorite || 'Moyenne';
        
        // Déterminer la classe du statut
        let statusClass = 'status-planned';
        if (formationStatus.toLowerCase().includes('réalisée') || formationStatus.toLowerCase().includes('completed')) {
          statusClass = 'status-completed';
        } else if (formationStatus.toLowerCase().includes('en cours') || formationStatus.toLowerCase().includes('in progress')) {
          statusClass = 'status-in-progress';
        } else if (formationStatus.toLowerCase().includes('planifiée') || formationStatus.toLowerCase().includes('planned')) {
          statusClass = 'status-planned';
        }
        
        indicatorsHtml += `
          <tr>
            <td class="formation-col">${formationName}</td>
            <td class="type-col">${formationType}</td>
            <td class="date-col">${formationDate}</td>
            <td class="status-col">
              <span class="status-badge ${statusClass}">${formationStatus}</span>
            </td>
            <td class="priority-col">${formationPriority}</td>
          </tr>
        `;
      });
    } else {
      indicatorsHtml = `
        <tr>
          <td colspan="5" style="text-align: center; color: #666; font-style: italic;">
            Aucune formation planifiée
          </td>
        </tr>
      `;
    }
    
    console.log('HTML généré pour les formations:', indicatorsHtml);
    return indicatorsHtml;
  }

  private calculateFormationsStats(formationsData: any[]): { count: number; realisees: number; enCours: number; planifiees: number; budget: string } {
    let count = 0;
    let realisees = 0;
    let enCours = 0;
    let planifiees = 0;
    let totalBudget = 0;

    if (formationsData && formationsData.length > 0) {
      formationsData.forEach((formation: any) => {
        count++;
        const formationStatus = formation.status || formation.statut || '';
        const formationBudget = parseFloat(formation.budget || '0') || 0;
        totalBudget += formationBudget;
        
        if (formationStatus.toLowerCase().includes('réalisée') || formationStatus.toLowerCase().includes('completed')) {
          realisees++;
        } else if (formationStatus.toLowerCase().includes('en cours') || formationStatus.toLowerCase().includes('in progress')) {
          enCours++;
        } else if (formationStatus.toLowerCase().includes('planifiée') || formationStatus.toLowerCase().includes('planned')) {
          planifiees++;
        }
      });
    }

    const budget = totalBudget > 0 ? `${totalBudget.toLocaleString('fr-FR')} FCFA` : 'Non renseigné';

    return {
      count: count,
      realisees: realisees,
      enCours: enCours,
      planifiees: planifiees,
      budget: budget
    };
  }

  private generateCareerQuestionsReponses(careerData: any): string {
    if (!careerData || !careerData.questions || !careerData.answers) return '<p style="text-align: center; color: #666; font-style: italic; padding: 20px;">Aucune question de carrière</p>';
    
    const questionsMap = new Map();
    careerData.questions.forEach((q: any) => {
      questionsMap.set(q.questionId, q.question);
    });
    
    return `
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th style="width: 60%;">Question</th>
              <th style="width: 40%;">Réponse</th>
            </tr>
          </thead>
          <tbody>
            ${careerData.answers.map((answer: any) => {
              const question = questionsMap.get(answer.questionId) || 'Question non trouvée';
              const response = answer.response || 'Aucune réponse';
              
              return `
                <tr>
                  <td style="font-weight: 500; padding: 8px 6px; vertical-align: top;">${question}</td>
                  <td style="padding: 8px 6px; vertical-align: top; color: #39B54A;">${response}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  private generateCareerObjectifs(careerData: any): string {
    let html = '';
    
    if (careerData && careerData.objectives && careerData.objectives.length > 0) {
      careerData.objectives.forEach((objective: any, index: number) => {
        const title = objective.title || `Objectif ${index + 1}`;
        const description = objective.description || objective.objectif || '';
        
        html += `
          <div class="goal-item">
            <div class="goal-title">${title}</div>
            <div class="goal-description">${description}</div>
          </div>
        `;
      });
    } else {
      html = `
        <div class="goal-item">
          <div class="goal-title">Aucun objectif défini</div>
          <div class="goal-description">Aucun objectif de carrière n'a été défini pour le moment.</div>
        </div>
      `;
    }
    
    return html;
  }

  private calculateCareerSynthese(careerData: any): { horizon: string; mobilite: string; domaine: string; actions: string } {
    let horizon = 'Non renseigné';
    let mobilite = 'Non renseigné';
    let domaine = 'Non renseigné';
    let actions = 'Non renseigné';

    // Analyser les réponses pour extraire les informations
    if (careerData && careerData.answers && careerData.answers.length > 0) {
      const responses = careerData.answers.map((answer: any) => 
        (answer.response || answer.answer || '').toLowerCase()
      ).join(' ');
      
      // Détecter l'horizon temporel
      if (responses.includes('court terme') || responses.includes('1 an') || responses.includes('6 mois')) {
        horizon = 'Court terme (6-12 mois)';
      } else if (responses.includes('moyen terme') || responses.includes('2 ans') || responses.includes('3 ans')) {
        horizon = 'Moyen terme (2-3 ans)';
      } else if (responses.includes('long terme') || responses.includes('5 ans') || responses.includes('évolution')) {
        horizon = 'Long terme (5+ ans)';
      }
      
      // Détecter le type de mobilité
      if (responses.includes('promotion') || responses.includes('évolution')) {
        mobilite = 'Promotion interne';
      } else if (responses.includes('mobilité') || responses.includes('changement')) {
        mobilite = 'Mobilité géographique';
      } else if (responses.includes('spécialisation') || responses.includes('expertise')) {
        mobilite = 'Spécialisation technique';
      }
      
      // Détecter le domaine d'intérêt
      if (responses.includes('management') || responses.includes('encadrement')) {
        domaine = 'Management';
      } else if (responses.includes('technique') || responses.includes('expert')) {
        domaine = 'Expertise technique';
      } else if (responses.includes('projet') || responses.includes('coordination')) {
        domaine = 'Gestion de projet';
      }
      
      // Actions prioritaires
      if (responses.includes('formation') || responses.includes('compétence')) {
        actions = 'Développement des compétences';
      } else if (responses.includes('expérience') || responses.includes('pratique')) {
        actions = 'Acquisition d\'expérience';
      } else if (responses.includes('réseau') || responses.includes('relation')) {
        actions = 'Développement du réseau';
      }
    }

    return { horizon, mobilite, domaine, actions };
  }

  private getTemplateDisplayName(templateName: string): string {
    const displayNames: { [key: string]: string } = {
      'synthese': 'Synthèse Globale',
      'tenueDuPoste': 'Tenue du Poste',
      'competences': 'Compétences',
      'formations': 'Formations',
      'carriere': 'Carrière'
    };
    return displayNames[templateName] || templateName;
  }

  // Fonctions utilitaires pour le rendu des templates
  private get(obj: any, path: string): any {
    return path.split('.').reduce((o, k) => (o && o[k] != null ? o[k] : undefined), obj);
  }

  private renderTemplate(template: string, data: Record<string, any>): string {
    return template.replace(/\{\{\s*([a-zA-Z0-9_.]+)\s*\}\}/g, (_, key) => {
      const v = this.get(data, key);
      return (v === undefined || v === null) ? '' : String(v);
    });
  }

  // Construction des blocs HTML pour les sections
  private buildSectionHTML(section: any): string {
    if (!section || !section.indicators) return '';

    console.log('buildSectionHTML - section:', section);
    console.log('buildSectionHTML - indicators:', section.indicators);

    let html = `
      <div class="section" style="page-break-before: always; page-break-inside: avoid; break-inside: avoid;">
        <div class="section-title">${section.title || ''}</div>
        <div class="table-container">
          <table class="data-table" style="width:100%; border-collapse:collapse; page-break-inside: avoid; break-inside: avoid;">
            <thead>
              <tr>
                <th class="criteria-col">Critères</th>
                <th class="expected-col">Niveaux attendus</th>
                <th class="score-col">Score Retenu</th>
              </tr>
            </thead>
            <tbody>
    `;

    section.indicators.forEach((ind: any, indIndex: number) => {
      const levels = Array.isArray(ind.indicatorLevels) ? ind.indicatorLevels : [];
      const rowCount = Math.max(levels.length, 1);
      const sel = levels.find((lvl: any) => String(lvl.score) === String(ind.selectedScore));
      const scoreCell = sel ? `${sel.title || sel.appreciation || ''} (${sel.score ?? ''})` : '';
      


      console.log(`Indicateur ${indIndex}:`, ind);
      console.log(`- Levels:`, levels);
      console.log(`- RowCount:`, rowCount);
      console.log(`- Selected:`, sel);
      console.log(`- ScoreCell:`, scoreCell);
      


      if (levels.length === 0) {
        html += `
          <tr>
            <td class="criteria-col">
              <div style="font-weight:500; margin-bottom:4px;">${ind.label || ''}</div>
              ${ind.detail ? `<div style="font-size:8pt; color:#666; font-style:italic;">${ind.detail}</div>` : ''}
            </td>
            <td class="expected-col" style="font-style:italic; color:#666;">(Aucun niveau défini)</td>
            <td class="score-col">${scoreCell}</td>
          </tr>
        `;
        return;
      }

      // Première ligne avec rowspan sur Critères et Score
      const firstLevel = levels[0];
      const isFirstSelected = String(firstLevel.score) === String(ind.selectedScore);
      const firstExpectedText = (firstLevel.description ?? firstLevel.detail ?? firstLevel.text ?? firstLevel.title ?? '').toString();
      
      console.log(`- First level:`, firstLevel);
      console.log(`- First expected text:`, firstExpectedText);
      
      // Test avec une approche plus simple pour le rowspan
      html += `
        <tr>
          <td style="width: 25%; border: 1px solid #ddd; padding: 8px;" rowspan="${rowCount}">
            <div style="font-weight:500; margin-bottom:4px;">${ind.label || ''}</div>
            ${ind.detail ? `<div style="font-size:8pt; color:#666; font-style:italic;">${ind.detail}</div>` : ''}
          </td>
          <td style="width: 60%; border: 1px solid #ddd; padding: 8px;">
            <div style="${isFirstSelected ? 'background:#f5f9f5; border-left:3px solid #39B54A; padding:6px 8px;' : 'padding:6px 8px;'}">
              ${firstExpectedText}
            </div>
          </td>
          <td style="width: 15%; text-align:center; border: 1px solid #ddd; padding: 8px;" rowspan="${rowCount}">
            ${scoreCell}
          </td>
        </tr>
      `;

      // Lignes suivantes (sans Critères et Score car ils sont fusionnés)
      for (let i = 1; i < levels.length; i++) {
        const lvl = levels[i];
        const isSelected = String(lvl.score) === String(ind.selectedScore);
        const expectedText = (lvl.description ?? lvl.detail ?? lvl.text ?? lvl.title ?? '').toString();
        
        console.log(`- Level ${i}:`, lvl);
        console.log(`- Expected text:`, expectedText);
        
        html += `
          <tr>
            <td class="expected-col" style="border-left: 1px solid #ddd;">
              <div style="${isSelected ? 'background:#f5f9f5; border-left:3px solid #39B54A; padding:6px 8px;' : 'padding:6px 8px;'}">
                ${expectedText}
              </div>
            </td>
          </tr>
        `;
      }
    });

    html += `
            </tbody>
          </table>
        </div>
        <div class="notation-info" style="margin-top:8px;">
          Notation : 50 Insuffisant ; 75 Point à améliorer ; 100 Adéquat / Normal / Réalisé ; 125 Point fort ; 150 Exceptionnel
        </div>
      </div>
    `;

    console.log('Generated HTML:', html);
    
    // Vérification que le HTML contient bien les rowspan
    const rowspanMatches = html.match(/rowspan="\d+"/g);
    console.log('Rowspan trouvés:', rowspanMatches);
    
    // Vérification de la structure des tableaux
    const tableMatches = html.match(/<table[^>]*>[\s\S]*?<\/table>/g);
    console.log('Nombre de tableaux générés:', tableMatches?.length || 0);
    
    // Vérification que chaque <tr> a le bon nombre de <td>
    const trMatches = html.match(/<tr[^>]*>[\s\S]*?<\/tr>/g);
    if (trMatches) {
      trMatches.forEach((tr, index) => {
        const tdMatches = tr.match(/<td[^>]*>/g);
        console.log(`TR ${index}: ${tdMatches?.length || 0} TD trouvés`);
      });
    }
    
    return html;
  }

  private buildCompetencesIndicators(competencesData: any[]): string {
    if (!competencesData || competencesData.length === 0) return '<p style="text-align: center; color: #666; font-style: italic; padding: 20px;">Aucune compétence évaluée</p>';
    
    return `
      <div class="table-container" style="page-break-inside: avoid; break-inside: avoid;">
        <table class="data-table" style="page-break-inside: avoid; break-inside: avoid;">
          <thead>
            <tr>
              <th style="width: 40%; page-break-inside: avoid; break-inside: avoid;">Compétence</th>
              <th style="width: 20%; page-break-inside: avoid; break-inside: avoid;">Niveau Requis</th>
              <th style="width: 20%; page-break-inside: avoid; break-inside: avoid;">Niveau Réel</th>
              <th style="width: 20%; page-break-inside: avoid; break-inside: avoid;">Écart</th>
            </tr>
          </thead>
          <tbody>
            ${competencesData.map((comp: any) => {
              const name = comp.name || comp.nom || comp.skillTitle || comp.requiredLevel?.skillLabel || 'N/A';
              const requiredLevel = comp.requiredLevel?.requiredLevelLabel || comp.requiredLevelLabel || 'N/A';
              const realLevel = comp.realLevelLabel || comp.realLevel?.label || 'N/A';
              
              // Calculer l'écart (simplifié)
              let gap = 'N/A';
              if (requiredLevel !== 'N/A' && realLevel !== 'N/A') {
                // Logique simple pour déterminer l'écart
                if (requiredLevel === realLevel) {
                  gap = 'Conforme';
                } else if (realLevel.includes('Supérieur') || realLevel.includes('Excellent')) {
                  gap = 'Supérieur';
                } else if (realLevel.includes('Inférieur') || realLevel.includes('Insuffisant')) {
                  gap = 'Inférieur';
                } else {
                  gap = 'À évaluer';
                }
              }
              
              return `
                <tr style="page-break-inside: avoid; break-inside: avoid;">
                  <td style="font-weight: 500; padding: 8px 6px; page-break-inside: avoid; break-inside: avoid;">${name}</td>
                  <td style="text-align: center; padding: 8px 6px; page-break-inside: avoid; break-inside: avoid;">${requiredLevel}</td>
                  <td style="text-align: center; padding: 8px 6px; font-weight: bold; color: #39B54A; page-break-inside: avoid; break-inside: avoid;">${realLevel}</td>
                  <td style="text-align: center; padding: 8px 6px; font-weight: bold; page-break-inside: avoid; break-inside: avoid;">${gap}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  private buildFormationsIndicators(formationsData: any[]): string {
    if (!formationsData || formationsData.length === 0) return '<p style="text-align: center; color: #666; font-style: italic; padding: 20px;">Aucune formation enregistrée</p>';
    
    return `
      <div class="table-container" style="page-break-inside: avoid; break-inside: avoid;">
        <table class="data-table" style="page-break-inside: avoid; break-inside: avoid;">
          <thead>
            <tr>
              <th style="width: 35%; page-break-inside: avoid; break-inside: avoid;">Formation</th>
              <th style="width: 20%; page-break-inside: avoid; break-inside: avoid;">Type</th>
              <th style="width: 20%; page-break-inside: avoid; break-inside: avoid;">Date</th>
              <th style="width: 25%; page-break-inside: avoid; break-inside: avoid;">Statut</th>
            </tr>
          </thead>
          <tbody>
            ${formationsData.map((formation: any) => {
              const name = formation.name || formation.nom || formation.title || 'N/A';
              const type = formation.type || formation.formationType || 'N/A';
              const date = formation.date || formation.startDate || formation.formationDate || 'N/A';
              const status = formation.status || formation.formationStatus || 'N/A';
              
              return `
                <tr style="page-break-inside: avoid; break-inside: avoid;">
                  <td style="font-weight: 500; padding: 8px 6px; page-break-inside: avoid; break-inside: avoid;">${name}</td>
                  <td style="text-align: center; padding: 8px 6px; page-break-inside: avoid; break-inside: avoid;">${type}</td>
                  <td style="text-align: center; padding: 8px 6px; page-break-inside: avoid; break-inside: avoid;">${date}</td>
                  <td style="text-align: center; padding: 8px 6px; font-weight: bold; color: #39B54A; page-break-inside: avoid; break-inside: avoid;">${status}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  private buildCareerQuestionsReponses(careerData: any): string {
    if (!careerData || !careerData.questions || !careerData.answers) return '<p style="text-align: center; color: #666; font-style: italic; padding: 20px;">Aucune question de carrière</p>';
    
    const questionsMap = new Map();
    careerData.questions.forEach((q: any) => {
      questionsMap.set(q.questionId, q.question);
    });
    
    return `
      <div class="table-container" style="page-break-inside: avoid; break-inside: avoid;">
        <table class="data-table" style="page-break-inside: avoid; break-inside: avoid;">
          <thead>
            <tr>
              <th style="width: 60%; page-break-inside: avoid; break-inside: avoid;">Question</th>
              <th style="width: 40%; page-break-inside: avoid; break-inside: avoid;">Réponse</th>
            </tr>
          </thead>
          <tbody>
            ${careerData.answers.map((answer: any) => {
              const question = questionsMap.get(answer.questionId) || 'Question non trouvée';
              const response = answer.response || 'Aucune réponse';
              
              return `
                <tr style="page-break-inside: avoid; break-inside: avoid;">
                  <td style="font-weight: 500; padding: 8px 6px; vertical-align: top; page-break-inside: avoid; break-inside: avoid;">${question}</td>
                  <td style="padding: 8px 6px; vertical-align: top; color: #39B54A; page-break-inside: avoid; break-inside: avoid;">${response}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  /**
   * Valide que la génération PDF s'est bien déroulée
   */
  private validatePdfGeneration(pdf: jsPDF, templateName: string): boolean {
    try {
      // Vérifier que le PDF a du contenu
      const pageCount = pdf.getNumberOfPages();
      if (pageCount === 0) {
        console.error(`Template ${templateName}: PDF généré sans pages`);
        return false;
      }
      
      // Vérifier que le PDF n'est pas vide
      const pdfString = pdf.output('datauristring');
      if (!pdfString || pdfString.length < 1000) { // Taille minimale pour un PDF valide
        console.error(`Template ${templateName}: PDF généré trop petit (${pdfString?.length || 0} caractères)`);
        return false;
      }
      
      console.log(`Template ${templateName}: PDF validé avec succès (${pageCount} pages)`);
      return true;
    } catch (error) {
      console.error(`Erreur lors de la validation du PDF pour ${templateName}:`, error);
      return false;
    }
  }

  /**
   * Génère un rapport détaillé des erreurs de génération
   */
  private generateErrorReport(templateErrors: Array<{name: string, error: any}>): string {
    let report = 'Rapport d\'erreurs de génération PDF:\n\n';
    
    templateErrors.forEach(({name, error}, index) => {
      report += `${index + 1}. Template: ${name}\n`;
      report += `   Erreur: ${error.message || error}\n`;
      report += `   Type: ${error.name || 'Unknown'}\n`;
      if (error.stack) {
        report += `   Stack: ${error.stack.split('\n')[0]}\n`;
      }
      report += '\n';
    });
    
    return report;
  }

} 