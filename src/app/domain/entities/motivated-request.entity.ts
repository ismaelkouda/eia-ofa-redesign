export class MotivatedRequestsEntity {
    secteurCodeCible: string | undefined;
    niveauHUniqId: string | undefined;
    posteCodeCible: string | undefined;
    matriculeAgentSortant: string | undefined;
    motif: string | undefined;
    etatCase: string | undefined;
    description: string | undefined;
    justificatifDemandeMotiveeFile: File | undefined;
  
    constructor(data?: Partial<MotivatedRequestsEntity>) {
        this.secteurCodeCible = data?.secteurCodeCible || '';
        this.niveauHUniqId = data?.niveauHUniqId || '';
        this.matriculeAgentSortant = data?.matriculeAgentSortant || '';
        this.motif = data?.motif || '';
        this.etatCase = data?.etatCase || '';
        this.description = data?.description || '';
        this.justificatifDemandeMotiveeFile = data?.justificatifDemandeMotiveeFile;
    }
}