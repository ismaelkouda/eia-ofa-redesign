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
      container.style.height = 'auto';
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

      // Forcer padding: 0 pendant la capture pour éviter la réduction de largeur
      const root = ficheDiv.querySelector('.document-container') || ficheDiv;
      const prevPadding = (root as HTMLElement).style.padding;
      const prevMargin = (root as HTMLElement).style.margin;
      (root as HTMLElement).style.padding = '0';
      (root as HTMLElement).style.margin = '0';

      const canvas = await html2canvas(ficheDiv, { 
        scale: 2,
        width: 794, // A4 width in pixels at 96 DPI
        useCORS: true,
        allowTaint: true,
        scrollX: 0,
        scrollY: 0
      });

      // Restaurer les styles originaux
      (root as HTMLElement).style.padding = prevPadding;
      (root as HTMLElement).style.margin = prevMargin;
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      // Dessiner bord à bord pour maximiser l'espace (padding déjà supprimé pendant la capture)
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
      container.style.height = 'auto';
      container.style.opacity = '0';
      container.style.pointerEvents = 'none';
      container.style.zIndex = '-1';
      container.innerHTML = html;
      document.body.appendChild(container);

      // 4. Génère le PDF
      const syntheseDiv = container.querySelector('.document-container') as HTMLElement;
      
      // Forcer padding: 0 pendant la capture pour éviter la réduction de largeur
      const prevPadding = syntheseDiv.style.padding;
      const prevMargin = syntheseDiv.style.margin;
      syntheseDiv.style.padding = '0';
      syntheseDiv.style.margin = '0';

      const canvas = await html2canvas(syntheseDiv, { 
        scale: 2,
        width: 794, // A4 width in pixels at 96 DPI
        useCORS: true,
        allowTaint: true,
        scrollX: 0,
        scrollY: 0
      });

      // Restaurer les styles originaux
      syntheseDiv.style.padding = prevPadding;
      syntheseDiv.style.margin = prevMargin;
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      // Dessiner bord à bord pour maximiser l'espace (padding déjà supprimé pendant la capture)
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

  async generateCompleteEiaPdf(
    evaluation: any, 
    competencesData: any[] = [], 
    careerData: any = null, 
    formationsData: any[] = [],
    agentInfo?: any,
    autresFormationsData: any[] = []
  ): Promise<void> {
    try {
      console.log('generateCompleteEiaPdf - Début de la génération PDF');
      
      // Émettre la progression initiale
      this.progressEvent.emit({
        progress: 10,
        message: 'Initialisation du générateur PDF...',
        currentStep: 1,
        totalSteps: 4
      });

      // 1. Vérifier l'accessibilité des templates
      await this.testTemplatesAccessibility();
      
      // 2. Charger tous les templates
      const templates = await this.loadAllEiaTemplates();
      
      this.progressEvent.emit({
        progress: 25,
        message: 'Préparation des données...',
        currentStep: 2,
        totalSteps: 4
      });

      // 3. Injecter les données dans tous les templates
      const populatedTemplates = await this.populateAllTemplates(
        templates, 
        evaluation, 
        competencesData, 
        careerData, 
        formationsData,
        agentInfo,
        autresFormationsData
      );

      // 4. Générer le PDF
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 10; // Augmenter les marges pour éviter la troncature

      const templateEntries = Object.entries(populatedTemplates);
      const templateErrors: Array<{name: string, error: any}> = [];

      console.log(`Génération PDF avec ${templateEntries.length} templates...`);

      for (let i = 0; i < templateEntries.length; i++) {
        const [templateName, templateHtml] = templateEntries[i];
        
        try {
          console.log(`\n--- Traitement de la page: ${templateName} ---`);
          
          // Obtenir le contenu HTML avec les données injectées
          let templateData = templateHtml;
          
          // Vérifier que le contenu n'est pas vide après remplacement
          if (!templateData || templateData.trim().length === 0) {
            console.warn(`Page ${templateName} vide après remplacement, passage au suivant`);
            continue;
          }

          // Vérifier que les placeholders ont bien été remplacés
          const remainingPlaceholders = templateData.match(/\{\{[^}]+\}\}/g);
          if (remainingPlaceholders && remainingPlaceholders.length > 0) {
            console.warn(`Page ${templateName}: Placeholders non remplacés:`, remainingPlaceholders);
          }

          console.log(`Conversion en PDF de la page ${templateName}...`);
          
          // Ajouter une nouvelle page pour chaque template (sauf le premier)
          if (i > 0) {
            pdf.addPage();
          }

          // Créer un container temporaire pour la page
          const container = document.createElement('div');
          container.style.position = 'fixed';
          container.style.left = '-9999px';
          container.style.top = '-9999px';
          container.style.width = '210mm';
          container.style.height = 'auto';
          container.style.opacity = '0';
          container.style.pointerEvents = 'none';
          container.style.zIndex = '-1';
          container.innerHTML = templateData;
          document.body.appendChild(container);

          // Attendre que le DOM soit complètement rendu
          await new Promise(resolve => setTimeout(resolve, 100));

          // Trouver l'élément principal de la page
          let templateDiv = container.querySelector('.document-container') as HTMLElement;
          if (!templateDiv) {
            templateDiv = container.querySelector('.document-wrapper') as HTMLElement;
          }
          if (!templateDiv) {
            templateDiv = container.firstElementChild as HTMLElement;
          }
          if (!templateDiv) {
            throw new Error(`Aucun élément racine trouvé pour le template ${templateName}`);
          }

          // Vérifier que le contenu est bien visible
          console.log(`Template ${templateName} - Contenu HTML:`, templateDiv.innerHTML.substring(0, 500) + '...');
          
          // S'assurer que le contenu est visible pour html2canvas
          templateDiv.style.visibility = 'visible';
          templateDiv.style.display = 'block';
          templateDiv.style.opacity = '1';

          // Forcer padding: 0 pendant la capture pour éviter la réduction de largeur
          const root = (templateDiv.querySelector('.document-container') || templateDiv) as HTMLElement;
          const prevPadding = root.style.padding;
          const prevMargin = root.style.margin;
          root.style.padding = '0';
          root.style.margin = '0';

          // Générer le canvas avec html2canvas optimisé pour éviter la troncature
          const canvas = await html2canvas(templateDiv, { 
            scale: 2,
            width: 794, // A4 width in pixels at 96 DPI
            height: undefined, // Laisser html2canvas calculer la hauteur automatiquement
            useCORS: true,
            allowTaint: true,
            scrollY: 0,
            scrollX: 0,
            logging: true, // Activer les logs pour debug
            removeContainer: false, // Ne pas supprimer le container pendant la capture
            foreignObjectRendering: false, // Désactiver pour une meilleure compatibilité
            imageTimeout: 30000 // Timeout plus long pour les images
          });

          // Restaurer les styles originaux
          root.style.padding = prevPadding;
          root.style.margin = prevMargin;

          console.log(`Template ${templateName} - Canvas généré:`, canvas.width, 'x', canvas.height);
          
          // Vérifier que le canvas n'est pas tronqué
          const containerHeight = templateDiv.scrollHeight;
          const containerWidth = templateDiv.scrollWidth;
          console.log(`Template ${templateName} - Container dimensions:`, containerWidth, 'x', containerHeight);
          console.log(`Template ${templateName} - Canvas vs Container ratio:`, canvas.height / containerHeight, 'x', canvas.width / containerWidth);
          
          // Si le ratio est trop faible, il y a probablement une troncature
          if (canvas.height / containerHeight < 0.8) {
            console.warn(`Template ${templateName}: Possible troncature détectée! Canvas: ${canvas.height}, Container: ${containerHeight}`);
          }

          // Convertir le canvas en image et l'ajouter au PDF
          const imgData = canvas.toDataURL('image/png');
          const pdfWidth = pageWidth - (2 * margin);
          const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
          
          // Gérer le contenu qui dépasse une page avec une meilleure logique de pagination
          if (pdfHeight > pageHeight - (2 * margin)) {
            console.log(`Template ${templateName}: Contenu trop haut (${pdfHeight}mm), division en pages...`);
            
            // Calculer le nombre de pages nécessaires
            const maxHeightPerPage = pageHeight - (2 * margin);
            const numberOfPages = Math.ceil(pdfHeight / maxHeightPerPage);
            
            console.log(`Template ${templateName}: Division en ${numberOfPages} pages de ${maxHeightPerPage}mm chacune`);
            
            for (let pageIndex = 0; pageIndex < numberOfPages; pageIndex++) {
              if (pageIndex > 0) {
                pdf.addPage();
                console.log(`Template ${templateName}: Page ${pageIndex + 1} ajoutée`);
              }
              
              const startY = pageIndex * maxHeightPerPage;
              const currentPageHeight = Math.min(maxHeightPerPage, pdfHeight - startY);
              
              // Calculer les dimensions pour cette page
              const sourceY = (startY * canvas.height) / pdfHeight;
              const sourceHeight = (currentPageHeight * canvas.height) / pdfHeight;
              
              console.log(`Template ${templateName}: Page ${pageIndex + 1}: sourceY=${sourceY.toFixed(2)}, sourceHeight=${sourceHeight.toFixed(2)}, currentPageHeight=${currentPageHeight.toFixed(2)}`);
              
              // Créer un canvas temporaire pour cette page
              const tempCanvas = document.createElement('canvas');
              const tempCtx = tempCanvas.getContext('2d');
              tempCanvas.width = canvas.width;
              tempCanvas.height = sourceHeight;
              
              if (tempCtx) {
                tempCtx.drawImage(canvas, 0, sourceY, canvas.width, sourceHeight, 0, 0, canvas.width, sourceHeight);
                const pageImgData = tempCanvas.toDataURL('image/png');
                
                // Ajouter l'image de cette page au PDF
                pdf.addImage(pageImgData, 'PNG', margin, margin, pdfWidth, currentPageHeight);
                console.log(`Template ${templateName}: Page ${pageIndex + 1} ajoutée au PDF`);
              }
            }
          } else {
            // Sinon, dessiner l'image bord à bord pour maximiser l'espace
            console.log(`Template ${templateName}: Contenu d'une seule page (${pdfHeight}mm), ajout direct`);
            pdf.addImage(imgData, 'PNG', margin, margin, pdfWidth, pdfHeight);
          }

          // Nettoyer le container temporaire
          document.body.removeChild(container);

          // Émettre la progression pour chaque page traitée
          const templateProgress = 25 + ((i + 1) * 15); // 25% + 15% par page
          this.progressEvent.emit({
            progress: Math.min(templateProgress, 90),
            message: `Page ${templateName} traitée...`,
            currentStep: 3,
            totalSteps: 4
          });

        } catch (templateError) {
          console.error(`Erreur lors du traitement de la page ${templateName}:`, templateError);
          templateErrors.push({ name: templateName, error: templateError });
          // Continuer avec la page suivante au lieu d'échouer complètement
          continue;
        }
      }

      // Afficher un rapport des erreurs s'il y en a eu
      if (templateErrors.length > 0) {
        console.warn('Erreurs rencontrées lors de la génération:', this.generateErrorReport(templateErrors));
        
        // Si aucune page n'a été traitée avec succès, lancer une erreur
        if (templateErrors.length === templateEntries.length) {
          throw new Error(`Aucune page n'a pu être traitée. Erreurs: ${templateErrors.map(e => e.name).join(', ')}`);
        }
      }

      // Émettre la progression finale
      this.progressEvent.emit({
        progress: 100,
        message: 'Finalisation du document...',
        currentStep: 4,
        totalSteps: 4
      });

      // Vérifier et supprimer les pages vides (problème classique html2canvas + jsPDF)
      const totalPages = pdf.getNumberOfPages();
      if (totalPages > 1) {
        // Vérifier si la première page est vide en regardant le contenu du PDF
        const pdfString = pdf.output('datauristring');
        if (pdfString && pdfString.length < 2000) {
          console.log('Page 1 détectée comme vide, suppression...');
          pdf.deletePage(1);
        }
      }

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
          * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
          }
          
          body {
            font-family: Arial, Helvetica, sans-serif;
            font-size: 10pt;
            line-height: 1.4;
            color: #333;
            background: white;
            width: 100%;
            max-width: none;
          }
          
          /* Container principal */
          .document-container {
            width: 100%;
            max-width: none;
            margin: 0;
            padding: 10px;
            background: white;
            font-size: 10pt;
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
            width: 100%;
          }
          
          table {
            page-break-inside: avoid;
            break-inside: avoid;
            width: 100%;
            border-collapse: collapse;
            font-size: 9pt;
            margin: 10px 0;
          }
          
          th, td {
            border: 1px solid #ddd;
            padding: 6px 8px;
            page-break-inside: avoid;
            break-inside: avoid;
            vertical-align: top;
            word-wrap: break-word;
            overflow-wrap: break-word;
          }
          
          th {
            background: #f8f9fa;
            font-weight: bold;
            text-align: center;
            font-size: 9pt;
          }
          
          /* Colonnes spécifiques avec largeurs fixes */
          .criteria-col {
            width: 20%;
            vertical-align: top;
            text-align: center;
            font-weight: 500;
          }
          
          .expected-col {
            width: 65%;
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
          td[rowspan] {
            border-right: 2px solid #39B54A;
            background: #f8f9fa;
            vertical-align: top;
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
            display: block;
            background: #f8f9fa;
            padding: 12px;
            border-radius: 4px;
            border-left: 4px solid #39B54A;
            margin-bottom: 15px;
          }
          
          .info-row {
            display: block;
            margin-bottom: 8px;
            min-height: 20px;
          }
          
          .info-label {
            font-weight: bold;
            margin-right: 8px;
            min-width: 80px;
            display: inline-block;
            color: #000000;
          }
          
          .info-value {
            color: #39B54A;
            font-weight: 500;
            display: inline-block;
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
          
          /* Gestion des listes */
          ul, ol {
            margin: 10px 0;
            padding-left: 20px;
          }
          
          li {
            margin-bottom: 5px;
            page-break-inside: avoid;
            break-inside: avoid;
          }
          
          /* Gestion des paragraphes */
          p {
            margin: 8px 0;
            page-break-inside: avoid;
            break-inside: avoid;
          }
          
          /* Gestion des titres */
          h1, h2, h3, h4, h5, h6 {
            margin: 15px 0 10px 0;
            page-break-after: avoid;
            break-after: avoid;
            color: #2c3e50;
          }
          
          h1 { font-size: 14pt; }
          h2 { font-size: 12pt; }
          h3 { font-size: 11pt; }
          h4, h5, h6 { font-size: 10pt; }
          
          /* Règles de page */
          @page {
            size: A4;
            margin: 15mm;
          }
          
          @media print {
            body { font-size: 10pt; }
            .section { page-break-inside: avoid; }
            .main-category { page-break-before: always; }
            .result-section { page-break-before: always; }
            .table-container { page-break-inside: avoid; }
            table { page-break-inside: avoid; }
            th, td { page-break-inside: avoid; }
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
    
    // S'assurer que les tableaux ont des largeurs explicites et des styles optimisés
    optimized = optimized.replace(
      /<table([^>]*)>/g,
      '<table$1 style="width: 100%; border-collapse: collapse; font-size: 9pt; margin: 10px 0;">'
    );
    
    // Optimiser les cellules de tableau
    optimized = optimized.replace(
      /<td([^>]*)>/g,
      '<td$1 style="border: 1px solid #ddd; padding: 6px 8px; vertical-align: top; word-wrap: break-word; page-break-inside: avoid;">'
    );
    
    // Optimiser les en-têtes de tableau
    optimized = optimized.replace(
      /<th([^>]*)>/g,
      '<th$1 style="border: 1px solid #ddd; padding: 6px 8px; background: #f8f9fa; font-weight: bold; text-align: center; font-size: 9pt; page-break-inside: avoid;">'
    );
    
    // S'assurer que les rowspan sont bien appliqués
    optimized = optimized.replace(
      /<td([^>]*rowspan="\d+"[^>]*)>/g,
      '<td$1 style="border: 1px solid #ddd; padding: 6px 8px; background: #f8f9fa; border-right: 2px solid #39B54A; vertical-align: top; page-break-inside: avoid;">'
    );
    
    // Optimiser les divs avec des classes spécifiques
    optimized = optimized.replace(
      /<div class="info-grid">/g,
      '<div class="info-grid" style="display: block; background: #f8f9fa; padding: 12px; border-radius: 4px; border-left: 4px solid #39B54A; margin-bottom: 15px;">'
    );
    
    optimized = optimized.replace(
      /<div class="info-row">/g,
      '<div class="info-row" style="display: block; margin-bottom: 8px; min-height: 20px;">'
    );
    
    optimized = optimized.replace(
      /<div class="info-label">/g,
      '<div class="info-label" style="font-weight: bold; margin-right: 8px; min-width: 80px; display: inline-block; color: #000000;">'
    );
    
    optimized = optimized.replace(
      /<div class="info-value">/g,
      '<div class="info-value" style="color: #39B54A; font-weight: 500; display: inline-block;">'
    );
    
    // Optimiser les sections de résultats
    optimized = optimized.replace(
      /<div class="category-result">/g,
      '<div class="category-result" style="background: #e8f5e8; padding: 10px 15px; margin: 15px 0; border-radius: 4px; border-left: 4px solid #39B54A; page-break-inside: avoid;">'
    );
    
    // Optimiser les en-têtes
    optimized = optimized.replace(
      /<h1([^>]*)>/g,
      '<h1$1 style="font-size: 14pt; margin: 15px 0 10px 0; color: #2c3e50; page-break-after: avoid;">'
    );
    
    optimized = optimized.replace(
      /<h2([^>]*)>/g,
      '<h2$1 style="font-size: 12pt; margin: 15px 0 10px 0; color: #2c3e50; page-break-after: avoid;">'
    );
    
    optimized = optimized.replace(
      /<h3([^>]*)>/g,
      '<h3$1 style="font-size: 11pt; margin: 15px 0 10px 0; color: #2c3e50; page-break-after: avoid;">'
    );
    
    // Optimiser les paragraphes
    optimized = optimized.replace(
      /<p([^>]*)>/g,
      '<p$1 style="margin: 8px 0; page-break-inside: avoid;">'
    );
    
    // Optimiser les listes
    optimized = optimized.replace(
      /<ul([^>]*)>/g,
      '<ul$1 style="margin: 10px 0; padding-left: 20px;">'
    );
    
    optimized = optimized.replace(
      /<ol([^>]*)>/g,
      '<ol$1 style="margin: 10px 0; padding-left: 20px;">'
    );
    
    optimized = optimized.replace(
      /<li([^>]*)>/g,
      '<li$1 style="margin-bottom: 5px; page-break-inside: avoid;">'
    );
    
    // Nettoyer les styles inline redondants
    optimized = optimized.replace(/style="[^"]*"/g, (match) => {
      // Supprimer les propriétés redondantes et garder seulement les essentielles
      const essentialStyles = [
        'width', 'height', 'border', 'padding', 'margin', 'background',
        'color', 'font-size', 'font-weight', 'text-align', 'vertical-align',
        'page-break-inside', 'page-break-after', 'break-inside', 'break-after'
      ];
      
      const styles = match.match(/style="([^"]*)"/);
      if (!styles) return match;
      
      const stylePairs = styles[1].split(';').filter(pair => {
        const [property] = pair.split(':');
        return essentialStyles.some(essential => property.trim().includes(essential));
      });
      
      return `style="${stylePairs.join(';')}"`;
    });
    
    // S'assurer que les éléments ont des styles de base
    optimized = optimized.replace(
      /<body([^>]*)>/g,
      '<body$1 style="font-family: Arial, Helvetica, sans-serif; font-size: 10pt; line-height: 1.4; color: #333; background: white; margin: 0; padding: 0;">'
    );
    
    return optimized;
  }

  private async generateFallbackPdf(evaluation: any, competencesData: any[], careerData: any, formationsData: any[], agentInfo?: any): Promise<void> {
    console.log('Génération du PDF de fallback...');
    
    // Émettre les événements de progression pour le fallback
    this.progressEvent.emit({
      progress: 25,
      message: 'Génération du document de secours...',
      currentStep: 1,
      totalSteps: 3
    });
    
    // Créer un HTML simple mais optimisé pour le fallback
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
          }
          
          body { 
            font-family: Arial, Helvetica, sans-serif; 
            font-size: 10pt;
            line-height: 1.4;
            color: #333;
            background: white;
            margin: 20px;
          }
          
          .header { 
            text-align: center; 
            font-size: 18pt; 
            font-weight: bold;
            margin-bottom: 30px; 
            color: #39B54A;
            border-bottom: 2px solid #39B54A;
            padding-bottom: 10px;
          }
          
          .section { 
            margin-bottom: 25px; 
            page-break-inside: avoid;
            break-inside: avoid;
          }
          
          .section-title { 
            font-size: 14pt; 
            font-weight: bold; 
            margin-bottom: 15px; 
            color: #2c3e50;
            border-left: 4px solid #39B54A;
            padding-left: 10px;
          }
          
          .info { 
            margin-bottom: 8px; 
            padding: 5px 0;
            border-bottom: 1px solid #eee;
          }
          
          .info-label {
            font-weight: bold;
            color: #000000;
            display: inline-block;
            min-width: 120px;
          }
          
          .info-value {
            color: #39B54A;
            font-weight: 500;
          }
          
          .data-list {
            margin: 10px 0;
            padding-left: 20px;
          }
          
          .data-item {
            margin-bottom: 5px;
            padding: 3px 0;
          }
          
          @page {
            size: A4;
            margin: 15mm;
          }
        </style>
      </head>
      <body>
        <div class="header">ENTRETIEN INDIVIDUEL ANNUEL (EIA)</div>
        
        <div class="section">
          <div class="section-title">Informations de l'agent</div>
          <div class="info">
            <span class="info-label">Nom:</span> 
            <span class="info-value">${evaluation.agent?.lastName || evaluation.agent?.last_name || 'Non renseigné'}</span>
          </div>
          <div class="info">
            <span class="info-label">Prénom:</span> 
                          <span class="info-value">${evaluation.agent?.firstName || evaluation.agent?.first_name || 'Non renseigné'}</span>
          </div>
          <div class="info">
            <span class="info-label">Matricule:</span> 
            <span class="info-value">${evaluation.agent?.employeeId || evaluation.agent?.matricule || 'Non renseigné'}</span>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">Ã‰valuation</div>
          <div class="info">
            <span class="info-label">Note globale:</span> 
            <span class="info-value">${evaluation.globalScored || 'Non évalué'}</span>
          </div>
          <div class="info">
            <span class="info-label">Appréciation:</span> 
                          <span class="info-value">${evaluation.globalAppreciation || 'Non évalué'}</span>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">Compétences (${competencesData?.length || 0})</div>
          ${competencesData?.length > 0 ? 
            `<ul class="data-list">
              ${competencesData.map(comp => `
                <li class="data-item">
                  <span class="info-label">- ${comp.name || comp.nom || 'Compétence'}:</span> 
                                      <span class="info-value">${comp.realLevelCode || 'Non évalué'}</span>
                </li>
              `).join('')}
            </ul>` : 
            '<div class="info">Aucune compétence évaluée</div>'
          }
        </div>
        
        <div class="section">
          <div class="section-title">Formations (${formationsData?.length || 0})</div>
          ${formationsData?.length > 0 ? 
            `<ul class="data-list">
              ${formationsData.map(formation => `
                <li class="data-item">
                  <span class="info-label">- ${formation.name || formation.nom || 'Formation'}:</span> 
                  <span class="info-value">${formation.status || formation.statut || 'Non défini'}</span>
                </li>
              `).join('')}
            </ul>` : 
            '<div class="info">Aucune formation planifiée</div>'
          }
        </div>
        
        ${careerData ? `
        <div class="section">
          <div class="section-title">Carrière</div>
          <div class="info">
            <span class="info-label">Horizon:</span> 
            <span class="info-value">${careerData.horizon || 'Non renseigné'}</span>
          </div>
          <div class="info">
            <span class="info-label">Mobilité:</span> 
                          <span class="info-value">${careerData.mobilite || 'Non renseigné'}</span>
          </div>
        </div>
        ` : ''}
      </body>
      </html>
    `;
    
    // Émettre la progression pour la conversion
    this.progressEvent.emit({
      progress: 75,
      message: 'Génération du document PDF...',
      currentStep: 2,
      totalSteps: 3
    });
    
    try {
      // Utiliser html2canvas pour le fallback
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 5;
      
      // Créer un container temporaire pour le HTML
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

      // Trouver l'élément principal
      let templateDiv = container.querySelector('body') as HTMLElement;
      if (!templateDiv) {
        templateDiv = container.firstElementChild as HTMLElement;
      }
      if (!templateDiv) {
        throw new Error('Aucun élément racine trouvé pour le fallback');
      }

      // Forcer padding: 0 pendant la capture pour éviter la réduction de largeur
      const root = templateDiv.querySelector('.document-container') || templateDiv;
      const prevPadding = (root as HTMLElement).style.padding;
      const prevMargin = (root as HTMLElement).style.margin;
      (root as HTMLElement).style.padding = '0';
      (root as HTMLElement).style.margin = '0';

      // Générer le canvas
      const canvas = await html2canvas(templateDiv, { 
        scale: 2,
        width: 794, // A4 width in pixels at 96 DPI
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        removeContainer: true,
        foreignObjectRendering: false,
        imageTimeout: 30000,
        scrollX: 0,
        scrollY: 0
      });

      // Restaurer les styles originaux
      (root as HTMLElement).style.padding = prevPadding;
      (root as HTMLElement).style.margin = prevMargin;

      // Convertir le canvas en image et l'ajouter au PDF
      const imgData = canvas.toDataURL('image/png');
      const pdfWidth = pageWidth - (2 * margin);
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      // Vérifier si l'image dépasse la hauteur de la page
      if (pdfHeight > pageHeight - (2 * margin)) {
        // Si l'image est trop haute, l'ajuster à la hauteur de la page
        const adjustedHeight = pageHeight - (2 * margin);
        const adjustedWidth = (canvas.width * adjustedHeight) / canvas.height;
        pdf.addImage(imgData, 'PNG', margin, margin, adjustedWidth, adjustedHeight);
      } else {
        // Sinon, dessiner bord à bord pour maximiser l'espace (padding déjà supprimé pendant la capture)
        pdf.addImage(imgData, 'PNG', margin, margin, pdfWidth, pdfHeight);
      }

      // Nettoyer le container temporaire
      document.body.removeChild(container);
      
      // Émettre la progression finale
      this.progressEvent.emit({
        progress: 100,
        message: 'Finalisation du document...',
        currentStep: 3,
        totalSteps: 3
      });
      
      // Nom du fichier
      const nom = evaluation.agent?.lastName || evaluation.agent?.last_name || agentInfo?.lastName || '';
      const matricule = evaluation.agent?.employeeId || evaluation.agent?.matricule || agentInfo?.matricule || '';
      const date = new Date().toLocaleDateString('fr-FR').replace(/\//g, '-');
      const fileName = `EIA_Fallback_${nom}_${matricule}_${date}.pdf`;
      
      pdf.save(fileName);
      console.log('PDF de fallback généré:', fileName);
      
    } catch (fallbackError) {
      console.error('Erreur lors de la génération du PDF de fallback:', fallbackError);
      
      // En dernier recours, utiliser la méthode de secours
      console.log('Tentative avec méthode de secours...');
      await this.generateFallbackPdfWithHtml2Canvas(html, evaluation, agentInfo);
    }
  }

  private async testTemplatesAccessibility(): Promise<void> {
    console.log('Test d\'accessibilité des templates...');
    
    for (const [key, url] of Object.entries(this.eiaTemplates)) {
      try {
        console.log(`Test du template ${key} (${url})...`);
        const response = await this.http.get(url, { responseType: 'text' }).toPromise();
        console.log(`✓ Template ${key} accessible (${response?.length || 0} caractères)`);
      } catch (error: any) {
        console.error(`âŒ Template ${key} non accessible:`, error);
        throw new Error(`Template ${key} non accessible: ${error.message}`);
      }
    }
    
    console.log('âœ… Tous les templates sont accessibles');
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
      
      console.log('Templates chargÃ©s:', Object.keys(templates));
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
    agentInfo?: any,
    autresFormationsData: any[] = []
  ): Promise<{ [key: string]: string }> {

    const populatedTemplates: { [key: string]: string } = {};

          // Données communes pour tous les templates
    const agentName = agentInfo?.agentName || evaluation?.agent?.lastName || evaluation?.agent?.name || 'N/A';
    const agentFirstName = agentInfo?.agentFirstName || evaluation?.agent?.firstName || evaluation?.agent?.firstName || 'N/A';
    const agentMatricule = agentInfo?.agentMatricule || evaluation?.agent?.matricule || evaluation?.agent?.employeeId || 'N/A';
    const agentStructure = agentInfo?.agentStructure || evaluation?.agent?.orgEntity || evaluation?.agent?.organizationalEntityCode || 'N/A';
    const agentPosition = agentInfo?.agentPosition || evaluation?.agent?.position || evaluation?.agent?.poste || 'N/A';
    const agentCategory = agentInfo?.agentCategory || evaluation?.agent?.category || evaluation?.agent?.categoryCode || 'N/A';

          // Traitement de chaque template avec des contextes spécifiques
    for (const [templateName, templateContent] of Object.entries(templates)) {
      console.log(`\nTraitement du template: ${templateName}`);

      let populatedTemplate = templateContent;

              // Création des contextes spécifiques pour chaque template
      if (templateName === 'synthese') {
        const isSubmitted = evaluation?.typeSheet === 'submitted';
        const appreciation = evaluation?.globalAppreciation || evaluation?.appreciation || this.getScoreAppreciation(evaluation?.globalScored) || '';
        
        console.log('Appréciation déterminée:', appreciation);
        console.log('Global scored:', evaluation?.globalScored);
        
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
          note_competences: this.getEiaScore(evaluation) || '',
          note_globale: evaluation?.globalAppreciation || evaluation?.appreciation || this.getScoreAppreciation(evaluation?.globalScored) || '',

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
        
        console.log('=== DEBUG SYNTHESE ===');
        console.log('Context Synthèse:', ctxSynthese);
        console.log('Note compétences:', ctxSynthese.note_competences);
        console.log('Note globale:', ctxSynthese.note_globale);
        console.log('Appréciation exceptionnelle:', ctxSynthese.appreciation_exceptionnelle);
        console.log('Appréciation significative:', ctxSynthese.appreciation_significative);
        console.log('Appréciation normale:', ctxSynthese.appreciation_normale);
        console.log('Appréciation insuffisante:', ctxSynthese.appreciation_insuffisante);
        console.log('=== FIN DEBUG SYNTHESE ===');
        
        populatedTemplate = this.renderTemplate(templateContent, ctxSynthese);

      } else if (templateName === 'tenueDuPoste') {
        console.log('\n=== DEBUG TENUE DU POSTE ===');
        console.log('Evaluation complète:', evaluation);
        console.log('Categories:', evaluation?.categories);
        console.log('Workbooks:', evaluation?.workbooks);
        
        // Recherche des catégories Savoir-faire et Savoir-être avec fallback sur workbooks
        const norm = (s: string) => s?.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
        
        // Recherche plus exhaustive des catégories
        let savoirFaire = null;
        let savoirEtre = null;
        
        // Essayer d'abord dans catégories
        if (evaluation?.categories) {
          savoirFaire = evaluation.categories.find((c: any) => 
            norm(c.title).includes('savoir') && norm(c.title).includes('faire')
          ) || evaluation.categories.find((c: any) => 
            norm(c.name).includes('savoir') && norm(c.name).includes('faire')
          );
          
          savoirEtre = evaluation.categories.find((c: any) => 
            norm(c.title).includes('savoir') && (norm(c.title).includes('etre') || norm(c.title).includes('Ãªtre'))
          ) || evaluation.categories.find((c: any) => 
            norm(c.name).includes('savoir') && (norm(c.name).includes('etre') || norm(c.name).includes('Ãªtre'))
          );
        }
        
        // Fallback sur workbooks
        if (!savoirFaire && evaluation?.workbooks) {
          savoirFaire = evaluation.workbooks.find((w: any) => 
            norm(w.title).includes('savoir') && norm(w.title).includes('faire')
          );
        }
        
        if (!savoirEtre && evaluation?.workbooks) {
          savoirEtre = evaluation.workbooks.find((w: any) => 
            norm(w.title).includes('savoir') && (norm(w.title).includes('etre') || norm(w.title).includes('Ãªtre'))
          );
        }
        
        // Fallback sur d'autres propriétés possibles
        if (!savoirFaire && evaluation?.sections) {
          savoirFaire = evaluation.sections.find((s: any) => 
            norm(s.title).includes('savoir') && norm(s.title).includes('faire')
          );
        }
        
        if (!savoirEtre && evaluation?.sections) {
          savoirEtre = evaluation.sections.find((s: any) => 
            norm(s.title).includes('savoir') && (norm(s.title).includes('etre') || norm(s.title).includes('Ãªtre'))
          );
        }
        
        // Si toujours rien trouvé, essayer avec les propriétés directes
        if (!savoirFaire && evaluation?.savoirFaire) {
          savoirFaire = evaluation.savoirFaire;
        }
        
        if (!savoirEtre && evaluation?.savoirEtre) {
          savoirEtre = evaluation.savoirEtre;
        }

        console.log('Savoir-faire trouvé:', savoirFaire);
        console.log('Savoir-être trouvé:', savoirEtre);
        
        if (savoirFaire) {
          console.log('Savoir-faire sections:', savoirFaire.sections || savoirFaire.sheets);
          if (savoirFaire.sections || savoirFaire.sheets) {
            (savoirFaire.sections || savoirFaire.sheets).forEach((s: any, index: number) => {
              console.log(`Section ${index}:`, s);
              console.log(`- Title:`, s.title);
              console.log(`- Indicators:`, s.indicators);
              if (s.indicators) {
                s.indicators.forEach((ind: any, indIndex: number) => {
                  console.log(`  - Indicateur ${indIndex}:`, ind);
                  console.log(`    - Label:`, ind.label);
                  console.log(`    - Selected Score:`, ind.selectedScore);
                  console.log(`    - Indicator Levels:`, ind.indicatorLevels);
                });
              }
            });
          }
        }

        // Debug de la structure des sections
        console.log('Structure savoirFaire:', {
          hasSections: !!savoirFaire?.sections,
          hasSheets: !!savoirFaire?.sheets,
          sections: savoirFaire?.sections,
          sheets: savoirFaire?.sheets,
          direct: savoirFaire
        });
        
        console.log('Structure savoirEtre:', {
          hasSections: !!savoirEtre?.sections,
          hasSheets: !!savoirEtre?.sheets,
          sections: savoirEtre?.sections,
          sheets: savoirEtre?.sheets,
          direct: savoirEtre
        });

        // Calculer les résultats de chaque rubrique
        const rubriqueResults = this.calculateRubriqueResults(evaluation);
        
        const ctxTenue = {
          // Informations de l'agent
          agent_last_name: agentName,
          agent_first_name: agentFirstName,
          agent_matricule: agentMatricule,
          agent_structure: agentStructure,
          agent_poste: agentPosition,
          agent_categorie: agentCategory,

          // Titre de la campagne
          campaign_title: this.getCampaignTitle(evaluation),

          // Titres des catÃ©gories principales
          savoir_faire_category_title: 'MAITRISE DU POSTE',
          savoir_etre_category_title: 'LES VALEURS',

          // Sections Savoir-faire avec fallback sur sheets
          savoir_faire_sections: (savoirFaire?.sections || savoirFaire?.sheets || [])
            .map((s: any) => this.buildSectionHTMLWithScore(s, 'savoir_faire')).join(''),
          savoir_faire_score_total: this.calculateSavoirFaireScores(evaluation).total,
          savoir_faire_score_max: this.calculateSavoirFaireScores(evaluation).max,
          savoir_faire_appreciation: this.calculateSavoirFaireScores(evaluation).appreciation,

          // Sections Savoir-Ãªtre avec fallback sur sheets
          savoir_etre_sections: (savoirEtre?.sections || savoirEtre?.sheets || [])
            .map((s: any) => this.buildSectionHTMLWithScore(s, 'savoir_etre')).join(''),
          savoir_etre_score_total: this.calculateSavoirEtreScores(evaluation).total,
          savoir_etre_score_max: this.calculateSavoirEtreScores(evaluation).max,
          savoir_etre_appreciation: this.calculateSavoirEtreScores(evaluation).appreciation,

          // Résultats de chaque rubrique (HTML généré)
          rubrique_results_html: this.generateRubriqueResultsHTML(rubriqueResults),

          // Scores totaux
          tenue_poste_score_total: this.calculateTenuePosteScores(evaluation).total,
          tenue_poste_score_max: (savoirFaire?.category_max_score || savoirFaire?.maxScore || 0) + (savoirEtre?.category_max_score || savoirEtre?.maxScore || 0),
          tenue_poste_appreciation: evaluation?.globalAppreciation || evaluation?.appreciation || ''
        };

        console.log('Context Tenue généré:', ctxTenue);
        console.log('=== FIN DEBUG TENUE DU POSTE ===\n');

        populatedTemplate = this.renderTemplate(templateContent, ctxTenue);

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

          // Indicateurs de compÃ©tences
          competences_indicators: this.buildCompetencesIndicators(competencesData),
          competences_count: competencesCount,
          competences_maitrisees: competencesMaitrisees,
          competences_a_ameliorer: competencesAAmeliorer,
          competences_appreciation: evaluation?.globalAppreciation || evaluation?.appreciation || ''
        };

        populatedTemplate = this.renderTemplate(templateContent, ctxCompetences);

      } else if (templateName === 'formations') {
        // Séparer les données : formationsData = compétences à combler, autresFormationsData = autres formations
        const competencesData = formationsData || [];
        
        const ctxFormations = {
          // Informations de l'agent
          agent_last_name: agentName,
          agent_first_name: agentFirstName,
          agent_matricule: agentMatricule,
          agent_structure: agentStructure,
          agent_poste: agentPosition,
          agent_categorie: agentCategory,

          // Compétences à combler
          competences_a_combler_indicators: this.buildCompetencesAComblerIndicators(competencesData),
          competences_a_combler_count: competencesData?.length || 0,

          // Autres formations
          autres_formations_indicators: this.buildAutresFormationsIndicators(autresFormationsData),
          autres_formations_count: autresFormationsData?.length || 0,

          // Totaux
          total_formations_count: (competencesData?.length || 0) + (autresFormationsData?.length || 0),
          formations_budget: (competencesData?.reduce((sum: number, f: any) => sum + (f.budget || 0), 0) || 0) + 
                           (autresFormationsData?.reduce((sum: number, f: any) => sum + (f.budget || 0), 0) || 0)
        };

        populatedTemplate = this.renderTemplate(templateContent, ctxFormations);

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
          carriere_horizon: evaluation?.careerHorizon || '',
          carriere_mobilite: evaluation?.mobilityType || '',
          carriere_domaine: evaluation?.interestDomain || '',
          carriere_actions: evaluation?.priorityActions || ''
        };

        populatedTemplate = this.renderTemplate(templateContent, ctxCarriere);
      }

      populatedTemplates[templateName] = populatedTemplate;
    }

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
    if (template.includes('CompÃ©tences') || template.includes('COMPETENCES')) {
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
            new RegExp(`CompÃ©tence ${index + 1}`, 'g'),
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
            new RegExp(`Niveau rÃ©el ${index + 1}`, 'g'),
            realLevel
          );
        }
      });
    }
    
    return template;
  }



  private injectCareerData(template: string, careerData: any): string {
    console.log('injectCareerData - careerData:', careerData);
    
    // Pour le template "Carrière", générer le contenu HTML de la carrière
    if (template.includes('CarriÃ¨re') || template.includes('CARRIERE')) {
      const questionsReponsesHtml = this.generateCareerQuestionsReponses(careerData);
      template = template.replace('{{carriere_questions_reponses}}', questionsReponsesHtml);
      
      const objectifsHtml = this.generateCareerObjectifs(careerData);
      template = template.replace('{{carriere_objectifs}}', objectifsHtml);
      
      // Injecter aussi les synthÃ¨ses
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
            new RegExp(`Question carriÃ¨re ${index + 1}`, 'g'),
            question
          );
        }
        
        if (response) {
          template = template.replace(
            new RegExp(`RÃ©ponse carriÃ¨re ${index + 1}`, 'g'),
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
            new RegExp(`Ã‰chÃ©ance ${index + 1}`, 'g'),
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
    if (score === null || score === undefined || score === '') {
      return 'Non évalué';
    }
    
    const numScore = typeof score === 'string' ? parseFloat(score) : score;
    
    if (isNaN(numScore) || numScore === 0) {
      return 'Non évalué';
    }
    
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

  private getCampaignTitle(evaluation: any): string {
    // Essayer de rÃ©cupÃ©rer le titre depuis l'objet campaign
    if (evaluation?.campaign?.title) {
      return evaluation.campaign.title;
    }
    if (evaluation?.campaign?.name) {
      return evaluation.campaign.name;
    }
    
    // Fallback : déterminer le titre basé sur l'URL ou le type de campagne
          // Si on a accès à l'URL, on peut déterminer le type de campagne
    if (typeof window !== 'undefined') {
      const url = window.location.href;
      if (url.includes('/halfway-campaign/')) {
        return 'EIA Mi-Parcours';
      } else if (url.includes('/final-campaign/')) {
        return 'EIA Annuelle';
      }
    }
    
    // Fallback par défaut
    return 'EIA - Évaluation Individuelle des Agents';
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

  private getEiaScore(evaluation: any): string {
    console.log('=== DEBUG GET EIA SCORE ===');
    console.log('Evaluation complète:', evaluation);
    
    // Essayer plusieurs sources pour la note EIA
    let score = '';
    
    // 1. Essayer normalResult.note
    if (evaluation?.normalResult) {
      const normalResultScore = this.getNormalResultValue(evaluation.normalResult, 'note');
      console.log('Score depuis normalResult.note:', normalResultScore);
      if (normalResultScore && normalResultScore !== '0') {
        score = normalResultScore;
      }
    }
    
    // 2. Essayer globalScored
    if (!score && evaluation?.globalScored) {
      console.log('Score depuis globalScored:', evaluation.globalScored);
      score = evaluation.globalScored.toString();
    }
    
    // 3. Essayer normalScore
    if (!score && evaluation?.normalScore) {
      console.log('Score depuis normalScore:', evaluation.normalScore);
      score = evaluation.normalScore.toString();
    }
    
    // 4. Essayer submittedScore
    if (!score && evaluation?.submittedScore) {
      console.log('Score depuis submittedScore:', evaluation.submittedScore);
      score = evaluation.submittedScore.toString();
    }
    
    // 5. Calculer depuis les scores des catégories si disponible
    if (!score && evaluation?.categories) {
      console.log('Calcul depuis les catégories...');
      const totalScore = this.calculateTotalScoreFromCategories(evaluation.categories);
      if (totalScore > 0) {
        score = totalScore.toString();
        console.log('Score calculé depuis catégories:', score);
      }
    }
    
    // 6. Calculer depuis workbooks si disponible
    if (!score && evaluation?.workbooks) {
      console.log('Calcul depuis les workbooks...');
      const totalScore = this.calculateTotalScoreFromWorkbooks(evaluation.workbooks);
      if (totalScore > 0) {
        score = totalScore.toString();
        console.log('Score calculé depuis workbooks:', score);
      }
    }
    
    console.log('Score EIA final:', score);
    console.log('=== FIN DEBUG GET EIA SCORE ===');
    
    return score;
  }

  private calculateTotalScoreFromCategories(categories: any[]): number {
    let totalScore = 0;
    let evaluatedCount = 0;
    
    categories.forEach((category: any) => {
      if (category.sections) {
        category.sections.forEach((section: any) => {
          if (section.indicators) {
            section.indicators.forEach((indicator: any) => {
              if (indicator.selectedScore !== null && indicator.selectedScore !== undefined && indicator.selectedScore !== '') {
                const score = parseFloat(indicator.selectedScore) || 0;
                totalScore += score;
                evaluatedCount++;
              }
            });
          }
        });
      }
    });
    
    console.log(`Score total depuis catégories: ${totalScore} (${evaluatedCount} indicateurs évalués)`);
    return totalScore;
  }

  private calculateTotalScoreFromWorkbooks(workbooks: any[]): number {
    let totalScore = 0;
    let evaluatedCount = 0;
    
    workbooks.forEach((workbook: any) => {
      if (workbook.sheets) {
        workbook.sheets.forEach((sheet: any) => {
          if (sheet.indicators) {
            sheet.indicators.forEach((indicator: any) => {
              if (indicator.selectedScore !== null && indicator.selectedScore !== undefined && indicator.selectedScore !== '') {
                const score = parseFloat(indicator.selectedScore) || 0;
                totalScore += score;
                evaluatedCount++;
              }
            });
          }
        });
      }
    });
    
    console.log(`Score total depuis workbooks: ${totalScore} (${evaluatedCount} indicateurs évalués)`);
    return totalScore;
  }

  private calculateRubriqueResults(evaluation: any): Array<{title: string, total: number, max: number, appreciation: string, indicatorCount: number}> {
    console.log('=== CALCUL RÉSULTATS RUBRIQUES ===');
    
    const results: Array<{title: string, total: number, max: number, appreciation: string, indicatorCount: number}> = [];
    
    // Liste des rubriques à exclure
    const excludedRubriques = [
      'compétences requises',
      'competences requises',
      'formations',
      'carrière',
      'carriere',
      'synthèse globale',
      'synthese globale',
      'synthèse',
      'synthese'
    ];
    
    // Fonction pour normaliser le titre
    const normalizeTitle = (title: string): string => {
      return title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    };
    
    // Essayer d'abord avec categories
    if (evaluation?.categories && evaluation.categories.length > 0) {
      console.log('Calcul depuis categories:', evaluation.categories.length);
      
      evaluation.categories.forEach((category: any, index: number) => {
        const categoryTitle = category.title || category.name || `Rubrique ${index + 1}`;
        const normalizedTitle = normalizeTitle(categoryTitle);
        
        // Vérifier si la rubrique doit être exclue
        const shouldExclude = excludedRubriques.some(excluded => 
          normalizedTitle.includes(excluded)
        );
        
        if (shouldExclude) {
          console.log(`Rubrique "${categoryTitle}" exclue (dans la liste d'exclusion)`);
          return;
        }
        
        let totalScore = 0;
        let indicatorCount = 0;
        let evaluatedCount = 0;
        
        if (category.sections) {
          category.sections.forEach((section: any) => {
            if (section.indicators) {
              section.indicators.forEach((indicator: any) => {
                indicatorCount++;
                if (indicator.selectedScore !== null && indicator.selectedScore !== undefined && indicator.selectedScore !== '') {
                  const score = parseFloat(indicator.selectedScore) || 0;
                  totalScore += score;
                  evaluatedCount++;
                }
              });
            }
          });
        }
        
        const maxScore = indicatorCount * 150; // Chaque indicateur vaut 150 points max
        const appreciation = evaluatedCount > 0 ? this.getScoreAppreciation(totalScore / evaluatedCount) : 'Non évalué';
        
        results.push({
          title: categoryTitle,
          total: totalScore,
          max: maxScore,
          appreciation: appreciation,
          indicatorCount: indicatorCount
        });
        
        console.log(`Rubrique "${categoryTitle}": ${totalScore}/${maxScore} - ${appreciation} (${indicatorCount} indicateurs)`);
      });
    }
    
    // Fallback sur workbooks si pas de categories
    if (results.length === 0 && evaluation?.workbooks && evaluation.workbooks.length > 0) {
      console.log('Calcul depuis workbooks:', evaluation.workbooks.length);
      
      evaluation.workbooks.forEach((workbook: any, index: number) => {
        const workbookTitle = workbook.title || workbook.name || `Rubrique ${index + 1}`;
        const normalizedTitle = normalizeTitle(workbookTitle);
        
        // Vérifier si la rubrique doit être exclue
        const shouldExclude = excludedRubriques.some(excluded => 
          normalizedTitle.includes(excluded)
        );
        
        if (shouldExclude) {
          console.log(`Rubrique "${workbookTitle}" exclue (dans la liste d'exclusion)`);
          return;
        }
        
        let totalScore = 0;
        let indicatorCount = 0;
        let evaluatedCount = 0;
        
        if (workbook.sheets) {
          workbook.sheets.forEach((sheet: any) => {
            if (sheet.indicators) {
              sheet.indicators.forEach((indicator: any) => {
                indicatorCount++;
                if (indicator.selectedScore !== null && indicator.selectedScore !== undefined && indicator.selectedScore !== '') {
                  const score = parseFloat(indicator.selectedScore) || 0;
                  totalScore += score;
                  evaluatedCount++;
                }
              });
            }
          });
        }
        
        const maxScore = indicatorCount * 150;
        const appreciation = evaluatedCount > 0 ? this.getScoreAppreciation(totalScore / evaluatedCount) : 'Non évalué';
        
        results.push({
          title: workbookTitle,
          total: totalScore,
          max: maxScore,
          appreciation: appreciation,
          indicatorCount: indicatorCount
        });
        
        console.log(`Rubrique "${workbookTitle}": ${totalScore}/${maxScore} - ${appreciation} (${indicatorCount} indicateurs)`);
      });
    }
    
    console.log('=== FIN CALCUL RÉSULTATS RUBRIQUES ===');
    return results;
  }

  private generateRubriqueResultsHTML(rubriqueResults: Array<{title: string, total: number, max: number, appreciation: string, indicatorCount: number}>): string {
    if (!rubriqueResults || rubriqueResults.length === 0) {
      return '<div class="rubrique-item"><div class="rubrique-title">Aucune rubrique évaluée</div></div>';
    }
    
    return rubriqueResults.map(rubrique => `
      <div class="rubrique-item">
        <div class="rubrique-title">${rubrique.title}</div>
        <div class="rubrique-score">
          Score : ${rubrique.total} / ${rubrique.max} - ${rubrique.appreciation}
        </div>
      </div>
    `).join('');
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
      // Informations employÃ©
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
                // GÃ©nÃ©rer les niveaux attendus
                let expectedLevelsHtml = '';
                if (indicator.indicatorLevels && indicator.indicatorLevels.length > 0) {
                  expectedLevelsHtml = '<ul class="expected-levels">';
                  indicator.indicatorLevels.forEach((level: any) => {
                    expectedLevelsHtml += `<li>${level.label || level.indicatorLevelTitle || ''}</li>`;
                  });
                  expectedLevelsHtml += '</ul>';
                }
                
                // Trouver le niveau sÃ©lectionnÃ©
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
    
    // Chercher la catÃ©gorie "Savoir & Savoir Faire"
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
    
    // Chercher la catÃ©gorie "Savoir ÃŠtre"
    const savoirEtreCategory = this.findCategoryByTitle(evaluation, 'Savoir ÃŠtre');
    
    if (savoirEtreCategory && savoirEtreCategory.sections) {
      savoirEtreCategory.sections.forEach((section: any) => {
        sectionsHtml += this.generateSectionHtml(section, 'Savoir ÃŠtre');
      });
    }
    
    return sectionsHtml;
  }

  private findCategoryByTitle(evaluation: any, title: string): any {
    // Chercher dans evaluation.categories (structure mappÃ©e)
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
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th class="criteria-col">Critères</th>
                <th class="expected-col">Niveau attendu</th>
                <th class="score-col">Score & Appréciation</th>
              </tr>
            </thead>
            <tbody>
    `;
    
    // GÃ©nÃ©rer les lignes pour les indicateurs/blocks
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
    // GÃ©nÃ©rer les niveaux attendus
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
    
    // Trouver le niveau sÃ©lectionnÃ©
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
    let evaluatedIndicators = 0;

    const savoirFaireCategory = this.findCategoryByTitle(evaluation, 'Savoir & Savoir Faire');
    
    if (savoirFaireCategory && savoirFaireCategory.sections) {
      savoirFaireCategory.sections.forEach((section: any) => {
        if (section.blocks) {
          section.blocks.forEach((block: any) => {
            indicatorCount++;
            maxPossibleScore += 150;
            if (block.selectedScore !== null && block.selectedScore !== undefined && block.selectedScore !== '') {
              const score = parseFloat(block.selectedScore) || 0;
              totalScore += score;
              evaluatedIndicators++;
            }
          });
        } else if (section.indicators) {
          section.indicators.forEach((indicator: any) => {
            indicatorCount++;
            maxPossibleScore += 150;
            if (indicator.selectedScore !== null && indicator.selectedScore !== undefined && indicator.selectedScore !== '') {
              const score = parseFloat(indicator.selectedScore) || 0;
              totalScore += score;
              evaluatedIndicators++;
            }
          });
        }
      });
    }

    let appreciation = 'Non évalué';
    if (evaluatedIndicators > 0) {
      const averageScore = totalScore / evaluatedIndicators;
      appreciation = this.getScoreAppreciation(averageScore);
    } else if (indicatorCount > 0) {
      appreciation = 'Aucune évaluation';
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
    let evaluatedIndicators = 0;

    const savoirEtreCategory = this.findCategoryByTitle(evaluation, 'Savoir ÃŠtre');
    
    if (savoirEtreCategory && savoirEtreCategory.sections) {
      savoirEtreCategory.sections.forEach((section: any) => {
        if (section.blocks) {
          section.blocks.forEach((block: any) => {
            indicatorCount++;
            maxPossibleScore += 150;
            if (block.selectedScore !== null && block.selectedScore !== undefined && block.selectedScore !== '') {
              const score = parseFloat(block.selectedScore) || 0;
              totalScore += score;
              evaluatedIndicators++;
            }
          });
        } else if (section.indicators) {
          section.indicators.forEach((indicator: any) => {
            indicatorCount++;
            maxPossibleScore += 150;
            if (indicator.selectedScore !== null && indicator.selectedScore !== undefined && indicator.selectedScore !== '') {
              const score = parseFloat(indicator.selectedScore) || 0;
              totalScore += score;
              evaluatedIndicators++;
            }
          });
        }
      });
    }

    let appreciation = 'Non évalué';
    if (evaluatedIndicators > 0) {
      const averageScore = totalScore / evaluatedIndicators;
      appreciation = this.getScoreAppreciation(averageScore);
    } else if (indicatorCount > 0) {
      appreciation = 'Aucune évaluation';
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
    let evaluatedIndicators = 0;

    console.log('=== DEBUG CALCUL TENUE POSTE ===');
    console.log('Evaluation:', evaluation);

    if (evaluation.workbooks) {
      evaluation.workbooks.forEach((workbook: any, wbIndex: number) => {
        console.log(`Workbook ${wbIndex}:`, workbook);
        if (workbook.sheets) {
          workbook.sheets.forEach((sheet: any, sheetIndex: number) => {
            console.log(`Sheet ${sheetIndex}:`, sheet);
            if (sheet.indicators) {
              sheet.indicators.forEach((indicator: any, indIndex: number) => {
                indicatorCount++;
                maxPossibleScore += 150;
                console.log(`Indicateur ${indIndex}:`, indicator);
                console.log(`Selected Score (avant):`, indicator.selectedScore, 'Type:', typeof indicator.selectedScore);
                
                if (indicator.selectedScore !== null && indicator.selectedScore !== undefined && indicator.selectedScore !== '') {
                  // Convertir en nombre et s'assurer que c'est valide
                  const score = parseFloat(indicator.selectedScore) || 0;
                  console.log(`Score converti:`, score);
                  totalScore += score;
                  evaluatedIndicators++;
                }
              });
            }
          });
        }
      });
    }

    console.log(`Total Score: ${totalScore}, Max Possible: ${maxPossibleScore}, Evaluated: ${evaluatedIndicators}`);
    console.log('=== FIN DEBUG CALCUL TENUE POSTE ===');

    let appreciation = 'Non évalué';
    if (evaluatedIndicators > 0) {
      const averageScore = totalScore / evaluatedIndicators;
      appreciation = this.getScoreAppreciation(averageScore);
    } else if (indicatorCount > 0) {
      appreciation = 'Aucune évaluation';
    }

    return { 
      total: totalScore, 
      max: maxPossibleScore, 
      appreciation: appreciation 
    };
  }

  private generateCompetencesIndicators(competencesData: any[]): string {
    console.log('generateCompetencesIndicators - donnÃ©es reÃ§ues:', competencesData);
    
    let indicatorsHtml = '';
    
    if (competencesData && competencesData.length > 0) {
      competencesData.forEach((comp: any, index: number) => {
        console.log(`CompÃ©tence ${index + 1}:`, comp);
        
        // Adapter aux diffÃ©rentes structures possibles des donnÃ©es
        const compName = comp.name || comp.nom || comp.skillTitle || comp.title || `CompÃ©tence ${index + 1}`;
        const requiredLevel = comp.requiredLevel?.requiredLevelCode || comp.requiredLevel || comp.requiredLevelCode || 'N/A';
        const realLevel = comp.realLevelCode || comp.realLevel || comp.actualLevel || 'N/A';
        
        // DÃ©terminer la classe du niveau rÃ©el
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
          </tr>
        `;
      });
    } else {
      indicatorsHtml = `
        <tr>
          <td colspan="3" style="text-align: center; color: #666; font-style: italic;">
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
    if (!formationsData || formationsData.length === 0) return '';
    
    // GÃ©nÃ©rer seulement les lignes du tableau, pas l'en-tÃªte (dÃ©jÃ  prÃ©sent dans le template)
    const tableRows = formationsData.map((formation: any) => {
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
    }).join('');
    
    return tableRows;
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
    console.log('renderTemplate - Début du rendu');
    console.log('Template reçu:', template.substring(0, 200) + '...');
    console.log('Données reçues:', data);
    
    let result = template;
    
    // Remplacer tous les placeholders trouvés
    const placeholders = template.match(/\{\{\s*([a-zA-Z0-9_.]+)\s*\}\}/g);
    if (placeholders) {
      console.log('Placeholders trouvés:', placeholders);
      
      placeholders.forEach(placeholder => {
        const key = placeholder.replace(/\{\{\s*|\s*\}\}/g, '');
        const value = this.get(data, key);
        const replacement = (value === undefined || value === null) ? '' : String(value);
        
        console.log(`Remplacement: ${placeholder} -> ${replacement}`);
        result = result.replace(new RegExp(placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), replacement);
      });
    } else {
      console.log('Aucun placeholder trouvé dans le template');
    }
    
    console.log('renderTemplate - Rendu terminé');
    console.log('Résultat final (200 premiers caractères):', result.substring(0, 200) + '...');
    
    return result;
  }

  // Construction des blocs HTML pour les sections
  private buildSectionHTML(section: any): string {
    if (!section || !section.indicators) {
      console.log('buildSectionHTML - Section ou indicateurs manquants:', section);
      return '';
    }

    console.log('buildSectionHTML - section:', section);
    console.log('buildSectionHTML - indicators:', section.indicators);

    // Récupérer le titre de la section
    const sectionTitle = section.title || section.name || 'Section';
    
    let html = `<div class="section">
      <div class="section-title">${sectionTitle}</div>
      <table class="data-table">
        <thead>
          <tr>
            <th class="criteria-col">Critères</th>
            <th class="expected-col">Niveau attendu</th>
            <th class="score-col">Score</th>
          </tr>
        </thead>
        <tbody>`;

    section.indicators.forEach((indicator: any, indicatorIndex: number) => {
      console.log(`\n--- Indicateur ${indicatorIndex} ---`);
      console.log('Indicateur complet:', indicator);
      console.log('Selected Score:', indicator.selectedScore);
      console.log('Levels:', indicator.indicatorLevels);
      
      // Vérifier que l'indicateur a des niveaux
      if (!indicator.indicatorLevels || indicator.indicatorLevels.length === 0) {
        console.log('Indicateur sans niveaux, passage au suivant');
        return;
      }

      // Utiliser les bonnes propriétés selon la structure des données
      const indicatorTitle = indicator.title || indicator.label || indicator.name || `Indicateur ${indicatorIndex + 1}`;
      const rowCount = indicator.indicatorLevels.length;

      console.log(`ðŸš€ ROWSPAN APPLIQUÉ: ${indicatorTitle} avec rowspan="${rowCount}"`);

      // Première ligne avec rowspan sur la colonne Critères
      const firstLevel = indicator.indicatorLevels[0];
      console.log(`Comparaison score - Selected: "${indicator.selectedScore}" (type: ${typeof indicator.selectedScore}), First Level: "${firstLevel.score}" (type: ${typeof firstLevel.score})`);
      
      // Normaliser les scores pour la comparaison (enlever les .00 si nécessaire)
      const normalizedSelected = String(indicator.selectedScore).replace(/\.00$/, '');
      const normalizedFirstLevel = String(firstLevel.score).replace(/\.00$/, '');
      
      console.log(`Scores normalisés - Selected: "${normalizedSelected}", First Level: "${normalizedFirstLevel}"`);
      
      const isFirstSelected = indicator.selectedScore !== null && 
                            indicator.selectedScore !== undefined && 
                            normalizedFirstLevel === normalizedSelected;
      
      console.log(`Première ligne sélectionnée: ${isFirstSelected}`);
      
      const firstLevelDescription = firstLevel.description || firstLevel.label || firstLevel.title || firstLevel.text || `Niveau ${firstLevel.score}`;
      const firstLevelScore = firstLevel.score || 0;
      const firstScoreAppreciation = this.getScoreAppreciation(firstLevelScore);
      
      const firstRowClass = isFirstSelected ? 'selected-row' : '';
      const firstScoreStyle = isFirstSelected ? 'color: #4caf50; font-weight: bold;' : 'color: #000000;';
      
      html += `
        <tr class="${firstRowClass}">
          <td class="criteria-col" rowspan="${rowCount}">${indicatorTitle}</td>
          <td class="expected-col">${firstLevelDescription}</td>
          <td class="score-col" style="${firstScoreStyle}">${firstScoreAppreciation}</td>
        </tr>`;
      
      console.log(`HTML première ligne généré avec classe: "${firstRowClass}"`);
      console.log(`HTML première ligne complet:`, html.split('\n').slice(-1)[0]);

      // Lignes suivantes (sans la colonne Critères car elle est fusionnée)
      for (let i = 1; i < indicator.indicatorLevels.length; i++) {
        const level = indicator.indicatorLevels[i];
        console.log(`Comparaison score ligne ${i} - Selected: "${indicator.selectedScore}", Level: "${level.score}"`);
        
        // Normaliser les scores pour la comparaison
        const normalizedLevel = String(level.score).replace(/\.00$/, '');
        
        console.log(`Score normalisé ligne ${i}: "${normalizedLevel}"`);
        
        const isSelected = indicator.selectedScore !== null && 
                          indicator.selectedScore !== undefined && 
                          normalizedLevel === normalizedSelected;
        
        console.log(`Ligne ${i} sélectionnée: ${isSelected}`);
        
        const rowClass = isSelected ? 'selected-row' : '';
        const scoreStyle = isSelected ? 'color: #4caf50; font-weight: bold;' : 'color: #000000;';
        
        const levelDescription = level.description || level.label || level.title || level.text || `Niveau ${level.score}`;
        const levelScore = level.score || 0;
        const scoreAppreciation = this.getScoreAppreciation(levelScore);
        
        console.log(`- Level ${i}:`, level);
        console.log(`- Description:`, levelDescription);
        console.log(`- Score:`, levelScore);
        console.log(`- Is Selected:`, isSelected);
        
        html += `
          <tr class="${rowClass}">
            <td class="expected-col">${levelDescription}</td>
            <td class="score-col" style="${scoreStyle}">${scoreAppreciation}</td>
          </tr>`;
        
        console.log(`HTML ligne ${i} généré avec classe: "${rowClass}"`);
        console.log(`HTML ligne ${i} complet:`, html.split('\n').slice(-1)[0]);
      }
    });

    html += `
        </tbody>
      </table>
    </div>`;

    console.log('🚀 HTML FINAL GÉNÉRÉ AVEC ROWSPAN:', html);
    console.log('🚀 Classes CSS appliquées dans le HTML:', html.includes('selected-row') ? 'OUI' : 'NON');
    
    // Compter le nombre de lignes avec selected-row
    const selectedRowCount = (html.match(/selected-row/g) || []).length;
    console.log(`🚀 Nombre de lignes avec selected-row: ${selectedRowCount}`);
    
    return html;
  }

  private buildSectionHTMLWithScore(section: any, categoryType: string): string {
    if (!section || !section.indicators) {
      console.log('buildSectionHTMLWithScore - Section ou indicateurs manquants:', section);
      return '';
    }

    console.log('buildSectionHTMLWithScore - section:', section);
    console.log('buildSectionHTMLWithScore - categoryType:', categoryType);

    // Récupérer le titre de la section
    const sectionTitle = section.title || section.name || 'Section';
    
    // Calculer le score de cette section
    let sectionScore = 0;
    let sectionMaxScore = 0;
    let evaluatedCount = 0;
    
    if (section.indicators) {
      section.indicators.forEach((indicator: any) => {
        sectionMaxScore += 150; // Chaque indicateur vaut 150 points max
        if (indicator.selectedScore !== null && indicator.selectedScore !== undefined && indicator.selectedScore !== '') {
          const score = parseFloat(indicator.selectedScore) || 0;
          sectionScore += score;
          evaluatedCount++;
        }
      });
    }
    
    const sectionAppreciation = evaluatedCount > 0 ? this.getScoreAppreciation(sectionScore / evaluatedCount) : 'Non évalué';
    
    let html = `<div class="section">
      <div class="section-title">
        ${sectionTitle}
        <div class="section-score">Score : ${sectionScore} / ${sectionMaxScore} - ${sectionAppreciation}</div>
      </div>
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th class="criteria-col">Critères</th>
              <th class="expected-col">Niveau attendu</th>
              <th class="score-col">Score</th>
            </tr>
          </thead>
          <tbody>`;

    section.indicators.forEach((indicator: any, indicatorIndex: number) => {
      console.log(`\n--- Indicateur ${indicatorIndex} ---`);
      console.log('Indicateur complet:', indicator);
      console.log('Selected Score:', indicator.selectedScore);
      console.log('Levels:', indicator.indicatorLevels);
      
      // Vérifier que l'indicateur a des niveaux
      if (!indicator.indicatorLevels || indicator.indicatorLevels.length === 0) {
        console.log('Indicateur sans niveaux, passage au suivant');
        return;
      }

      // Utiliser les bonnes propriétés selon la structure des données
      const indicatorTitle = indicator.title || indicator.label || indicator.name || `Indicateur ${indicatorIndex + 1}`;
      const rowCount = indicator.indicatorLevels.length;

      console.log(`🚀 ROWSPAN APPLIQUÉ: ${indicatorTitle} avec rowspan="${rowCount}"`);

      // Première ligne avec rowspan sur la colonne Critères
      const firstLevel = indicator.indicatorLevels[0];
      console.log(`Comparaison score - Selected: "${indicator.selectedScore}" (type: ${typeof indicator.selectedScore}), First Level: "${firstLevel.score}" (type: ${typeof firstLevel.score})`);
      
      // Normaliser les scores pour la comparaison (enlever les .00 si nécessaire)
      const normalizedSelected = String(indicator.selectedScore).replace(/\.00$/, '');
      const normalizedFirstLevel = String(firstLevel.score).replace(/\.00$/, '');
      
      console.log(`Scores normalisés - Selected: "${normalizedSelected}", First Level: "${normalizedFirstLevel}"`);
      
      const isFirstSelected = indicator.selectedScore !== null && 
                            indicator.selectedScore !== undefined && 
                            normalizedFirstLevel === normalizedSelected;
      
      console.log(`Première ligne sélectionnée: ${isFirstSelected}`);
      
      const firstLevelDescription = firstLevel.description || firstLevel.label || firstLevel.title || firstLevel.text || `Niveau ${firstLevel.score}`;
      const firstLevelScore = firstLevel.score || 0;
      const firstScoreAppreciation = this.getScoreAppreciation(firstLevelScore);
      
      const firstRowClass = isFirstSelected ? 'selected-row' : '';
      const firstScoreStyle = isFirstSelected ? 'color: #4caf50; font-weight: bold;' : 'color: #000000;';
      
      html += `
        <tr class="${firstRowClass}">
          <td class="criteria-col" rowspan="${rowCount}">${indicatorTitle}</td>
          <td class="expected-col">${firstLevelDescription}</td>
          <td class="score-col" style="${firstScoreStyle}">${firstScoreAppreciation}</td>
        </tr>`;
      
      console.log(`HTML première ligne généré avec classe: "${firstRowClass}"`);
      console.log(`HTML première ligne complet:`, html.split('\n').slice(-1)[0]);

      // Lignes suivantes (sans la colonne Critères car elle est fusionnée)
      for (let i = 1; i < indicator.indicatorLevels.length; i++) {
        const level = indicator.indicatorLevels[i];
        console.log(`Comparaison score ligne ${i} - Selected: "${indicator.selectedScore}", Level: "${level.score}"`);
        
        // Normaliser les scores pour la comparaison
        const normalizedLevel = String(level.score).replace(/\.00$/, '');
        
        console.log(`Score normalisé ligne ${i}: "${normalizedLevel}"`);
        
        const isSelected = indicator.selectedScore !== null && 
                          indicator.selectedScore !== undefined && 
                          normalizedLevel === normalizedSelected;
        
        console.log(`Ligne ${i} sélectionnée: ${isSelected}`);
        
        const rowClass = isSelected ? 'selected-row' : '';
        const scoreStyle = isSelected ? 'color: #4caf50; font-weight: bold;' : 'color: #000000;';
        
        const levelDescription = level.description || level.label || level.title || level.text || `Niveau ${level.score}`;
        const levelScore = level.score || 0;
        const scoreAppreciation = this.getScoreAppreciation(levelScore);
        
        console.log(`- Level ${i}:`, level);
        console.log(`- Description:`, levelDescription);
        console.log(`- Score:`, levelScore);
        console.log(`- Is Selected:`, isSelected);
        
        html += `
          <tr class="${rowClass}">
            <td class="expected-col">${levelDescription}</td>
            <td class="score-col" style="${scoreStyle}">${scoreAppreciation}</td>
          </tr>`;
        
        console.log(`HTML ligne ${i} généré avec classe: "${rowClass}"`);
        console.log(`HTML ligne ${i} complet:`, html.split('\n').slice(-1)[0]);
      }
    });

    html += `
        </tbody>
      </table>
    </div>
  </div>`;

    console.log('🚀 HTML FINAL GÉNÉRÉ AVEC ROWSPAN ET SCORE:', html);
    console.log('🚀 Classes CSS appliquées dans le HTML:', html.includes('selected-row') ? 'OUI' : 'NON');
    
    // Compter le nombre de lignes avec selected-row
    const selectedRowCount = (html.match(/selected-row/g) || []).length;
    console.log(`🚀 Nombre de lignes avec selected-row: ${selectedRowCount}`);
    
    return html;
  }

  private buildCompetencesIndicators(competencesData: any[]): string {
    if (!competencesData || competencesData.length === 0) return '<p style="text-align: center; color: #666; font-style: italic; padding: 20px;">Aucune compétence évaluée</p>';
    
    // Générer seulement les lignes du tableau, pas l'en-tête (déjà présent dans le template)
    const tableRows = competencesData.map((comp: any) => {
      const name = comp.name || comp.nom || comp.skillTitle || comp.requiredLevel?.skillLabel || 'N/A';
      const requiredLevel = comp.requiredLevel?.requiredLevelLabel || comp.requiredLevelLabel || 'N/A';
      const realLevel = comp.realLevelLabel || comp.realLevel?.label || 'N/A';
      
      // Vérifier si la compétence est maîtrisée (niveau réel >= niveau requis)
      const realLevelNum = parseFloat(realLevel) || 0;
      const requiredLevelNum = parseFloat(requiredLevel) || 0;
      const isMastered = realLevelNum >= requiredLevelNum;
      const rowClass = isMastered ? 'mastered-row' : '';
      
      return `
        <tr class="${rowClass}" style="page-break-inside: avoid; break-inside: avoid;">
          <td style="font-weight: 500; padding: 8px 6px; page-break-inside: avoid; break-inside: avoid;">${name}</td>
          <td style="text-align: center; padding: 8px 6px; page-break-inside: avoid; break-inside: avoid;">${requiredLevel}</td>
          <td style="text-align: center; padding: 8px 6px; font-weight: bold; color: #39B54A; page-break-inside: avoid; break-inside: avoid;">${realLevel}</td>
        </tr>
      `;
    }).join('');
    
    return tableRows;
  }

  private buildCompetencesAComblerIndicators(competencesData: any[]): string {
    if (!competencesData || competencesData.length === 0) {
      return '<tr><td colspan="5" style="text-align: center; color: #666; font-style: italic; padding: 20px;">Aucune donnée disponible</td></tr>';
    }
    
    // GÃ©nÃ©rer seulement les lignes du tableau, pas l'en-tÃªte (dÃ©jÃ  prÃ©sent dans le template)
    const tableRows = competencesData.map((competence: any) => {
      const code = competence.code || competence.skillCode || 'N/A';
      const skillTitle = competence.skillTitle || competence.title || 'N/A';
      const requiredLevel = competence.requiredLevel || 'N/A';
      const actualLevel = competence.actualLevel || 'N/A';
      const rawStatus = competence.status || 'N/A';
      const status = this.translateFormationStatus(rawStatus);
      
      return `
        <tr style="page-break-inside: avoid; break-inside: avoid;">
          <td style="font-weight: 500; padding: 8px 6px; page-break-inside: avoid; break-inside: avoid;">${code}</td>
          <td style="padding: 8px 6px; page-break-inside: avoid; break-inside: avoid;">${skillTitle}</td>
          <td style="text-align: center; padding: 8px 6px; page-break-inside: avoid; break-inside: avoid;">${requiredLevel}</td>
          <td style="text-align: center; padding: 8px 6px; page-break-inside: avoid; break-inside: avoid;">${actualLevel}</td>
          <td style="text-align: center; padding: 8px 6px; font-weight: bold; color: #39B54A; page-break-inside: avoid; break-inside: avoid;">${status}</td>
        </tr>
      `;
    }).join('');
    
    return tableRows;
  }

  private buildAutresFormationsIndicators(autresFormationsData: any[]): string {
    if (!autresFormationsData || autresFormationsData.length === 0) {
      return '<tr><td colspan="5" style="text-align: center; color: #666; font-style: italic; padding: 20px;">Aucune donnée disponible</td></tr>';
    }
    
    // GÃ©nÃ©rer seulement les lignes du tableau, pas l'en-tÃªte (dÃ©jÃ  prÃ©sent dans le template)
    const tableRows = autresFormationsData.map((formation: any) => {
      const name = formation.name || formation.nom || formation.title || 'N/A';
      const type = formation.type || formation.formationType || 'N/A';
      const date = formation.date || formation.startDate || formation.formationDate || 'N/A';
      const rawStatus = formation.status || formation.formationStatus || 'N/A';
      const status = this.translateFormationStatus(rawStatus);
      const priority = formation.priority || formation.priorite || 'N/A';
      
      return `
        <tr style="page-break-inside: avoid; break-inside: avoid;">
          <td style="font-weight: 500; padding: 8px 6px; page-break-inside: avoid; break-inside: avoid;">${name}</td>
          <td style="text-align: center; padding: 8px 6px; page-break-inside: avoid; break-inside: avoid;">${type}</td>
          <td style="text-align: center; padding: 8px 6px; page-break-inside: avoid; break-inside: avoid;">${date}</td>
          <td style="text-align: center; padding: 8px 6px; font-weight: bold; color: #39B54A; page-break-inside: avoid; break-inside: avoid;">${status}</td>
          <td style="text-align: center; padding: 8px 6px; font-weight: bold; color: #39B54A; page-break-inside: avoid; break-inside: avoid;">${priority}</td>
        </tr>
      `;
    }).join('');
    
    return tableRows;
  }

  private translateFormationStatus(status: string): string {
    const statusMap: { [key: string]: string } = {
      'not-initialized': 'Non initialisé',
      'initialized': 'Initialisé',
      'in-progress': 'En cours',
      'completed': 'Terminé',
      'cancelled': 'Annulé',
      'pending': 'En attente',
      'approved': 'Approuvé',
      'rejected': 'Rejeté',
      'draft': 'Brouillon',
      'submitted': 'Soumis',
      'validated': 'Validé',
      'closed': 'Clôturé',
      'active': 'Actif',
      'inactive': 'Inactif',
      'scheduled': 'Programmé',
      'ongoing': 'En cours',
      'finished': 'Terminé',
      'suspended': 'Suspendu',
      'rescheduled': 'Reprogrammé',
      'postponed': 'Reporté'
    };
    
    const normalizedStatus = status.toLowerCase().trim();
    return statusMap[normalizedStatus] || status;
  }

  private buildFormationsIndicators(formationsData: any[]): string {
    if (!formationsData || formationsData.length === 0) return '';
    
    // GÃ©nÃ©rer seulement les lignes du tableau, pas l'en-tÃªte (dÃ©jÃ  prÃ©sent dans le template)
    const tableRows = formationsData.map((formation: any) => {
      const name = formation.name || formation.nom || formation.title || 'N/A';
      const type = formation.type || formation.formationType || 'N/A';
      const date = formation.date || formation.startDate || formation.formationDate || 'N/A';
      const rawStatus = formation.status || formation.formationStatus || 'N/A';
      const status = this.translateFormationStatus(rawStatus);
      
      // Vérifier si la formation est prioritaire
      const isPriority = formation.priority === 'Haute' || formation.priority === 'High' || 
                        formation.priorite === 'Haute' || formation.priorite === 'High';
      const rowClass = isPriority ? 'priority-row' : '';
      
      return `
        <tr class="${rowClass}" style="page-break-inside: avoid; break-inside: avoid;">
          <td style="font-weight: 500; padding: 8px 6px; page-break-inside: avoid; break-inside: avoid;">${name}</td>
          <td style="text-align: center; padding: 8px 6px; page-break-inside: avoid; break-inside: avoid;">${type}</td>
          <td style="text-align: center; padding: 8px 6px; page-break-inside: avoid; break-inside: avoid;">${date}</td>
          <td class="status-col" style="text-align: center; padding: 8px 6px; font-weight: bold; color: #39B54A; page-break-inside: avoid; break-inside: avoid;">${status}</td>
        </tr>
      `;
    }).join('');
    
    return tableRows;
  }

  private buildCareerQuestionsReponses(careerData: any): string {
    if (!careerData || !careerData.questions || !careerData.answers) return '<p style="text-align: center; color: #666; font-style: italic; padding: 20px;">Aucune question de carrière</p>';
    
    const questionsMap = new Map();
    careerData.questions.forEach((q: any) => {
      questionsMap.set(q.questionId, q.question);
    });
    
    return `
      <div class="table-container" style="page-break-inside: avoid; break-inside: avoid;">
        <table class="career-table data-table" style="page-break-inside: avoid; break-inside: avoid;">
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
              
              // Vérifier si la réponse est importante (contient des mots-clés)
              const importantKeywords = ['promotion', 'évolution', 'management', 'expertise', 'spécialisation'];
              const isImportant = importantKeywords.some(keyword => 
                response.toLowerCase().includes(keyword.toLowerCase())
              );
              const rowClass = isImportant ? 'important-row' : '';
              
              return `
                <tr class="${rowClass}" style="page-break-inside: avoid; break-inside: avoid;">
                  <td style="font-weight: 500; padding: 8px 6px; vertical-align: top; page-break-inside: avoid; break-inside: avoid;">${question}</td>
                  <td class="response-col" style="padding: 8px 6px; vertical-align: top; color: #39B54A; page-break-inside: avoid; break-inside: avoid;">${response}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  /**
   * Valide que la gÃ©nÃ©ration PDF s'est bien dÃ©roulÃ©e
   */
  private validatePdfGeneration(pdf: jsPDF, templateName: string): boolean {
    try {
      // Vérifier que le PDF a du contenu
      const pageCount = pdf.getNumberOfPages();
      if (pageCount === 0) {
        console.error(`Template ${templateName}: PDF généré sans pages`);
        return false;
      }
      
      // VÃ©rifier que le PDF n'est pas vide
      const pdfString = pdf.output('datauristring');
      if (!pdfString || pdfString.length < 1000) { // Taille minimale pour un PDF valide
        console.error(`Template ${templateName}: PDF gÃ©nÃ©rÃ© trop petit (${pdfString?.length || 0} caractÃ¨res)`);
        return false;
      }
      
      console.log(`Template ${templateName}: PDF validÃ© avec succÃ¨s (${pageCount} pages)`);
      return true;
    } catch (error) {
      console.error(`Erreur lors de la validation du PDF pour ${templateName}:`, error);
      return false;
    }
  }

  /**
   * GÃ©nÃ¨re un rapport dÃ©taillÃ© des erreurs de gÃ©nÃ©ration
   */
  private generateErrorReport(templateErrors: Array<{name: string, error: any}>): string {
    let report = 'Rapport d\'erreurs de gÃ©nÃ©ration PDF:\n\n';
    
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

  /**
   * MÃ©thode de fallback en dernier recours utilisant html2canvas
   */
  private async generateFallbackPdfWithHtml2Canvas(html: string, evaluation: any, agentInfo?: any): Promise<void> {
    console.log('GÃ©nÃ©ration du PDF de fallback avec html2canvas...');
    
    // CrÃ©er le conteneur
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
    
    try {
      // Forcer padding: 0 pendant la capture pour éviter la réduction de largeur
      const root = container.querySelector('.document-container') || container;
      const prevPadding = (root as HTMLElement).style.padding;
      const prevMargin = (root as HTMLElement).style.margin;
      (root as HTMLElement).style.padding = '0';
      (root as HTMLElement).style.margin = '0';

      // GÃ©nÃ©rer le PDF avec html2canvas
      const canvas = await html2canvas(container, { 
        scale: 2,
        width: 794,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff'
      });

      // Restaurer les styles originaux
      (root as HTMLElement).style.padding = prevPadding;
      (root as HTMLElement).style.margin = prevMargin;
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      // Dessiner bord à bord pour maximiser l'espace (padding déjà supprimé pendant la capture)
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      
      // Nom du fichier
      const nom = evaluation.agent?.lastName || evaluation.agent?.last_name || agentInfo?.lastName || '';
      const matricule = evaluation.agent?.employeeId || evaluation.agent?.matricule || agentInfo?.matricule || '';
      const date = new Date().toLocaleDateString('fr-FR').replace(/\//g, '-');
      const fileName = `EIA_Fallback_Html2Canvas_${nom}_${matricule}_${date}.pdf`;
      
      pdf.save(fileName);
      console.log('PDF de fallback html2canvas gÃ©nÃ©rÃ©:', fileName);
      
    } catch (error) {
      console.error('Erreur lors de la gÃ©nÃ©ration du PDF de fallback avec html2canvas:', error);
      throw new Error('Impossible de gÃ©nÃ©rer le PDF de fallback');
    } finally {
      // Nettoyer le DOM
      if (document.body.contains(container)) {
        document.body.removeChild(container);
      }
    }
  }


} 