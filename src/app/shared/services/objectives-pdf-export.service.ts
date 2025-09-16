import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import autoTable, { RowInput } from 'jspdf-autotable';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ObjectivesPdfExportService {
  private templateUrl = 'assets/pdf-templates/fiche-objectives-template.html';

  constructor(private http: HttpClient) {}

  /**
   * Adapte les données de la nouvelle structure d'API vers la structure attendue par le PDF
   */
  private adaptApiDataToPdfStructure(apiData: any): any {
    console.log('🔍 Adapting API data to PDF structure:', apiData);
    console.log('🔍 API data keys:', Object.keys(apiData || {}));
    const adaptedData = { ...apiData };

    // 1) Réponse paginée standard: { data: { data: [...] } }
    if (apiData?.data?.data && Array.isArray(apiData.data.data)) {
      console.log('🔄 Converting paginated API response');
      adaptedData.objectives = this.mapApiObjectivesToPdfFormat(apiData.data.data);
      adaptedData.pagination = {
        total: apiData.data.total,
        count: apiData.data.count,
        perPage: apiData.data.perPage,
        currentPage: apiData.data.currentPage,
        lastPage: apiData.data.lastPage
      };
      console.log('✅ Adapted from paginated API response');
      return adaptedData;
    }

    // 2) On nous a déjà donné le tableau
    if (Array.isArray(apiData?.objectives)) {
      console.log('🔄 Converting direct objectives array');
      adaptedData.objectives = this.mapApiObjectivesToPdfFormat(apiData.objectives);
      console.log('✅ Adapted from direct objectives array');
      return adaptedData;
    }

    // 3) On nous a donné directement data: [...]
    if (Array.isArray(apiData?.data)) {
      console.log('🔄 Converting data array');
      adaptedData.objectives = this.mapApiObjectivesToPdfFormat(apiData.data);
      console.log('✅ Adapted from data array');
      return adaptedData;
    }

    // 4) Objects groupés par axe { objectivesByAxis: { COMMERCIAL:[...], FINANCE:[...] } }
    if (apiData?.objectivesByAxis && typeof apiData.objectivesByAxis === 'object') {
      console.log('🔄 Converting objectivesByAxis structure');
      const flat: any[] = [];
      Object.entries(apiData.objectivesByAxis).forEach(([key, arr]) => {
        if (Array.isArray(arr)) {
          arr.forEach(o => flat.push({ ...o, _axisKey: key }));
        }
      });
      
      // Si objectivesByAxis est vide mais qu'on a des objectives, utiliser objectives
      if (flat.length === 0 && Array.isArray(apiData?.objectives) && apiData.objectives.length > 0) {
        console.log('🔄 objectivesByAxis is empty, falling back to objectives array');
        adaptedData.objectives = this.mapApiObjectivesToPdfFormat(apiData.objectives);
        console.log('✅ Adapted from objectives array (fallback)');
        return adaptedData;
      }
      
      adaptedData.objectives = this.mapApiObjectivesToPdfFormat(flat).map(o => ({
        ...o,
        axisName: o.axisName || String((o as any)._axisKey || '').toUpperCase()
      }));
      console.log('✅ Adapted from objectivesByAxis structure');
      return adaptedData;
    }

    console.warn('❌ No objectives found in input. Keys =', Object.keys(apiData || {}));
    adaptedData.objectives = [];
    return adaptedData;
  }

  /**
   * Mappe les objectifs de la nouvelle structure API vers le format PDF
   */
  private mapApiObjectivesToPdfFormat(apiObjectives: any[]): any[] {
    if (!Array.isArray(apiObjectives)) return [];
    
    console.log('🔍 Mapping API objectives:', apiObjectives);
    console.log('🔍 API objectives count:', apiObjectives.length);
    
    return apiObjectives.map((obj) => {
      const ref = obj.objectiveCode || obj.code || '';
      const axisCode = (ref.split('-')[0] || '').toUpperCase();  // "COM"
      const axisName = ({ COM:'COMMERCIAL', FIN:'FINANCE', RH:'RESSOURCES HUMAINES',
                          TECH:'TECHNIQUE', SIR:'SIR', STRUCT:'STRUCTURE' } as any)[axisCode] || 'AUTRES';
      
      return {
        code: ref || 'N/A',
        description: obj.description || 'N/A',
        cible: obj.target || obj.cible || 'N/A',
        indicateur: obj.indicator || obj.indicateur || 'N/A',
        echeance: obj.deadline || obj.echeance || obj.date || 'N/A',
        statut: obj.status || obj.statut || 'N/A',
        isSimulated: obj.isSimulated || null,
        updatedAt: obj.updatedAt || null,
        
        // Conserver les champs originaux pour référence
        objectiveCode: obj.objectiveCode,
        target: obj.target,
        indicator: obj.indicator,
        deadline: obj.deadline,
        status: obj.status,
        
        // ✅ IDs/codes/labels cohérents
        axisId: obj.axisId || obj.axis_id || obj.strategic_axis_id || null,
        axisCode,
        axisName
      };
    });
  }

  /**
   * Extrait le code d'axe à partir du code objectif
   */
  private extractAxisCode(ref?: string): string {
    // "COM-DIR-2025-023" -> "COM"
    return (ref || '').split('-')[0] || '';
  }

  /**
   * Convertit un code d'axe en nom d'axe
   */
  private axisNameFromCode(code: string): string {
    const axisMapping: { [key: string]: string } = {
      'COM': 'COMMERCIAL',
      'FIN': 'FINANCE', 
      'RH': 'RESSOURCES HUMAINES',
      'TECH': 'TECHNIQUE',
      'STRUCT': 'STRUCTURE',
      'ENTITE': 'ENTITE',
      'SIR': 'SIR'
    };
    return axisMapping[code] || 'AUTRES';
  }

  /**
   * Extrait le code d'axe à partir d'une clé
   */
  private extractAxisCodeFromKey(k: string): string {
    return this.extractAxisCode(k.toUpperCase());
  }

  /**
   * Convertit une clé en nom d'axe
   */
  private axisNameFromKey(k: string): string {
    return this.axisNameFromCode(this.extractAxisCode(k.toUpperCase()));
  }

  /**
   * Extrait l'axe stratégique à partir du code objectif (ancienne méthode, conservée pour compatibilité)
   */
  private extractAxisFromObjectiveCode(objectiveCode: string): string {
    return this.axisNameFromCode(this.extractAxisCode(objectiveCode));
  }

  /**
   * Fonction de matching flexible pour comparer objectif et axe
   */
  private matchObjectiveToAxis(objective: any, axis: any): boolean {
    return (
      (objective.axisId && axis.id && String(objective.axisId) === String(axis.id)) ||
      (objective.axisCode && axis.code && String(objective.axisCode).toUpperCase() === String(axis.code).toUpperCase()) ||
      (objective.axisName && axis.name && String(objective.axisName).toUpperCase() === String(axis.name).toUpperCase())
    );
  }

  /**
   * Groupe les objectifs par axe stratégique basé sur les codes d'objectifs
   */
  private groupObjectivesByAxisFromCodes(objectives: any[]): { [key: string]: any[] } {
    const grouped: { [key: string]: any[] } = {};
    
    objectives.forEach(objective => {
      // Utiliser axisName si disponible, sinon extraire du code
      const axisName = objective.axisName || this.extractAxisFromObjectiveCode(objective.objectiveCode || objective.code);
      
      if (!grouped[axisName]) {
        grouped[axisName] = [];
      }
      
      grouped[axisName].push(objective);
    });
    
    return grouped;
  }

  /**
   * Groupe les objectifs par axe avec matching flexible
   */
  private groupObjectivesByAxisWithFlexibleMatching(objectives: any[], axes: any[]): { [key: string]: any[] } {
    const grouped: { [key: string]: any[] } = {};
    
    // Initialiser les groupes avec les axes fournis
    axes.forEach(axis => {
      grouped[axis.name || axis.id] = [];
    });
    
    // Grouper les objectifs avec matching flexible
    objectives.forEach(objective => {
      let matched = false;
      
      for (const axis of axes) {
        if (this.matchObjectiveToAxis(objective, axis)) {
          const axisKey = axis.name || axis.id;
          if (!grouped[axisKey]) {
            grouped[axisKey] = [];
          }
          grouped[axisKey].push(objective);
          matched = true;
          break;
        }
      }
      
      // Si aucun axe ne correspond, grouper par nom d'axe extrait du code
      if (!matched) {
        const axisName = objective.axisName || this.extractAxisFromObjectiveCode(objective.objectiveCode || objective.code);
        if (!grouped[axisName]) {
          grouped[axisName] = [];
        }
        grouped[axisName].push(objective);
      }
    });
    
    return grouped;
  }

  async generateObjectivesPdf(pdfData: any): Promise<void> {
    try {
      console.log('🚀 Starting PDF generation with data:', pdfData);
      console.log('🚀 Data type:', typeof pdfData);
      console.log('🚀 Data keys:', Object.keys(pdfData || {}));
      
      // Débogage approfondi de la structure des données
      this.debugDataStructure(pdfData);
      
      // Adapter les données de la nouvelle structure d'API
      const adaptedPdfData = this.adaptApiDataToPdfStructure(pdfData);
      
      console.log('🚀 After adaptation - objectives count:', adaptedPdfData.objectives?.length || 0);
      console.log('🚀 After adaptation - objectives:', adaptedPdfData.objectives);
      
      // Utiliser la nouvelle méthode avec jspdf-autotable pour une meilleure gestion des sauts de page
      await this.generatePdfWithAutoTable(adaptedPdfData);
    } catch (error) {
      console.error('Erreur lors de la génération du PDF:', error);
      throw error;
    }
  }

  /**
   * Ancienne méthode avec html2canvas (conservée pour référence)
   */
  async generateObjectivesPdfOld(pdfData: any): Promise<void> {
    try {
      // 1. Charger le template HTML
      const templateHtml = await this.loadTemplate();
      
      // 2. Injecter les données dans le template
      const populatedHtml = this.populateTemplate(templateHtml, pdfData);
      
      // 3. Créer un élément temporaire pour le rendu
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = populatedHtml;
      tempDiv.style.position = 'absolute';
      tempDiv.style.left = '-9999px';
      tempDiv.style.top = '0';
      tempDiv.style.width = '794px';
      tempDiv.style.backgroundColor = 'white';
      tempDiv.style.fontFamily = 'Arial, sans-serif';
      tempDiv.style.fontSize = '10pt';
      tempDiv.style.lineHeight = '1.3';
      tempDiv.style.color = '#333';
      tempDiv.style.margin = '0';
      tempDiv.style.padding = '0';
      tempDiv.style.overflow = 'visible';
      tempDiv.style.height = 'auto';
      tempDiv.style.minHeight = 'auto';
      tempDiv.style.boxSizing = 'border-box';
      document.body.appendChild(tempDiv);
      
      // 4. Générer le PDF avec html2canvas (retour à l'ancien design)
      const { default: html2canvas } = await import('html2canvas');
      
      // Attendre que le contenu soit complètement rendu
      await new Promise(resolve => setTimeout(resolve, 200));
      
      const canvas = await html2canvas(tempDiv, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        width: 794,
        height: tempDiv.scrollHeight,
        scrollX: 0,
        scrollY: 0,
        windowWidth: 794,
        windowHeight: tempDiv.scrollHeight
      });
      
      // 5. Nettoyer l'élément temporaire
      document.body.removeChild(tempDiv);
      
      // 6. Créer le PDF avec une meilleure gestion des sauts de page
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgData = canvas.toDataURL('image/png', 1.0);
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm (corrigé)
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      console.log(`🔍 Canvas dimensions: ${canvas.width}x${canvas.height}`);
      console.log(`🔍 Image dimensions: ${imgWidth}mm x ${imgHeight}mm`);
      console.log(`🔍 Page height: ${pageHeight}mm`);
      console.log(`🔍 Total pages needed: ${Math.ceil(imgHeight / pageHeight)}`);
      
      // Approche simplifiée : pagination fixe sans chevauchement
      const totalPages = Math.ceil(imgHeight / pageHeight);
      const margin = 10; // Marge simple
      
      console.log(`🔍 Total pages needed: ${totalPages}`);
      
      for (let page = 0; page < totalPages; page++) {
        if (page > 0) {
          pdf.addPage();
        }
        
        // Calculer les dimensions de la section à afficher
        const sourceY = page * pageHeight;
        const sourceHeight = Math.min(pageHeight, imgHeight - sourceY);
        
        // Créer un canvas temporaire pour cette section
        const sectionCanvas = document.createElement('canvas');
        const sectionCtx = sectionCanvas.getContext('2d');
        sectionCanvas.width = canvas.width;
        sectionCanvas.height = (sourceHeight * canvas.width) / imgWidth;
        
        // Dessiner la section sur le canvas temporaire
        sectionCtx?.drawImage(
          canvas,
          0, sourceY * (canvas.height / imgHeight), // sourceX, sourceY
          canvas.width, sourceHeight * (canvas.height / imgHeight), // sourceWidth, sourceHeight
          0, 0, // destX, destY
          canvas.width, sectionCanvas.height // destWidth, destHeight
        );
        
        // Convertir en image et ajouter au PDF
        const sectionImgData = sectionCanvas.toDataURL('image/png', 1.0);
        pdf.addImage(sectionImgData, 'PNG', 0, 0, imgWidth, sourceHeight);
        
        console.log(`🔍 Added page ${page + 1}/${totalPages}, sourceY: ${sourceY}mm, height: ${sourceHeight}mm`);
      }
      
      // 7. Télécharger le fichier
      const fileName = `Fiche_Objectifs_${pdfData.nom}_${pdfData.year}.pdf`;
      pdf.save(fileName);

    } catch (error) {
      console.error('Erreur lors de la génération du PDF:', error);
      throw error;
    }
  }

  private async loadTemplate(): Promise<string> {
    try {
      const response = await this.http.get(this.templateUrl, { responseType: 'text' }).toPromise();
      return response || '';
    } catch (error) {
      console.error('Erreur lors du chargement du template:', error);
      throw new Error('Impossible de charger le template PDF');
    }
  }


  private populateTemplate(template: string, data: any): string {
    let populatedTemplate = template;

    // Remplacer les variables du template
    const replacements = {
      '{{year}}': data.year || new Date().getFullYear(),
      '{{document-date}}': data['document-date'] || new Date().toLocaleDateString('fr-FR'),
      '{{nom}}': data.nom || 'N/A',
      '{{prenoms}}': data.prenoms || 'N/A',
      '{{matricule}}': data.matricule || 'N/A',
      '{{structure}}': data.structure || 'N/A',
      '{{poste}}': data.poste || 'N/A',
      '{{categorie}}': data.categorie || 'N/A',
      '{{strategic-axis-name}}': data['strategic-axis-name'] || 'Tous les axes',
      '{{responsable-nom}}': data['responsable-nom'] || 'N/A',
      '{{responsable-matricule}}': data['responsable-matricule'] || 'N/A',
      '{{agent-date}}': data['agent-date'] || new Date().toLocaleDateString('fr-FR')
    };

    // Appliquer les remplacements
    Object.entries(replacements).forEach(([placeholder, value]) => {
      populatedTemplate = populatedTemplate.replace(new RegExp(placeholder, 'g'), value);
    });

    // Générer le tableau des objectifs par axes
    const objectivesByAxes = this.generateObjectivesByAxes(data.objectives || [], data.axes || []);
    
    // Remplacer la section objectifs complète
    const objectivesSectionRegex = /<!-- Section objectifs -->[\s\S]*?<!-- Fin Section objectifs -->/;
    const objectivesSection = `
      <!-- Section objectifs -->
      <div class="objectives-section">
        ${objectivesByAxes}
      </div>
      <!-- Fin Section objectifs -->
    `;
    
    populatedTemplate = populatedTemplate.replace(objectivesSectionRegex, objectivesSection);

    return populatedTemplate;
  }

  private generateObjectivesTable(objectives: any[]): string {
    if (!objectives || objectives.length === 0) {
      return `
        <tr>
          <td colspan="4" style="text-align: center; padding: 20px; color: #6b7280;">
            Aucun objectif trouvé
          </td>
        </tr>
      `;
    }

    return objectives.map(objective => `
      <tr>
        <td class="code-column">${objective.code || 'N/A'}</td>
        <td class="description-column">${objective.description || 'N/A'}</td>
        <td class="target-column">${objective.cible || 'N/A'}</td>
        <td class="deadline-column">${objective.echeance || 'N/A'}</td>
      </tr>
    `).join('');
  }

  private generateObjectivesByAxes(objectives: any[], axes: any[]): string {
    console.log('🔍 generateObjectivesByAxes - objectives:', objectives);
    console.log('🔍 generateObjectivesByAxes - axes:', axes);
    
    if (!axes || axes.length === 0) {
      return this.generateObjectivesTable(objectives);
    }

    let html = '';
    let totalMappedObjectives = 0;
    
    axes.forEach((axis, index) => {
      // Filtrer les objectifs pour cet axe
      const axisObjectives = objectives.filter(obj => obj.axisId === axis.id);
      totalMappedObjectives += axisObjectives.length;
      
      console.log(`🔍 Axis ${axis.name} (${axis.id}) - Found ${axisObjectives.length} objectives`);
      
      html += `
        <div class="axis-section" style="margin-bottom: 30px; page-break-inside: avoid; break-inside: avoid;">
          <div class="objectives-container">
            <div class="objectives-header">
              Objectifs Individuels de Performance - ${axis.name || 'Axe inconnu'}
            </div>
            <table class="objectives-table">
              <thead class="table-header">
                <tr>
                  <th>Code Objectif</th>
                  <th>Description des Objectifs</th>
                  <th>Cible à Atteindre</th>
                  <th>Échéance</th>
                </tr>
              </thead>
              <tbody>
                ${this.generateObjectivesTable(axisObjectives)}
              </tbody>
            </table>
          </div>
        </div>
      `;
    });

    // Si aucun objectif n'a été mappé, afficher tous les objectifs dans un seul tableau
    if (totalMappedObjectives === 0) {
      console.log('⚠️ No objectives mapped to axes, showing all objectives in single table');
      html = `
        <div class="axis-section" style="margin-bottom: 30px; page-break-inside: avoid; break-inside: avoid;">
          <div class="objectives-container">
            <div class="objectives-header">
              Objectifs Individuels de Performance - Tous les axes
            </div>
            <table class="objectives-table">
              <thead class="table-header">
                <tr>
                  <th>Code Objectif</th>
                  <th>Description des Objectifs</th>
                  <th>Cible à Atteindre</th>
                  <th>Échéance</th>
                </tr>
              </thead>
              <tbody>
                ${this.generateObjectivesTable(objectives)}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    return html;
  }

  // Méthode pour générer un PDF avec plusieurs axes stratégiques
  async generateMultiAxisPdf(pdfData: any): Promise<void> {
    try {
      // Adapter les données de la nouvelle structure d'API
      const adaptedPdfData = this.adaptApiDataToPdfStructure(pdfData);
      
      // Utiliser la même approche que generateObjectivesPdf
      await this.generateObjectivesPdf(adaptedPdfData);

    } catch (error) {
      console.error('Erreur lors de la génération du PDF multi-axes:', error);
      throw error;
    }
  }

  private adaptTemplateForMultiAxis(template: string, data: any): string {
    // Si un seul axe, utiliser le template standard
    if (!data.axes || data.axes.length <= 1) {
      return template;
    }

    // Pour plusieurs axes, créer une section par axe
    let adaptedTemplate = template;
    
    // Remplacer la section objectifs par une version multi-axes
    const multiAxisSection = this.generateMultiAxisSection(data.axes, data.objectives);
    
    adaptedTemplate = adaptedTemplate.replace(
      /<!-- Section objectifs -->[\s\S]*?<!-- Fin Section objectifs -->/,
      multiAxisSection
    );

    return adaptedTemplate;
  }

  private generateMultiAxisSection(axes: any[], objectives: any[]): string {
    return `
      <!-- Section objectifs multi-axes -->
      <div class="objectives-section">
        ${axes.map(axis => `
          <div class="axis-section" style="margin-bottom: 30px;">
            <div class="objectives-container">
              <div class="objectives-header">
                Objectifs Individuels de Performance - ${axis.name || 'Axe'}
              </div>
              <table class="objectives-table">
                <thead class="table-header">
                  <tr>
                    <th>Code Objectif</th>
                    <th>Description des Objectifs</th>
                    <th>Cible à Atteindre</th>
                    <th>Échéance</th>
                  </tr>
                </thead>
                <tbody>
                  ${this.generateObjectivesTableForAxis(objectives, axis.id)}
                </tbody>
              </table>
            </div>
          </div>
        `).join('')}
      </div>
      <!-- Fin Section objectifs multi-axes -->
    `;
  }

  private generateObjectivesTableForAxis(objectives: any[], axisId: string): string {
    // Filtrer les objectifs par axe stratégique
    const filteredObjectives = objectives.filter(obj => obj.axisId === axisId);
    
    if (filteredObjectives.length === 0) {
      return `
        <tr>
          <td colspan="4" style="text-align: center; padding: 20px; color: #6b7280;">
            Aucun objectif pour cet axe
          </td>
        </tr>
      `;
    }

    return filteredObjectives.map(objective => `
      <tr>
        <td class="code-column">${objective.code || 'N/A'}</td>
        <td class="description-column">${objective.description || 'N/A'}</td>
        <td class="target-column">${objective.cible || 'N/A'}</td>
        <td class="deadline-column">${objective.echeance || 'N/A'}</td>
      </tr>
    `).join('');
  }

  /**
   * Génère un PDF avec jsPDF natif (même design que le template HTML)
   */
  async generatePdfWithJsPDFNative(pdfData: any): Promise<void> {
    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const margin = 10;
      const contentWidth = pageWidth - (2 * margin);
      
      let currentY = margin;
      
      // 1. En-tête avec logo et titre
      currentY = this.drawHeader(pdf, pdfData, currentY, contentWidth, pageWidth);
      
      // 2. Informations de l'agent
      currentY = this.drawAgentInfo(pdf, pdfData, currentY, contentWidth, pageHeight);
      
      // 3. Section objectifs par axes
      currentY = this.drawObjectivesSection(pdf, pdfData, currentY, contentWidth, pageHeight);
      
      // 4. Section signatures
      this.drawSignaturesSection(pdf, pdfData, currentY, contentWidth, pageHeight);
      
      // 5. Télécharger le fichier
      const fileName = `Fiche_Objectifs_${pdfData.nom}_${pdfData.year}.pdf`;
      pdf.save(fileName);

    } catch (error) {
      console.error('Erreur lors de la génération du PDF avec jsPDF natif:', error);
      throw error;
    }
  }

  /**
   * Dessine l'en-tête du document
   */
  private drawHeader(pdf: jsPDF, data: any, startY: number, contentWidth: number, pageWidth: number): number {
    let currentY = startY;
    
    // Titre principal
    pdf.setFontSize(18);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(0, 0, 0);
    pdf.text('ACCORD DE PERFORMANCE INDIVIDUELLE ANNEE ' + data.year, pageWidth / 2, currentY, { align: 'center' });
    currentY += 15;
    
    // Date de génération
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(100, 100, 100);
    pdf.text('Date de génération : ' + data['document-date'], pageWidth / 2, currentY, { align: 'center' });
    currentY += 20;
    
    return currentY;
  }

  /**
   * Dessine les informations de l'agent
   */
  private drawAgentInfo(pdf: jsPDF, data: any, startY: number, contentWidth: number, pageHeight: number): number {
    let currentY = startY;
    
    // Titre de section
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(0, 0, 0);
    pdf.text('INFORMATIONS DE L\'AGENT', 10, currentY);
    currentY += 10;
    
    // Ligne de séparation
    pdf.setDrawColor(0, 166, 81);
    pdf.setLineWidth(0.5);
    pdf.line(10, currentY, 200, currentY);
    currentY += 8;
    
    // Grille d'informations
    const infoData = [
      { label: 'Nom :', value: data.nom },
      { label: 'Prénoms :', value: data.prenoms },
      { label: 'Matricule :', value: data.matricule },
      { label: 'Structure :', value: data.structure },
      { label: 'Poste :', value: data.poste },
      { label: 'Catégorie :', value: data.categorie }
    ];
    
    // Dessiner la grille
    const cellHeight = 8;
    const cellWidth = contentWidth / 3;
    
    for (let i = 0; i < infoData.length; i += 3) {
      for (let j = 0; j < 3 && (i + j) < infoData.length; j++) {
        const x = 10 + (j * cellWidth);
        const y = currentY;
        
        // Fond de la cellule
        pdf.setFillColor(248, 249, 250);
        pdf.rect(x, y - cellHeight, cellWidth, cellHeight, 'F');
        
        // Bordure
        pdf.setDrawColor(221, 221, 221);
        pdf.setLineWidth(0.1);
        pdf.rect(x, y - cellHeight, cellWidth, cellHeight);
        
        // Texte
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(0, 0, 0);
        pdf.text(infoData[i + j].label, x + 2, y - 2);
        
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(100, 100, 100);
        pdf.text(infoData[i + j].value, x + 2, y + 3);
      }
      currentY += cellHeight;
    }
    
    currentY += 15;
    return currentY;
  }

  /**
   * Dessine la section des objectifs
   */
  private drawObjectivesSection(pdf: jsPDF, data: any, startY: number, contentWidth: number, pageHeight: number): number {
    let currentY = startY;
    
    // Titre de section
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(0, 0, 0);
    pdf.text('OBJECTIFS INDIVIDUELS DE PERFORMANCE - ' + data['strategic-axis-name'], 10, currentY);
    currentY += 10;
    
    // Ligne de séparation
    pdf.setDrawColor(0, 166, 81);
    pdf.setLineWidth(0.5);
    pdf.line(10, currentY, 200, currentY);
    currentY += 8;
    
    // Grouper les objectifs par axe
    const objectivesByAxis = this.groupObjectivesByAxis(data.objectives, data.axes);
    
    for (const [axisName, objectives] of Object.entries(objectivesByAxis)) {
      if (objectives.length === 0) continue;
      
      // Vérifier si on a besoin d'une nouvelle page
      const estimatedHeight = 20 + (objectives.length * 15) + 20; // Titre + lignes + marge
      if (currentY + estimatedHeight > pageHeight - 50) {
        pdf.addPage();
        currentY = 20;
      }
      
      // Titre de l'axe
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(0, 0, 0);
      pdf.text(axisName, 10, currentY);
      currentY += 8;
      
      // Tableau des objectifs
      currentY = this.drawObjectivesTable(pdf, objectives, currentY, contentWidth, pageHeight);
      
      currentY += 15; // Espace entre les axes
    }
    
    return currentY;
  }

  /**
   * Dessine le tableau des objectifs
   */
  private drawObjectivesTable(pdf: jsPDF, objectives: any[], startY: number, contentWidth: number, pageHeight: number): number {
    let currentY = startY;
    
    // En-tête du tableau
    const headerHeight = 8;
    const rowHeight = 12;
    const colWidths = [25, 80, 25, 25]; // Code, Description, Cible, Échéance
    
    // Vérifier si l'en-tête tient sur la page
    if (currentY + headerHeight > pageHeight - 50) {
      pdf.addPage();
      currentY = 20;
    }
    
    // Fond de l'en-tête
    pdf.setFillColor(0, 166, 81);
    pdf.rect(10, currentY - headerHeight, contentWidth, headerHeight, 'F');
    
    // Bordures de l'en-tête
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.1);
    pdf.rect(10, currentY - headerHeight, contentWidth, headerHeight);
    
    // Texte de l'en-tête
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(255, 255, 255);
    
    let x = 10;
    const headers = ['Code Objectif', 'Description des Objectifs', 'Cible à Atteindre', 'Échéance'];
    
    for (let i = 0; i < headers.length; i++) {
      pdf.text(headers[i], x + 2, currentY - 2);
      x += colWidths[i];
    }
    
    currentY += 2;
    
    // Lignes des objectifs
    for (let i = 0; i < objectives.length; i++) {
      const objective = objectives[i];
      
      // Vérifier si on a besoin d'une nouvelle page
      if (currentY + rowHeight > pageHeight - 50) {
        pdf.addPage();
        currentY = 20;
        
        // Redessiner l'en-tête sur la nouvelle page
        pdf.setFillColor(0, 166, 81);
        pdf.rect(10, currentY - headerHeight, contentWidth, headerHeight, 'F');
        pdf.setDrawColor(0, 0, 0);
        pdf.setLineWidth(0.1);
        pdf.rect(10, currentY - headerHeight, contentWidth, headerHeight);
        
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(255, 255, 255);
        
        x = 10;
        for (let j = 0; j < headers.length; j++) {
          pdf.text(headers[j], x + 2, currentY - 2);
          x += colWidths[j];
        }
        currentY += 2;
      }
      
      // Fond de la ligne
      pdf.setFillColor(255, 255, 255);
      pdf.rect(10, currentY - rowHeight, contentWidth, rowHeight, 'F');
      
      // Bordures de la ligne
      pdf.setDrawColor(232, 242, 248);
      pdf.setLineWidth(0.1);
      pdf.rect(10, currentY - rowHeight, contentWidth, rowHeight);
      
      // Texte de la ligne
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(0, 0, 0);
      
      x = 10;
      const values = [
        objective.code || 'N/A',
        objective.description || 'N/A',
        objective.cible || 'N/A',
        objective.echeance || 'N/A'
      ];
      
      for (let j = 0; j < values.length; j++) {
        // Tronquer le texte si nécessaire
        let text = values[j];
        if (j === 1 && text.length > 50) { // Description
          text = text.substring(0, 47) + '...';
        }
        
        pdf.text(text, x + 2, currentY - 2);
        x += colWidths[j];
      }
      
      currentY += rowHeight;
    }
    
    return currentY;
  }

  /**
   * Dessine la section des signatures
   */
  private drawSignaturesSection(pdf: jsPDF, data: any, startY: number, contentWidth: number, pageHeight: number): void {
    const signatureY = pageHeight - 80;
    
    // Titre de section
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(0, 0, 0);
    pdf.text('SIGNATURES', 10, signatureY);
    
    // Ligne de séparation
    pdf.setDrawColor(0, 166, 81);
    pdf.setLineWidth(0.5);
    pdf.line(10, signatureY + 5, 200, signatureY + 5);
    
    const signatureStartY = signatureY + 15;
    
    // Signature Agent
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(0, 0, 0);
    pdf.text('AGENT', 10, signatureStartY);
    
    pdf.setFont('helvetica', 'normal');
    pdf.text('Date :', 10, signatureStartY + 10);
    pdf.text('Signature :', 10, signatureStartY + 20);
    
    // Lignes de signature
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.1);
    pdf.line(30, signatureStartY + 8, 80, signatureStartY + 8);
    pdf.line(30, signatureStartY + 18, 80, signatureStartY + 18);
    
    // Signature Responsable
    pdf.setFont('helvetica', 'bold');
    pdf.text('RESPONSABLE HIERARCHIQUE', 110, signatureStartY);
    
    pdf.setFont('helvetica', 'normal');
    pdf.text('Nom & Prénoms :', 110, signatureStartY + 10);
    pdf.text('Matricule :', 110, signatureStartY + 20);
    pdf.text('Date :', 110, signatureStartY + 30);
    pdf.text('Signature :', 110, signatureStartY + 40);
    
    // Lignes de signature
    pdf.line(130, signatureStartY + 8, 180, signatureStartY + 8);
    pdf.line(130, signatureStartY + 18, 180, signatureStartY + 18);
    pdf.line(130, signatureStartY + 28, 180, signatureStartY + 28);
    pdf.line(130, signatureStartY + 38, 180, signatureStartY + 38);
  }

  /**
   * Groupe les objectifs par axe stratégique
   */
  private groupObjectivesByAxis(objectives: any[], axes: any[]): { [key: string]: any[] } {
    const grouped: { [key: string]: any[] } = {};
    
    // Initialiser les groupes
    for (const axis of axes) {
      grouped[axis.name] = [];
    }
    
    // Grouper les objectifs
    for (const objective of objectives) {
      const axisName = this.getAxisNameForObjective(objective, axes);
      if (grouped[axisName]) {
        grouped[axisName].push(objective);
      }
    }
    
    return grouped;
  }

  /**
   * Détermine le nom de l'axe pour un objectif
   */
  private getAxisNameForObjective(objective: any, axes: any[]): string {
    const objectiveCode = objective.code || objective.reference || objective.objectiveCode;
    
    if (objectiveCode) {
      const codePrefix = objectiveCode.split('-')[0];
      
      for (const axis of axes) {
        const axisName = axis.name?.toUpperCase();
        if ((codePrefix === 'COM' && axisName === 'COMMERCIAL') ||
            (codePrefix === 'FIN' && axisName === 'FINANCE') ||
            (codePrefix === 'RH' && axisName === 'RESSOURCES HUMAINES') ||
            (codePrefix === 'TECH' && axisName === 'TECHNIQUE')) {
          return axis.name;
        }
      }
    }
    
    return 'AUTRES';
  }

  /**
   * Génère un PDF avec jspdf-autotable pour une meilleure gestion des sauts de page
   */
  async generatePdfWithAutoTable(pdfData: any): Promise<void> {
    try {
      const doc = new jsPDF({ unit: 'mm', format: 'a4' });
      const pageW = 210; // A4 width in mm
      const pageH = 297; // A4 height in mm
      const margin = 12;

      const colors = {
        green: '#0FA04F',
        dark: '#1D1D1D',
        grayText: '#4A4A4A',
        border: '#E6E6E6',
        band: '#F7F9FA',
        linkBlue: '#2D6CDF'
      };

      // Configuration de la police par défaut avec support UTF-8 amélioré
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);

      // ====== Header band ======
      const bandH = 22;
      doc.setFillColor(255, 255, 255);
      doc.rect(0, 0, pageW, bandH, 'F');

      // Logo (top-left) - Utilisation du logo SIR
      try {
        const logoUrl = 'assets/images/logo/logo.png';
        const logoResponse = await fetch(logoUrl);
        if (logoResponse.ok) {
          const logoBlob = await logoResponse.blob();
          const logoArrayBuffer = await logoBlob.arrayBuffer();
          const logoBase64 = btoa(String.fromCharCode(...new Uint8Array(logoArrayBuffer)));
          const logoDataUrl = `data:image/png;base64,${logoBase64}`;
          
          // Ajouter le logo avec une taille plus grande
          // Dimensions augmentées pour une meilleure visibilité
          const logoWidth = 28;  // Largeur augmentée pour plus de présence
          const logoHeight = 20; // Hauteur proportionnelle
          doc.addImage(logoDataUrl, 'PNG', margin, 1, logoWidth, logoHeight, undefined, 'FAST');
          
          // Ajouter le texte DRHA/PVCH sous le logo
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8);
          doc.setTextColor(colors.grayText);
          doc.text('DRHA/PVCH', margin + (logoWidth / 2), 23, { align: 'center' });
        }
      } catch (error) {
        console.warn('Impossible de charger le logo SIR:', error);
        // Fallback: afficher juste le texte si le logo ne charge pas
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(colors.green);
        doc.text('SIR', margin, 8);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(colors.grayText);
        doc.text('DRHA/PVCH', margin, 12);
      }

      // Title (centré)
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(colors.dark);
      doc.text('ACCORD DE PERFORMANCE', pageW / 2, 10, { align: 'center' });
      doc.text(`INDIVIDUELLE ANNEE ${pdfData.year || '2025'}`, pageW / 2, 16, { align: 'center' });

      // Date + version (top-right)
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(colors.grayText);
      doc.text('Date :', pageW - margin, 9.6, { align: 'right' });
      doc.setFont('helvetica', 'bold');
      doc.text(pdfData['document-date'], pageW - margin, 13.2, { align: 'right' });
      
      // Version
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(colors.grayText);
      doc.text('Version :', pageW - margin, 16.5, { align: 'right' });
      doc.setFont('helvetica', 'bold');
      doc.text('1.0', pageW - margin, 19.5, { align: 'right' });
      doc.setTextColor(colors.dark);

      // ====== Séparation entre en-tête et informations agent ======
      let cursorY = bandH + 6;
      
      // Ligne de séparation
      doc.setDrawColor(colors.border);
      doc.setLineWidth(0.5);
      doc.line(margin, cursorY, pageW - margin, cursorY);
      cursorY += 8; // Espacement après la ligne

      // ====== "Informations de l'agent" ======

      // Section pill
      const pillH = 8;
      const pillW = 80;
      doc.setFillColor(colors.green);
      doc.roundedRect(margin, cursorY, pillW, pillH, 2, 2, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor('#fff');
      doc.text('Informations de l\'agent', margin + 3, cursorY + 5.4);

      // Card box
      const cardY = cursorY + pillH + 3;
      const cardH = 32;
      doc.setDrawColor(colors.border);
      doc.setFillColor('#FFFFFF');
      doc.roundedRect(margin, cardY, pageW - margin * 2, cardH, 2, 2, 'S');

      // Agent grid (2 columns x 3 rows)
      const colW = (pageW - margin * 2) / 2;
      const leftX = margin + 4;
      const rightX = margin + colW + 4;
      
             const line = (label: string, value: string, x: number, y: number) => {
               doc.setFontSize(9);
               doc.setTextColor(colors.grayText);
               doc.setFont('helvetica', 'bold');
               doc.text(`${label} :`, x, y);
               doc.setTextColor(colors.dark);
               doc.setFont('helvetica', 'normal');
               // Nettoyer le texte avant affichage
               const cleanValue = (value || 'N/A').toString()
                 .replaceAll('&amp;', '&')
                 .replaceAll('&lt;', '<')
                 .replaceAll('&gt;', '>')
                 .replaceAll('&quot;', '"')
                 .replaceAll('&#39;', "'");
               doc.text(cleanValue, x + 25, y);
             };

      let y = cardY + 8;
      const step = 7;

      // Left column
      line('Nom', pdfData.nom, leftX, y);
      y += step;
      line('Prénoms', pdfData.prenoms, leftX, y);
      y += step;
      line('Matricule', pdfData.matricule, leftX, y);

      // Right column
      y = cardY + 8;
      line('Structure', pdfData.structure, rightX, y);
      y += step;
      line('Poste', pdfData.poste, rightX, y);
      y += step;
      line('Catégorie', pdfData.categorie, rightX, y);

      // ====== Tables par axe stratégique ======
      const objectives = pdfData.objectives || [];
      const axes = pdfData.axes || [];
      console.log('🔍 PDF Generation - Objectives data:', objectives);
      console.log('🔍 PDF Generation - Objectives count:', objectives.length);
      console.log('🔍 PDF Generation - Axes data:', axes);
      
      // Grouper les objectifs par axe avec matching flexible si des axes sont fournis
      let objectivesByAxis: { [key: string]: any[] };
      if (axes && axes.length > 0) {
        console.log('🔄 Using flexible matching with provided axes');
        objectivesByAxis = this.groupObjectivesByAxisWithFlexibleMatching(objectives, axes);
      } else {
        console.log('🔄 Using code-based grouping');
        objectivesByAxis = this.groupObjectivesByAxisFromCodes(objectives);
      }
      
      console.log('🔍 PDF Generation - Grouped objectives:', objectivesByAxis);
      const axisKeys = Object.keys(objectivesByAxis).map(axisName => ({ name: axisName, uniqId: axisName }));
      console.log('🔍 PDF Generation - Axis keys:', axisKeys);
      
      // Si aucun axe n'est trouvé, afficher tous les objectifs dans une section "Tous les objectifs"
      if (axisKeys.length === 0) {
        console.log('⚠️ No axes found, displaying all objectives in single section');
        objectivesByAxis['Tous les objectifs'] = objectives;
        axisKeys.push({ name: 'Tous les objectifs', uniqId: 'all' });
      }

      for (let i = 0; i < axisKeys.length; i++) {
        const axis = axisKeys[i];
        const axisObjectives = objectivesByAxis[axis.name] || [];
        console.log(`🔍 Processing axis: ${axis.name} with ${axisObjectives.length} objectives`);
        
        // Vérifier si on a besoin d'une nouvelle page
        if (i > 0) {
          doc.addPage();
          cursorY = 24; // Reset position for new page
        }
        
        // ====== Table section title ======
        cursorY = i === 0 ? cardY + cardH + 8 : 24;
        doc.setFillColor(colors.green);
        doc.roundedRect(margin, cursorY, pageW - margin * 2, 8, 2, 2, 'F');
        doc.setTextColor('#fff');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text(axis.name, margin + 3, cursorY + 5.4);

        // ====== Table ======
        const head = [
          [
            'CODE OBJECTIF',
            'DESCRIPTION DES OBJECTIFS',
            'CIBLE À ATTEINDRE',
            'ÉCHÉANCE'
          ]
        ];

        const body: RowInput[] = axisObjectives.map((obj: any) => {
          console.log('🔍 Mapping objective:', obj);
          return [
            obj.code || obj.objectiveCode || 'N/A',
            obj.description || 'N/A',
            obj.cible || obj.target || 'N/A',
            obj.echeance || obj.deadline || 'N/A'
          ];
        });
        
        console.log('🔍 Table body for axis', axis.name, ':', body);

        autoTable(doc, {
          startY: cursorY + 10,
          head,
          body,
          // Layout
          styles: {
            font: 'helvetica',
            fontSize: 8,
            cellPadding: { top: 3, bottom: 3, left: 3, right: 3 },
            overflow: 'linebreak',
            lineColor: colors.border,
            textColor: colors.dark,
            lineWidth: 0.2
          },
          headStyles: {
            fillColor: this.hexToRgb('#2E86AB'), // Bleu professionnel
            textColor: '#FFFFFF',
            fontStyle: 'bold',
            lineWidth: 0.2
          },
          alternateRowStyles: { fillColor: this.hexToRgb('#FCFDFE') },
          columnStyles: {
            0: { cellWidth: 38 },
            1: { cellWidth: 85 },
            2: { cellWidth: 42 },
            3: { cellWidth: 25, halign: 'right', textColor: colors.linkBlue }
          },
          didParseCell: (data) => {
            // Nettoyage et normalisation des caractères pour tous les champs
            if (data.section === 'body' && typeof data.cell.raw === 'string') {
              let cleanText = data.cell.raw
                // Remplacer les caractères problématiques
                .replaceAll('<=', '≤')
                .replaceAll('>=', '≥')
                .replaceAll('&lt;=', '≤')
                .replaceAll('&gt;=', '≥')
                .replaceAll('&amp;', '&')
                .replaceAll('&lt;', '<')
                .replaceAll('&gt;', '>')
                .replaceAll('&quot;', '"')
                .replaceAll('&#39;', "'")
                // Normaliser les caractères UTF-8
                .replace(/[^\x00-\x7F]/g, (char) => {
                  const charCode = char.charCodeAt(0);
                  if (charCode === 8804) return '≤'; // ≤
                  if (charCode === 8805) return '≥'; // ≥
                  if (charCode === 8211) return '-'; // –
                  if (charCode === 8212) return '--'; // —
                  if (charCode === 8216) return "'"; // '
                  if (charCode === 8217) return "'"; // '
                  if (charCode === 8220) return '"'; // "
                  if (charCode === 8221) return '"'; // "
                  return char; // Garder les autres caractères UTF-8
                })
                // Nettoyer les espaces
                .replace(/\s+/g, ' ')
                .trim();
              
              data.cell.text = [cleanText];
            }
          },
          didDrawCell: (data) => {
            // Gestion des dates en bleu - on ne fait rien ici pour éviter le double rendu
            // La couleur sera gérée par columnStyles
          },
          margin: { left: margin, right: margin },
          theme: 'grid',
          // Pagination callback: reprint header band on new pages
          didDrawPage: (d) => {
            const { pageNumber } = d;
            if (pageNumber > 1) {
              // Small top spacer for following pages
              doc.setFontSize(8);
              doc.setTextColor(colors.grayText);
              doc.text(
                `Accord de performance ${pdfData.year} — ${pdfData.nom} ${pdfData.prenoms}`,
                margin,
                8
              );
              doc.setTextColor(colors.dark);
            }
          }
        });
      }

      // ====== Signatures ======
      this.drawSignatures(doc, margin, pageW, pageH);

      // Save
      const fileName = `Fiche_Objectifs_${pdfData.nom}_${pdfData.year}.pdf`;
      doc.save(fileName);

    } catch (error) {
      console.error('Erreur lors de la génération du PDF avec autotable:', error);
      throw error;
    }
  }

  /**
   * Dessine le bloc signatures avec un style professionnel
   */
  private drawSignatures(doc: jsPDF, margin: number, pageW: number, pageH: number): void {
    const colGap = 14;
    const colW = (pageW - margin * 2 - colGap) / 2;
    let y = (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 16 : 200;

    // Si on est trop bas, nouvelle page
    if (y > 240) { 
      doc.addPage(); 
      y = 24; 
    }

    // Titre
    doc.setFont('helvetica', 'bold'); 
    doc.setFontSize(12);
    doc.setTextColor('#1D1D1D');
    doc.text('SIGNATURES', margin, y);

    // Règle verte
    y += 4;
    doc.setDrawColor('#0FA04F'); 
    doc.setLineWidth(0.8);
    doc.line(margin, y, pageW - margin, y);

    // Colonnes
    y += 8;
    const leftX = margin;
    const rightX = margin + colW + colGap;

    // Sous-titres
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('AGENT', leftX, y);
    doc.text('RESPONSABLE HIERARCHIQUE', rightX, y);

    // Lignes
    const rowH = 14; // Augmenté pour plus d'espace
    const line = (label: string, x: number, yy: number, width = colW - 32) => {
      doc.setFont('helvetica', 'normal'); 
      doc.setFontSize(9);
      doc.setTextColor('#4A4A4A');
      // Nettoyer le label avant affichage
      const cleanLabel = label
        .replaceAll('&amp;', '&')
        .replaceAll('&lt;', '<')
        .replaceAll('&gt;', '>')
        .replaceAll('&quot;', '"')
        .replaceAll('&#39;', "'");
      doc.text(`${cleanLabel} :`, x, yy);
      // ligne de signature plus longue
      doc.setDrawColor('#3A3A3A'); 
      doc.setLineWidth(0.3);
      doc.line(x + 28, yy - 2, x + 28 + width, yy - 2);
    };

    // Colonne gauche
    let yg = y + 12;
    line('Date', leftX, yg);             
    yg += rowH;
    line('Signature', leftX, yg);        

    // Colonne droite
    let yd = y + 12;
    line('Nom & Prénoms', rightX, yd);   
    yd += rowH;
    line('Matricule', rightX, yd);       
    yd += rowH;
    line('Date', rightX, yd);            
    yd += rowH;
    line('Signature', rightX, yd);       

    // Vérifier si on a assez d'espace, sinon forcer une nouvelle page
    if (yd > pageH - 20) {
      doc.addPage();
      y = 24;
      
      // Redessiner sur la nouvelle page
      doc.setFont('helvetica', 'bold'); 
      doc.setFontSize(12);
      doc.setTextColor('#1D1D1D');
      doc.text('SIGNATURES', margin, y);
      
      y += 4;
      doc.setDrawColor('#0FA04F'); 
      doc.setLineWidth(0.8);
      doc.line(margin, y, pageW - margin, y);
      
      y += 8;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('AGENT', leftX, y);
      doc.text('RESPONSABLE HIERARCHIQUE', rightX, y);
      
      yg = y + 12;
      line('Date', leftX, yg);             
      yg += rowH;
      line('Signature', leftX, yg);        
      
      yd = y + 12;
      line('Nom & Prénoms', rightX, yd);   
      yd += rowH;
      line('Matricule', rightX, yd);       
      yd += rowH;
      line('Date', rightX, yd);            
      yd += rowH;
      line('Signature', rightX, yd);       
    }
  }

  /**
   * Convertit une couleur hex en RGB
   */
  private hexToRgb(hex: string): [number, number, number] {
    const c = hex.replace('#', '');
    const bigint = parseInt(c.length === 3 ? c.split('').map(x => x + x).join('') : c, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;
    return [r, g, b];
  }

  /**
   * Méthode de test pour générer un PDF avec la nouvelle structure d'API
   * Utilise les données d'exemple fournies par l'utilisateur
   */
  async generateTestPdfWithNewApiStructure(): Promise<void> {
    try {
      // Données d'exemple basées sur la structure API fournie
      const testApiData = {
        error: false,
        statusCode: 200,
        message: "Successfully",
        data: {
          total: 35,
          count: 35,
          perPage: 50,
          currentPage: 1,
          lastPage: 1,
          data: [
            {
              objectiveCode: "COM-DIR-2025-023",
              description: "Objective for 0",
              target: "Target for 0",
              indicator: "Indicator for 0",
              deadline: "2025-12-31",
              status: "initialized",
              isSimulated: null,
              updatedAt: "2025-09-16 18:22:56"
            },
            {
              objectiveCode: "COM-SIR-2025-019",
              description: "Optimiser le Stock mensuel de brut",
              target: "≤ 140 kt",
              indicator: "Stock moyen mensuel (kt)",
              deadline: "2025-12-31",
              status: "initialized",
              isSimulated: null,
              updatedAt: "2025-09-16 18:22:56"
            },
            {
              objectiveCode: "COM-STRUCT-2025-023",
              description: "Objective for 0",
              target: "Target for 0",
              indicator: "Indicator for 0",
              deadline: "2025-12-31",
              status: "initialized",
              isSimulated: null,
              updatedAt: "2025-09-16 18:22:56"
            }
          ]
        },
        // Informations de l'agent (à adapter selon vos besoins)
        nom: "TIOTIOHO",
        prenoms: "SORO",
        matricule: "1561",
        structure: "DIRECTION GENERALE",
        poste: "Directeur Général",
        categorie: "N/A",
        year: "2025",
        "document-date": new Date().toLocaleDateString('fr-FR')
      };

      console.log('🧪 Testing PDF generation with new API structure');
      await this.generateObjectivesPdf(testApiData);
      console.log('✅ Test PDF generated successfully');

    } catch (error) {
      console.error('❌ Error during test PDF generation:', error);
      throw error;
    }
  }

  /**
   * Méthode de test simple pour vérifier la génération PDF
   */
  async generateSimpleTestPdf(): Promise<void> {
    try {
      const simpleData = {
        objectives: [
          {
            objectiveCode: "COM-DIR-2025-023",
            description: "Test Objective 1",
            target: "Test Target 1",
            indicator: "Test Indicator 1",
            deadline: "2025-12-31",
            status: "initialized"
          },
          {
            objectiveCode: "COM-SIR-2025-019",
            description: "Test Objective 2",
            target: "Test Target 2",
            indicator: "Test Indicator 2",
            deadline: "2025-12-31",
            status: "initialized"
          }
        ],
        nom: "TIOTIOHO",
        prenoms: "SORO",
        matricule: "1561",
        structure: "DIRECTION GENERALE",
        poste: "Directeur Général",
        categorie: "N/A",
        year: "2025",
        "document-date": new Date().toLocaleDateString('fr-FR')
      };

      console.log('🧪 Testing simple PDF generation');
      await this.generateObjectivesPdf(simpleData);
      console.log('✅ Simple test PDF generated successfully');

    } catch (error) {
      console.error('❌ Error during simple test PDF generation:', error);
      throw error;
    }
  }

  /**
   * Méthode de test avec la structure exacte de l'API fournie
   */
  async generateExactApiTestPdf(): Promise<void> {
    try {
      // Structure exacte de l'API fournie par l'utilisateur
      const exactApiData = {
        "error": false,
        "statusCode": 200,
        "message": "Successfully",
        "data": {
          "total": 35,
          "count": 35,
          "perPage": 50,
          "currentPage": 1,
          "lastPage": 1,
          "data": [
            {
              "objectiveCode": "COM-DIR-2025-023",
              "description": "Objective for 0",
              "target": "Target for 0",
              "indicator": "Indicator for 0",
              "deadline": "2025-12-31",
              "status": "initialized",
              "isSimulated": null,
              "updatedAt": "2025-09-16 18:22:56"
            },
            {
              "objectiveCode": "COM-SIR-2025-019",
              "description": "Optimiser le Stock mensuel de brut",
              "target": "≤ 140 kt",
              "indicator": "Stock moyen mensuel (kt)",
              "deadline": "2025-12-31",
              "status": "initialized",
              "isSimulated": null,
              "updatedAt": "2025-09-16 18:22:56"
            },
            {
              "objectiveCode": "COM-STRUCT-2025-023",
              "description": "Objective for 0",
              "target": "Target for 0",
              "indicator": "Indicator for 0",
              "deadline": "2025-12-31",
              "status": "initialized",
              "isSimulated": null,
              "updatedAt": "2025-09-16 18:22:56"
            }
          ]
        },
        // Informations de l'agent
        nom: "TIOTIOHO",
        prenoms: "SORO",
        matricule: "1561",
        structure: "DIRECTION GENERALE",
        poste: "Directeur Général",
        categorie: "N/A",
        year: "2025",
        "document-date": new Date().toLocaleDateString('fr-FR')
      };

      console.log('🧪 Testing exact API structure PDF generation');
      console.log('🔍 Input data:', exactApiData);
      await this.generateObjectivesPdf(exactApiData);
      console.log('✅ Exact API test PDF generated successfully');

    } catch (error) {
      console.error('❌ Error during exact API test PDF generation:', error);
      throw error;
    }
  }

  /**
   * Méthode de débogage pour analyser les données reçues
   */
  debugDataStructure(data: any): void {
    console.log('🔍 === DEBUG DATA STRUCTURE ===');
    console.log('🔍 Data type:', typeof data);
    console.log('🔍 Data keys:', Object.keys(data || {}));
    console.log('🔍 Full data:', data);
    
    if (data && typeof data === 'object') {
      // Vérifier les propriétés communes
      const commonProps = ['objectives', 'data', 'results', 'items', 'list'];
      commonProps.forEach(prop => {
        if (data[prop]) {
          console.log(`🔍 Found ${prop}:`, data[prop]);
          if (Array.isArray(data[prop])) {
            console.log(`🔍 ${prop} is array with ${data[prop].length} items`);
            if (data[prop].length > 0) {
              console.log(`🔍 First item in ${prop}:`, data[prop][0]);
            }
          }
        }
      });
      
      // Vérifier les structures imbriquées
      if (data.data && typeof data.data === 'object') {
        console.log('🔍 data.data keys:', Object.keys(data.data));
        if (data.data.data) {
          console.log('🔍 data.data.data:', data.data.data);
          if (Array.isArray(data.data.data)) {
            console.log('🔍 data.data.data is array with', data.data.data.length, 'items');
          }
        }
      }
    }
    console.log('🔍 === END DEBUG ===');
  }

  /**
   * Méthode de test qui simule votre cas réel (objectivesByAxis vide, objectives avec données)
   */
  async generateRealCaseTestPdf(): Promise<void> {
    try {
      // Simulation de votre cas réel : objectivesByAxis vide mais objectives avec données
      const realCaseData = {
        year: 2025,
        'document-date': '16/09/2025',
        nom: 'TIOTIOHO',
        prenoms: 'SORO',
        matricule: '1561',
        structure: 'DIRECTION GENERALE',
        poste: 'Directeur Général',
        categorie: 'N/A',
        'strategic-axis-name': 'COMMERCIAL',
        'responsable-nom': 'RESPONSABLE',
        'responsable-matricule': 'RESP001',
        'agent-date': '16/09/2025',
        objectivesByAxis: {}, // ⚠️ Vide comme dans votre cas
        axes: [
          { id: '1461b88b-1234-5678-9abc-def012345678', code: 'commercial', name: 'COMMERCIAL' },
          { id: '0d0619aa-5678-9abc-def0-123456789abc', code: 'finance', name: 'FINANCE' }
        ],
        // ✅ MAIS objectives contient les vraies données
        objectives: [
          {
            objectiveCode: "COM-DIR-2025-023",
            description: "Augmenter le chiffre d'affaires de 15%",
            target: "≥ 1.2M€",
            indicator: "Chiffre d'affaires mensuel",
            deadline: "2025-12-31",
            status: "initialized",
            isSimulated: null,
            updatedAt: "2025-09-16 18:22:56"
          },
          {
            objectiveCode: "COM-SIR-2025-019",
            description: "Optimiser le Stock mensuel de brut",
            target: "≤ 140 kt",
            indicator: "Stock moyen mensuel (kt)",
            deadline: "2025-12-31",
            status: "initialized",
            isSimulated: null,
            updatedAt: "2025-09-16 18:22:56"
          },
          {
            objectiveCode: "COM-STRUCT-2025-023",
            description: "Développer de nouveaux partenariats",
            target: "≥ 5 partenariats",
            indicator: "Nombre de partenariats signés",
            deadline: "2025-12-31",
            status: "initialized",
            isSimulated: null,
            updatedAt: "2025-09-16 18:22:56"
          }
        ]
      };

      console.log('🧪 Testing real case PDF generation (objectivesByAxis empty, objectives with data)');
      console.log('🔍 Real case data:', realCaseData);
      await this.generateObjectivesPdf(realCaseData);
      console.log('✅ Real case test PDF generated successfully');

    } catch (error) {
      console.error('❌ Error during real case PDF generation:', error);
      throw error;
    }
  }

  /**
   * Méthode de test qui simule le problème réel (objet sans data.data)
   */
  async generateProblemSimulationPdf(): Promise<void> {
    try {
      // Simulation du problème : objet reçu par le service sans les données de l'API
      const problemData = {
        year: 2025,
        'document-date': '16/09/2025',
        nom: 'TIOTIOHO',
        prenoms: 'SORO',
        matricule: '1561',
        structure: 'DIRECTION GENERALE',
        poste: 'Directeur Général',
        categorie: 'N/A',
        'strategic-axis-name': 'COMMERCIAL',
        'responsable-nom': 'RESPONSABLE',
        'responsable-matricule': 'RESP001',
        'agent-date': '16/09/2025',
        objectivesByAxis: {}, // Vide comme dans votre cas
        axes: [
          { id: '1461b88b-1234-5678-9abc-def012345678', code: 'commercial', name: 'COMMERCIAL' },
          { id: '0d0619aa-5678-9abc-def0-123456789abc', code: 'finance', name: 'FINANCE' }
        ]
        // ⚠️ PAS de 'data' ni 'objectives' - c'est le problème !
      };

      console.log('🧪 Testing problem simulation PDF generation');
      console.log('🔍 Problem data (missing API data):', problemData);
      await this.generateObjectivesPdf(problemData);
      console.log('✅ Problem simulation PDF generated successfully');

    } catch (error) {
      console.error('❌ Error during problem simulation PDF generation:', error);
      throw error;
    }
  }

  /**
   * Méthode de test avec la solution (ajout des données API)
   */
  async generateSolutionTestPdf(): Promise<void> {
    try {
      // Solution : ajouter les données de l'API
      const solutionData = {
        year: 2025,
        'document-date': '16/09/2025',
        nom: 'TIOTIOHO',
        prenoms: 'SORO',
        matricule: '1561',
        structure: 'DIRECTION GENERALE',
        poste: 'Directeur Général',
        categorie: 'N/A',
        'strategic-axis-name': 'COMMERCIAL',
        'responsable-nom': 'RESPONSABLE',
        'responsable-matricule': 'RESP001',
        'agent-date': '16/09/2025',
        axes: [
          { id: '1461b88b-1234-5678-9abc-def012345678', code: 'commercial', name: 'COMMERCIAL' },
          { id: '0d0619aa-5678-9abc-def0-123456789abc', code: 'finance', name: 'FINANCE' }
        ],
        // ✅ SOLUTION : Ajouter les données de l'API
        data: {
          total: 35,
          count: 35,
          perPage: 50,
          currentPage: 1,
          lastPage: 1,
          data: [
            {
              objectiveCode: "COM-DIR-2025-023",
              description: "Augmenter le chiffre d'affaires de 15%",
              target: "≥ 1.2M€",
              indicator: "Chiffre d'affaires mensuel",
              deadline: "2025-12-31",
              status: "initialized",
              isSimulated: null,
              updatedAt: "2025-09-16 18:22:56"
            },
            {
              objectiveCode: "COM-SIR-2025-019",
              description: "Optimiser le Stock mensuel de brut",
              target: "≤ 140 kt",
              indicator: "Stock moyen mensuel (kt)",
              deadline: "2025-12-31",
              status: "initialized",
              isSimulated: null,
              updatedAt: "2025-09-16 18:22:56"
            },
            {
              objectiveCode: "COM-STRUCT-2025-023",
              description: "Développer de nouveaux partenariats",
              target: "≥ 5 partenariats",
              indicator: "Nombre de partenariats signés",
              deadline: "2025-12-31",
              status: "initialized",
              isSimulated: null,
              updatedAt: "2025-09-16 18:22:56"
            }
          ]
        }
      };

      console.log('🧪 Testing solution PDF generation');
      console.log('🔍 Solution data (with API data):', solutionData);
      await this.generateObjectivesPdf(solutionData);
      console.log('✅ Solution PDF generated successfully');

    } catch (error) {
      console.error('❌ Error during solution PDF generation:', error);
      throw error;
    }
  }

  /**
   * Méthode de test avec des axes réalistes (IDs + codes + noms)
   */
  async generateRealisticTestPdf(): Promise<void> {
    try {
      // Données réalistes avec axes et objectifs
      const realisticData = {
        objectives: [
          {
            objectiveCode: "COM-DIR-2025-023",
            description: "Augmenter le chiffre d'affaires de 15%",
            target: "≥ 1.2M€",
            indicator: "Chiffre d'affaires mensuel",
            deadline: "2025-12-31",
            status: "initialized",
            axisId: "1461b88b-1234-5678-9abc-def012345678", // ID réel
            axisCode: "COM",
            axisName: "COMMERCIAL"
          },
          {
            objectiveCode: "COM-SIR-2025-019",
            description: "Optimiser le Stock mensuel de brut",
            target: "≤ 140 kt",
            indicator: "Stock moyen mensuel (kt)",
            deadline: "2025-12-31",
            status: "initialized",
            axisId: "0d0619aa-5678-9abc-def0-123456789abc", // ID réel
            axisCode: "SIR",
            axisName: "SIR"
          },
          {
            objectiveCode: "FIN-2025-001",
            description: "Réduire les coûts opérationnels",
            target: "≤ 10%",
            indicator: "Pourcentage de réduction",
            deadline: "2025-12-31",
            status: "initialized",
            axisId: "7890abcd-ef01-2345-6789-abcdef012345", // ID réel
            axisCode: "FIN",
            axisName: "FINANCE"
          }
        ],
        axes: [
          {
            id: "1461b88b-1234-5678-9abc-def012345678",
            code: "commercial",
            name: "COMMERCIAL",
            uniqId: "1461b88b-1234-5678-9abc-def012345678"
          },
          {
            id: "0d0619aa-5678-9abc-def0-123456789abc",
            code: "sir",
            name: "SIR",
            uniqId: "0d0619aa-5678-9abc-def0-123456789abc"
          },
          {
            id: "7890abcd-ef01-2345-6789-abcdef012345",
            code: "finance",
            name: "FINANCE",
            uniqId: "7890abcd-ef01-2345-6789-abcdef012345"
          }
        ],
        nom: "TIOTIOHO",
        prenoms: "SORO",
        matricule: "1561",
        structure: "DIRECTION GENERALE",
        poste: "Directeur Général",
        categorie: "N/A",
        year: "2025",
        "document-date": new Date().toLocaleDateString('fr-FR')
      };

      console.log('🧪 Testing realistic PDF generation with axes and objectives');
      console.log('🔍 Realistic data:', realisticData);
      await this.generateObjectivesPdf(realisticData);
      console.log('✅ Realistic test PDF generated successfully');

    } catch (error) {
      console.error('❌ Error during realistic test PDF generation:', error);
      throw error;
    }
  }

  /**
   * Méthode de test qui force l'affichage des objectifs
   */
  async generateForcedTestPdf(): Promise<void> {
    try {
      // Données forcées avec objectifs déjà mappés
      const forcedData = {
        objectives: [
          {
            code: "COM-DIR-2025-023",
            description: "Objective for 0",
            cible: "Target for 0",
            indicateur: "Indicator for 0",
            echeance: "2025-12-31",
            statut: "initialized",
            objectiveCode: "COM-DIR-2025-023",
            target: "Target for 0",
            indicator: "Indicator for 0",
            deadline: "2025-12-31",
            status: "initialized",
            axisId: "COMMERCIAL"
          },
          {
            code: "COM-SIR-2025-019",
            description: "Optimiser le Stock mensuel de brut",
            cible: "≤ 140 kt",
            indicateur: "Stock moyen mensuel (kt)",
            echeance: "2025-12-31",
            statut: "initialized",
            objectiveCode: "COM-SIR-2025-019",
            target: "≤ 140 kt",
            indicator: "Stock moyen mensuel (kt)",
            deadline: "2025-12-31",
            status: "initialized",
            axisId: "SIR"
          },
          {
            code: "COM-STRUCT-2025-023",
            description: "Objective for 0",
            cible: "Target for 0",
            indicateur: "Indicator for 0",
            echeance: "2025-12-31",
            statut: "initialized",
            objectiveCode: "COM-STRUCT-2025-023",
            target: "Target for 0",
            indicator: "Indicator for 0",
            deadline: "2025-12-31",
            status: "initialized",
            axisId: "STRUCTURE"
          }
        ],
        nom: "TIOTIOHO",
        prenoms: "SORO",
        matricule: "1561",
        structure: "DIRECTION GENERALE",
        poste: "Directeur Général",
        categorie: "N/A",
        year: "2025",
        "document-date": new Date().toLocaleDateString('fr-FR')
      };

      console.log('🧪 Testing forced PDF generation with pre-mapped objectives');
      console.log('🔍 Forced data:', forcedData);
      await this.generatePdfWithAutoTable(forcedData);
      console.log('✅ Forced test PDF generated successfully');

    } catch (error) {
      console.error('❌ Error during forced test PDF generation:', error);
      throw error;
    }
  }
}
