export class OperatorRecruitmentEntity {
    secteurCode: string;
    niveauHUniqId: string;
    posteCode: string;
    justificatif: string;
    description: string;
    civilite: string;
    matricule: string;
    nom: string;
    prenoms: string;
    email: string;
    dateNaissance: string;
    sexe: string;
    classification: string;
    typeContrat: string;
    datePriseDePoste: string;
    dateEmbauche: string;
    profilSupervisionUniqId: string;
    categorieProCode?: string;

    constructor(data?: Partial<OperatorRecruitmentEntity>) {
        this.secteurCode = data?.secteurCode || '';
        this.niveauHUniqId = data?.niveauHUniqId || '';
        this.description = data?.description || '';
        this.justificatif = data?.justificatif || '';
        this.description = data?.description || '';
        this.civilite = data?.civilite || '';
        this.matricule = data?.matricule || '';
        this.nom = data?.nom || '';
        this.prenoms = data?.prenoms || '';
        this.email = data?.email || '';
        this.dateNaissance = data?.dateNaissance || '';
        this.dateEmbauche = data?.dateEmbauche || '';
        this.datePriseDePoste = data?.datePriseDePoste || '';
        this.typeContrat = data?.typeContrat || '';
        this.classification = data?.classification || '';
        this.profilSupervisionUniqId = data?.profilSupervisionUniqId || '';
        this.sexe = data?.sexe || '';
        this.categorieProCode = data?.categorieProCode || '';
    }
}