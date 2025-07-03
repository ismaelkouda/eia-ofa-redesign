import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-job-skills',
  templateUrl: './job-skills.component.html',
  styleUrls: ['./job-skills.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, DropdownModule]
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
  bulkFile: File | null = null;
  uploading = false;
  uploadError = '';
  uploadSuccess = false;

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
    this.bulkFile = null;
    this.uploadError = '';
    this.uploadSuccess = false;
  }
  onExport() {}
  onVoir(row: any) {
    this.router.navigate(['../job-skills', row.code], { relativeTo: this.route });
  }

  onBulkFileChange(event: any) {
    const file = event.target.files && event.target.files[0];
    this.bulkFile = file ? file : null;
    this.uploadError = '';
    this.uploadSuccess = false;
  }

  async onBulkUpload() {
    if (!this.bulkFile) return;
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
    this.bulkFile = null;
    this.uploadError = '';
    this.uploadSuccess = false;
  }
} 