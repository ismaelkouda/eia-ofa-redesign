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

  async generateCompleteEiaPdf(evaluation: any, competencesData: any[], careerData: any, formationsData: any[]): Promise<void> {
    try {
      console.log('generateCompleteEiaPdf - Début de la génération');
      console.log('evaluation:', evaluation);
      console.log('competencesData:', competencesData);
      console.log('careerData:', careerData);
      console.log('formationsData:', formationsData);
      
      // Initialiser la progression
      const totalSteps = 6; // Test + Chargement + Injection + Génération + Conversion + Sauvegarde
      let currentStep = 0;
      
      // Test d'accessibilité des templates
      currentStep++;
      this.progressEvent.emit({
        progress: Math.round((currentStep / totalSteps) * 100),
        message: 'Vérification des templates...',
        currentStep,
        totalSteps
      });
      console.log('Test d\'accessibilité des templates...');
      try {
        await this.testTemplatesAccessibility();
      } catch (error: any) {
        console.warn('Templates Excel non accessibles, utilisation du fallback:', error.message);
        await this.generateFallbackPdf(evaluation, competencesData, careerData, formationsData);
        return;
      }
      
      // 1. Charger tous les templates HTML
      currentStep++;
      this.progressEvent.emit({
        progress: Math.round((currentStep / totalSteps) * 100),
        message: 'Chargement des templates...',
        currentStep,
        totalSteps
      });
      console.log('Étape 1: Chargement des templates...');
      const templates = await this.loadAllEiaTemplates();
      console.log('Templates chargés avec succès:', Object.keys(templates));
      
      // 2. Injecter les données dans chaque template
      currentStep++;
      this.progressEvent.emit({
        progress: Math.round((currentStep / totalSteps) * 100),
        message: 'Injection des données...',
        currentStep,
        totalSteps
      });
      console.log('Étape 2: Injection des données...');
      const populatedTemplates = await this.populateAllTemplates(templates, evaluation, competencesData, careerData, formationsData);
      console.log('Templates populés avec succès:', Object.keys(populatedTemplates));
      
      // 3. Créer le PDF avec plusieurs pages
      currentStep++;
      this.progressEvent.emit({
        progress: Math.round((currentStep / totalSteps) * 100),
        message: 'Initialisation du PDF...',
        currentStep,
        totalSteps
      });
      console.log('Étape 3: Génération du PDF...');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      // 4. Traiter chaque template individuellement
      const templateEntries = Object.entries(populatedTemplates);
      console.log(`Nombre de templates à traiter: ${templateEntries.length}`);
      
      for (let i = 0; i < templateEntries.length; i++) {
        const [templateName, html] = templateEntries[i];
        const templateProgress = Math.round(((currentStep - 1) / totalSteps) * 100) + 
                               Math.round((1 / totalSteps) * 100 * ((i + 1) / templateEntries.length));
        
        this.progressEvent.emit({
          progress: templateProgress,
          message: `Conversion du template ${i + 1}/${templateEntries.length}: ${this.getTemplateDisplayName(templateName)}`,
          currentStep: currentStep + i,
          totalSteps: totalSteps + templateEntries.length - 1
        });
        
        console.log(`Traitement du template ${i + 1}/${templateEntries.length}: ${templateName}`);
        
        // Ajouter une nouvelle page pour chaque template (sauf le premier)
        if (i > 0) {
          pdf.addPage();
        }
        
        // Créer un conteneur temporaire pour ce template uniquement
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
          console.log(`Conversion en canvas du template ${i + 1}...`);
          
          // Trouver l'élément principal du template (généralement le body ou le premier div)
          let templateElement = container.querySelector('body') as HTMLElement;
          if (!templateElement) {
            templateElement = container.querySelector('div') as HTMLElement;
          }
          if (!templateElement) {
            templateElement = container.firstElementChild as HTMLElement;
          }
          
          if (!templateElement) {
            console.warn(`Aucun élément trouvé pour le template ${templateName}, passage au suivant`);
            continue;
          }
          
          const canvas = await html2canvas(templateElement, { 
            scale: 2,
            width: 794, // A4 width in pixels at 96 DPI
            height: 1123, // A4 height in pixels at 96 DPI
            useCORS: true,
            allowTaint: true
          });
          
          console.log(`Ajout de l'image au PDF pour le template ${i + 1}...`);
          const imgData = canvas.toDataURL('image/png');
          const pdfWidth = pdf.internal.pageSize.getWidth();
          const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
          pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
          
        } catch (templateError: any) {
          console.error(`Erreur lors du traitement du template ${templateName}:`, templateError);
          // Continuer avec le template suivant
        } finally {
          // Nettoyer le conteneur temporaire
          if (document.body.contains(container)) {
            document.body.removeChild(container);
          }
        }
      }
      
      // 5. Sauvegarder le PDF
      this.progressEvent.emit({
        progress: 100,
        message: 'Sauvegarde du PDF...',
        currentStep: totalSteps + templateEntries.length,
        totalSteps: totalSteps + templateEntries.length
      });
      console.log('Étape 4: Sauvegarde du PDF...');
      const nom = evaluation.agent?.lastName || evaluation.agent?.last_name || evaluation.agent?.nom || '';
      const matricule = evaluation.agent?.employeeId || evaluation.agent?.matricule || '';
      const date = new Date().toLocaleDateString('fr-FR').replace(/\//g, '-');
      const fileName = `EIA_Complete_${nom}_${matricule}_${date}.pdf`;
      console.log('Nom du fichier:', fileName);
      pdf.save(fileName);

      console.log('Génération terminée avec succès!');

    } catch (error: any) {
      console.error('Erreur lors de la génération du PDF complet EIA:', error);
      console.error('Stack trace:', error.stack);
      throw error;
    }
  }

  private async generateFallbackPdf(evaluation: any, competencesData: any[], careerData: any, formationsData: any[]): Promise<void> {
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
    formationsData: any[]
  ): Promise<{ [key: string]: string }> {
    const populatedTemplates: { [key: string]: string } = {};
    
    // Préparer les données communes
    const agentName = evaluation.agent?.lastName || evaluation.agent?.last_name || '';
    const agentFirstName = evaluation.agent?.firstName || evaluation.agent?.first_name || '';
    const agentMatricule = evaluation.agent?.employeeId || evaluation.agent?.matricule || '';
    
    // Injecter les données dans chaque template
    for (const [key, template] of Object.entries(templates)) {
      let populatedTemplate = template;
      
      // Remplacer les données statiques par les vraies données
      populatedTemplate = this.replaceStaticData(populatedTemplate, {
        agentName,
        agentFirstName,
        agentMatricule,
        evaluation,
        competencesData,
        careerData,
        formationsData
      });
      
      populatedTemplates[key] = populatedTemplate;
    }
    
    return populatedTemplates;
  }

  private replaceStaticData(template: string, data: any): string {
    let result = template;
    
    // Remplacer les données statiques par les vraies données
    const replacements = [
      // Nom de l'agent
      { search: 'ATCHORI', replace: data.agentName },
      { search: 'Euphrate André', replace: `${data.agentFirstName} ${data.agentName}` },
      { search: '023', replace: data.agentMatricule },
      
      // Autres données statiques communes
      { search: 'ATCHORI Euphrate André', replace: `${data.agentName} ${data.agentFirstName}` },
      { search: 'Euphrate', replace: data.agentFirstName },
      { search: 'André', replace: data.agentName },
    ];
    
    replacements.forEach(({ search, replace }) => {
      if (search && replace) {
        result = result.replace(new RegExp(search, 'g'), replace);
      }
    });
    
    // Injecter les données spécifiques selon le type de template
    if (template.includes('SAVOIR & SAVOIR-FAIRE') || template.includes('MAITRISE DU POSTE') || template.includes('Tenue du Poste')) {
      result = this.injectEvaluationData(result, data.evaluation);
    }
    
    if (template.includes('COMPETENCES')) {
      result = this.injectCompetencesData(result, data.competencesData);
    }
    
    if (template.includes('FORMATIONS')) {
      result = this.injectFormationsData(result, data.formationsData);
    }
    
    if (template.includes('CARRIERE')) {
      result = this.injectCareerData(result, data.careerData);
    }
    
    if (template.includes('OBJECTIFS')) {
      result = this.injectObjectifsData(result, data.evaluation);
    }
    
    return result;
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
    let indicatorsHtml = '';
    
    if (competencesData && competencesData.length > 0) {
      competencesData.forEach((comp: any) => {
        const compName = comp.name || comp.nom || '';
        const requiredLevel = comp.requiredLevel?.requiredLevelCode || '';
        const realLevel = comp.realLevelCode || '';
        
        // Calculer l'écart
        const requiredScore = parseFloat(requiredLevel) || 0;
        const realScore = parseFloat(realLevel) || 0;
        const gap = realScore - requiredScore;
        const gapText = gap >= 0 ? `+${gap}` : gap.toString();
        const gapClass = gap >= 0 ? 'level-excellent' : 'level-poor';
        
        // Déterminer la classe du niveau réel
        let realLevelClass = 'level-average';
        if (realScore >= 85) realLevelClass = 'level-excellent';
        else if (realScore >= 70) realLevelClass = 'level-good';
        else if (realScore < 50) realLevelClass = 'level-poor';
        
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
    let indicatorsHtml = '';
    
    if (formationsData && formationsData.length > 0) {
      formationsData.forEach((formation: any) => {
        const formationName = formation.name || formation.nom || '';
        const formationType = formation.type || '';
        const formationDate = formation.date || '';
        const formationStatus = formation.status || formation.statut || '';
        const formationPriority = formation.priority || formation.priorite || 'Moyenne';
        
        // Déterminer la classe du statut
        let statusClass = 'status-planned';
        if (formationStatus.toLowerCase().includes('réalisée') || formationStatus.toLowerCase().includes('completed')) {
          statusClass = 'status-completed';
        } else if (formationStatus.toLowerCase().includes('en cours') || formationStatus.toLowerCase().includes('in progress')) {
          statusClass = 'status-in-progress';
        } else if (formationStatus.toLowerCase().includes('annulée') || formationStatus.toLowerCase().includes('cancelled')) {
          statusClass = 'status-cancelled';
        }
        
        // Déterminer la classe de la priorité
        let priorityClass = 'priority-medium';
        if (formationPriority.toLowerCase().includes('haute') || formationPriority.toLowerCase().includes('high')) {
          priorityClass = 'priority-high';
        } else if (formationPriority.toLowerCase().includes('basse') || formationPriority.toLowerCase().includes('low')) {
          priorityClass = 'priority-low';
        }
        
        indicatorsHtml += `
          <tr>
            <td class="formation-col">${formationName}</td>
            <td class="type-col">${formationType}</td>
            <td class="date-col">${formationDate}</td>
            <td class="status-col">
              <span class="status-badge ${statusClass}">${formationStatus}</span>
            </td>
            <td class="priority-col">
              <span class="${priorityClass}">${formationPriority}</span>
            </td>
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
    let html = '';
    
    if (careerData && careerData.answers && careerData.answers.length > 0) {
      careerData.answers.forEach((answer: any) => {
        const question = answer.question || '';
        const response = answer.response || answer.answer || 'Non renseigné';
        
        html += `
          <div class="qa-item">
            <div class="question">${question}</div>
            <div class="answer">${response}</div>
          </div>
        `;
      });
    } else {
      html = `
        <div class="qa-item">
          <div class="question">Aucune question de carrière définie</div>
          <div class="answer">Aucune réponse disponible</div>
        </div>
      `;
    }
    
    return html;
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

} 