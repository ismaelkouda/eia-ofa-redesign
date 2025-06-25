export class ObjectivesTableComponent implements OnInit, OnChanges  {
  isExportingPdf = false;

  async togglePdfGenerator() {
    this.isExportingPdf = true;
    // Récupération robuste des infos agent
    let user = await this.storageService.getData('user');
    if (!user && this.employee) {
      user = this.employee;
    }
    const agent = {
      nom: user?.lastName || user?.nom || user?.name || '',
      prenoms: user?.firstName || user?.prenoms || '',
      matricule: user?.matricule || user?.employeeId || '',
      dateEmbauche: user?.hireDate || user?.dateEmbauche || '',
      poste: user?.poste || user?.profile || user?.jobTitle || '',
      direction: user?.direction || user?.department || '',
      structure: user?.structure || user?.unit || '',
      responsable: user?.responsable || user?.managerName || user?.supervisor || '',
      responsableMatricule: user?.responsableMatricule || user?.managerId || user?.supervisorId || ''
    };
    if (this.pdfObjectives.length > 0) {
      try {
        await this.pdfFicheService.generatePdf(agent, this.pdfObjectives);
      } catch (error) {
        console.error('Erreur lors de la génération du PDF:', error);
      }
    } else {
      console.warn('Aucun objectif sélectionné pour la génération PDF');
    }
    this.isExportingPdf = false;
  }
} 