export class AgentOperatorEntity {
    id?: number;
    nom: string;
    prenoms: string;
    secteur: string;
    poste: string;
    matricule: string;
    statut: string;
    contacts?: string;
    dateEmbauche?: string;
    typeContrat?: string;
    dateEntreeSurQuart?: string;
    dateNaissance?: string;
    classification?: string;
    civilite?: string;
    categorieProCode?: string;
  
    constructor(data?: Partial<AgentOperatorEntity>) {
        this.id = data?.id;
        this.nom = data?.nom || '';
        this.prenoms = data?.prenoms || '';
        this.secteur = data?.secteur || '';
        this.poste = data?.poste || '';
        this.matricule = data?.matricule || '';
        this.statut = data?.statut || '';
        this.contacts = data?.contacts || '';
        this.dateEmbauche = data?.dateEmbauche || '';
        this.typeContrat = data?.typeContrat || '';
        this.dateEntreeSurQuart = data?.dateEntreeSurQuart || '';
        this.dateNaissance = data?.dateNaissance || '';
        this.civilite = data?.civilite || '';
        this.classification = data?.classification || '';
        this.categorieProCode = data?.categorieProCode || '';
    }
}