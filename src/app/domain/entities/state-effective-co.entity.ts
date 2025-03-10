export class StateEffectiveCoEntity {
    nom: string;
    prenom: string;
    declencheur: string;
    declenchement: string;
    codeDeclenchement: string;
    statut: string;
    dateStatut: string;
    matricule: string;
    secteur: string;
    poste: string;
    categorie: string;
  
    constructor(data?: Partial<StateEffectiveCoEntity>) {
        this.nom = data?.nom || '';
        this.prenom = data?.prenom || '';
        this.declencheur = data?.declencheur || '';
        this.declenchement = data?.declenchement || '';
        this.codeDeclenchement = data?.codeDeclenchement || '';
        this.statut = data?.statut || '';
        this.dateStatut = data?.dateStatut || '';
        this.matricule = data?.matricule || '';
        this.secteur = data?.secteur || '';
        this.poste = data?.poste || '';
        this.categorie = data?.categorie || '';
    }
}