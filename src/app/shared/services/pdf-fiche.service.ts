import { Injectable } from '@angular/core';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class PdfFicheService {
  private templateUrl = 'assets/pdf-templates/fiche-template.html';

  constructor(private http: HttpClient) {}

  async generatePdf(agent: any, objectifs: any[]): Promise<void> {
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
    container.innerHTML = html;
    document.body.appendChild(container);

    // 5. Génère le PDF
    const ficheDiv = container.querySelector('.container') as HTMLElement;
    const canvas = await html2canvas(ficheDiv, { scale: 2 });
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
      'agent-date': new Date().toLocaleDateString('fr-FR')
    };

    // Injection des variables dans les spans avec ID spécifiques
    Object.keys(variableMapping).forEach(key => {
      const regex = new RegExp(`<span id="${key}">[^<]*</span>`, 'g');
      result = result.replace(regex, `<span id="${key}">${variableMapping[key]}</span>`);
    });

    // Injection des variables dans les divs avec ID spécifiques
    Object.keys(variableMapping).forEach(key => {
      const regex = new RegExp(`<div id="${key}">[^<]*</div>`, 'g');
      result = result.replace(regex, `<div id="${key}">${variableMapping[key]}</div>`);
    });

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