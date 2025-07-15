import { Injectable } from '@angular/core';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class PdfFicheService {
  private templateUrl = 'assets/pdf-templates/fiche-api-template.html';
  private syntheseTemplateUrl = 'assets/pdf-templates/synthese-globale-export.html';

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
      const nom = evaluation.agent?.lastName || evaluation.agent?.last_name || evaluation.agent?.nom || '';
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
      'signature_n1': `${syntheseData.nPlusOne?.firstName || syntheseData.nPlusOne?.first_name || ''} ${syntheseData.nPlusOne?.lastName || syntheseData.nPlusOne?.last_name || ''}`.trim(),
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
} 