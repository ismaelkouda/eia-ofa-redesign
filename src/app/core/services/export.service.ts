import { Injectable } from '@angular/core';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Injectable({
  providedIn: 'root',
})
export class ExportService {
  constructor() {}

  /**
   * Export data to Excel
   * @param rows Data to be exported
   * @param columns Table columns
   * @param fileName Name of the exported file
   */
  async exportToExcel(
    rows: any[],
    columns: any[],
    fileName: string = 'export'
  ) {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Export');
  
    const headerRow = worksheet.addRow(columns.map((col) => col.header));
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF000000' },
      };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
    });
  
    rows.forEach((row) => {
      const rowData = columns.map((col) => {
        if (col.displayFields) {
          return col.displayFields
            .map((field: string) => {
              const fields = field.split('.');
              let value = row;
              fields.forEach((f: string) => {
                value = value ? value[f] : null;
              });
              return value;
            })
            .join(' ');
        } else {
          return row[col.field];
        }
      });
      worksheet.addRow(rowData);
    });
  
    columns.forEach((col, index) => {
      worksheet.getColumn(index + 1).width = Math.max(col.header.length + 5, 15);
    });
  
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    saveAs(blob, `${fileName}_${new Date().toISOString()}.xlsx`);
  }
  
  /**
   * Export data to CSV
   * @param rows Data to be exported
   * @param columns Table columns
   * @param fileName Name of the exported file
   */
  exportToCsv(rows: any[], columns: any[], fileName: string = 'export') {
    const header = columns.map((col) => col.header).join(',');
    const csvRows = rows.map((row) =>
      columns
        .map((col) => {
          let value;
          if (col.displayFields) {
            value = col.displayFields
              .map((field: string) => {
                const fields = field.split('.');
                let nestedValue = row;
                fields.forEach((f: string) => {
                  nestedValue = nestedValue ? nestedValue[f] : null;
                });
                return nestedValue;
              })
              .join(' ');
          } else {
            value = row[col.field];
          }
          // Échapper les guillemets et les virgules
          const stringValue = String(value ?? '');
          return `"${stringValue.replace(/"/g, '""')}"`;
        })
        .join(',')
    );

    const csvContent = [header, ...csvRows].join('\\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, `${fileName}_${new Date().toISOString()}.csv`);
  }
  
  /**
   * Fonction utilitaire pour convertir une image en base64
   * @param img L'élément Image HTML
   * @returns Une promesse avec la chaîne base64
   */
   getImageBase64(img: HTMLImageElement): Promise<string> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
  
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        const dataUrl = canvas.toDataURL('image/png');
        resolve(dataUrl.split(',')[1]); // Supprime le préfixe de l'URL de données
      } else {
        reject("Impossible de créer un contexte 2D pour l'image.");
      }
    });
  }

  /**
   * Export data to PDF
   * @param rows Data to be exported
   * @param columns Table columns
   * @param fileName Name of the exported file
   */
  exportToPdf(rows: any[], columns: any[], fileName: string = 'export') {
    const doc = new jsPDF('landscape');

    const imgWidth = 55;
    const imgHeight = 20;
    doc.addImage('assets/images/logo/logo-full.png', 'PNG', 10, 10, imgWidth, imgHeight);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text(fileName, imgWidth + 20, 25);
  
    const autoTableColumns = columns.map((col) => ({
      header: col.header,
      dataKey: col.field,
    }));
  
    autoTable(doc, {
      columns: autoTableColumns,
      body: rows,
      styles: {
        fontSize: 10,
        halign: 'center',
        valign: 'middle',
      },
      headStyles: {
        fillColor: [0, 0, 0],
        textColor: [255, 255, 255], 
        fontSize: 10,
        valign: 'middle', 
      },
      alternateRowStyles: {
        fillColor: [240, 240, 240],
      },
      startY: 40,
    });
  
    // Télécharger le fichier PDF
    doc.save(`${fileName}_${new Date().toISOString()}.pdf`);
  }
  

  /**
   * Check if an image exists
   * @param path Image path
   * @returns true if the file exists
   */
   checkImageExists(path: string): boolean {
    const img = new Image();
    img.src = path;
    return img.complete && img.naturalHeight !== 0;
  }
}
