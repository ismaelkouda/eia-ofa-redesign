import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { Router, ActivatedRoute } from '@angular/router';
import { BulkUploadModalComponent, BulkUploadConfig } from '@shared/components/bulk-upload-modal';

@Component({
  selector: 'app-job-skills',
  templateUrl: './job-skills.component.html',
  styleUrls: ['./job-skills.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, DropdownModule, BulkUploadModalComponent]
})
export class JobSkillsComponent {
  postes = [
    { code: 'P001', label: 'DIRECTEUR GENERAL' },
    { code: 'P004', label: 'RESPONSABLE COMMUNICATION' },
    { code: 'P006', label: 'AGENT TECHNIQUE COMMUNICATION' },
    { code: 'P009', label: 'Secrétaire Direction Générale' },
    { code: 'P010', label: 'ASSISTANTE DE DIRECTION GENERALE' },
    { code: 'P011', label: 'DIRECTEUR GENERAL ADJOINT' },
    { code: 'P012', label: 'RESPONSABLE METHODES CONTROLES' },
    { code: 'P013', label: 'Secrétaire Méthodes contrôles' },
    { code: 'P015', label: 'INGENIEUR QUALITE' }
  ];

  rows = [
    { code: 'P001', label: 'DIRECTEUR GENERAL', competences: 7 },
    { code: 'P004', label: 'RESPONSABLE COMMUNICATION', competences: 8 },
    { code: 'P006', label: 'AGENT TECHNIQUE COMMUNICATION', competences: 8 },
    { code: 'P009', label: 'Secrétaire Direction Générale', competences: 11 },
    { code: 'P010', label: 'ASSISTANTE DE DIRECTION GENERALE', competences: 10 },
    { code: 'P011', label: 'DIRECTEUR GENERAL ADJOINT', competences: 7 },
    { code: 'P012', label: 'RESPONSABLE METHODES CONTROLES', competences: 12 },
    { code: 'P013', label: 'Secrétaire Méthodes contrôles', competences: 9 },
    { code: 'P015', label: 'INGENIEUR QUALITE', competences: 11 }
  ];

  selectedPoste: string = '';
  searchTerm: string = '';
  showBulkAddModal = false;
  uploading = false;
  uploadError = '';
  uploadSuccess = false;

  // Configuration du modal d'ajout en masse pour les compétences
  bulkUploadConfig: BulkUploadConfig = {
    title: 'Ajouter compétences en masse',
    fileTypes: ['.xlsx', '.xls', '.csv'],
    templateUrl: '/assets/templates/competences-template.xlsx',
    instructions: 'Assurez-vous que votre fichier respecte le format du modèle téléchargé. <strong>Les colonnes doivent être dans l\'ordre exact</strong> et contenir toutes les informations requises pour les compétences.',
    acceptExtensions: '.xlsx,.xls,.csv'
  };

  constructor(private router: Router, private route: ActivatedRoute) {}

  filteredRows() {
    let filtered = this.rows;
    if (this.selectedPoste) {
      filtered = filtered.filter(r => r.code === this.selectedPoste);
    }
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(r =>
        r.code.toLowerCase().includes(term) ||
        r.label.toLowerCase().includes(term)
      );
    }
    return filtered;
  }

  onFilter() {}
  onReset() {
    this.selectedPoste = '';
    this.searchTerm = '';
  }
  onDownloadModel() {}
  onBulkAdd() {
    this.showBulkAddModal = true;
    this.uploadError = '';
    this.uploadSuccess = false;
  }

  onExport() {}

  onVoir(row: any) {
    this.router.navigate(['../job-skills', row.code], { relativeTo: this.route });
  }

  onFileSelected(file: File): void {
    // Fichier sélectionné via le composant réutilisable
    console.log('Fichier sélectionné:', file.name);
  }

  async onBulkUpload(file: File): Promise<void> {
    this.uploading = true;
    this.uploadError = '';
    this.uploadSuccess = false;
    
    try {
      // Remplacer ce bloc par l'appel réel à un service d'upload
      await new Promise(res => setTimeout(res, 1200)); // Simule l'upload
      this.uploadSuccess = true;
      this.closeBulkAddModal();
      // Afficher un toast ou message de succès si besoin
    } catch (e) {
      this.uploadError = "Erreur lors de l'upload.";
    } finally {
      this.uploading = false;
    }
  }

  closeBulkAddModal() {
    this.showBulkAddModal = false;
    this.uploadError = '';
    this.uploadSuccess = false;
  }
} 