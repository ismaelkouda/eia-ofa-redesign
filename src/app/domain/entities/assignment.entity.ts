export class AssignmentEntity {
    niveauHUniqId?: string;
    code?: string;
    matriculeAgents: string[];
    matriculeIntervenants?: string[];
    datePriseDePoste?: string;
  
    constructor(data?: Partial<AssignmentEntity>) {
        this.niveauHUniqId = data?.niveauHUniqId || '';
        this.code = data?.code || '';
        this.matriculeAgents = data?.matriculeAgents || [];
        this.matriculeIntervenants = data?.matriculeIntervenants || [];
        this.datePriseDePoste = data?.datePriseDePoste;
    }
}