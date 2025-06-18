import { Component, Input, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

@Component({
  selector: 'app-pdf-fiche',
  templateUrl: './pdf-fiche.component.html',
  styleUrls: ['./pdf-fiche.component.scss']
})
export class PdfFicheComponent implements OnInit {
  @Input() agent: any = {};
  @Input() objectifs: any[] = [];
  ficheHtml: string = '';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.http.get('assets/pdf-templates/fiche-template.html', { responseType: 'text' })
      .subscribe(html => {
        this.ficheHtml = html;
      });
  }

  private injectVariables(html: string, data: any): string {
    let result = html;
    Object.keys(data).forEach(key => {
      const regex = new RegExp(`{{\s*${key}\s*}}`, 'g');
      result = result.replace(regex, data[key] ?? '');
    });
    return result;
  }

  private buildObjectivesRows(objectifs: any[]): string {
    return objectifs.map(obj => `
      <tr>
        <td class="code-cell">${obj.code || obj.reference || ''}</td>
        <td class="objective-cell">${obj.objectif || obj.description || ''}</td>
        <td class="target-cell">${obj.cible || obj.cibles || ''}</td>
        <td class="deadline-cell">${obj.delai || obj.deadline || obj.date || ''}</td>
      </tr>
    `).join('');
  }

  async downloadPdf() {
    // 1. Injecte les variables et le tableau dans le template
    let html = this.injectVariables(this.ficheHtml, this.agent);
    html = html.replace(
      /<tbody id="objectives-tbody">[\s\S]*?<\/tbody>/,
      `<tbody id="objectives-tbody">${this.buildObjectivesRows(this.objectifs)}</tbody>`
    );
    // 2. Insère le HTML dans le DOM (caché)
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.left = '-9999px';
    container.innerHTML = html;
    document.body.appendChild(container);

    // 3. Génère le PDF
    const ficheDiv = container.querySelector('.container') as HTMLElement;
    const canvas = await html2canvas(ficheDiv, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save('fiche.pdf');

    // 4. Nettoie le DOM
    document.body.removeChild(container);
  }
} 