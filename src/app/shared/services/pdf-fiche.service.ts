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
      const nom = evaluation.agent?.last_name || evaluation.agent?.nom || '';
      const matricule = evaluation.agent?.matricule || evaluation.agent?.employeeId || '';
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

  private injectSyntheseVariables(html: string, evaluation: any): string {
    let result = html;
    
    // Mapping des variables pour la synthèse globale
    const variableMapping: { [key: string]: string } = {
      // Informations agent
      'last_name': evaluation.agent?.last_name || evaluation.agent?.nom || '',
      'first_name': evaluation.agent?.first_name || evaluation.agent?.prenoms || '',
      'matricule': evaluation.agent?.matricule || evaluation.agent?.employeeId || '',
      'structure': evaluation.agent?.structure || evaluation.agent?.direction || '',
      'poste': evaluation.agent?.poste || evaluation.agent?.profile || '',
      'categorie': evaluation.agent?.categorie || 'B3',
      'anciennete_poste': evaluation.agent?.anciennete_poste || '2 ans',
      'anciennete_categorie': evaluation.agent?.anciennete_categorie || '1 an',
      
      // Notes de synthèse
      'note_competences': evaluation.note_competences || evaluation.globalScored || '0',
      'note_performances': evaluation.note_performances || evaluation.globalMaxScore || '0',
      'note_globale': evaluation.note_globale || evaluation.globalScored || '0',
      
      // Appréciations
      'appreciation_exceptionnelle': evaluation.appreciation_exceptionnelle ? 'checked' : 'unchecked',
      'appreciation_significative': evaluation.appreciation_significative ? 'checked' : 'unchecked',
      'appreciation_normale': evaluation.appreciation_normale ? 'checked' : 'unchecked',
      'appreciation_insuffisante': evaluation.appreciation_insuffisante ? 'checked' : 'unchecked',
      
      // Mobilité
      'mobilite_oui': evaluation.mobilite === 'OUI' ? 'checked' : 'unchecked',
      'mobilite_non': evaluation.mobilite === 'NON' ? 'checked' : 'unchecked',
      
      // Commentaires
      'commentaire_mobilite': evaluation.commentaire_mobilite || '',
      'commentaire_contribution': evaluation.commentaire_contribution || '',
      'commentaire_n1': evaluation.commentaire_n1 || '',
      'commentaire_agent': evaluation.commentaire_agent || '',
      'commentaire_n2': evaluation.commentaire_n2 || '',
      
      // Signatures et dates
      'date_n1': evaluation.date_n1 || '',
      'signature_n1': evaluation.signature_n1 || '',
      'date_agent': evaluation.date_agent || '',
      'signature_agent': evaluation.signature_agent || '',
      'date_n2': evaluation.date_n2 || '',
      'signature_n2': evaluation.signature_n2 || ''
    };

    // Remplacement des variables dans le template
    Object.keys(variableMapping).forEach(key => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      result = result.replace(regex, variableMapping[key]);
    });

    return result;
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