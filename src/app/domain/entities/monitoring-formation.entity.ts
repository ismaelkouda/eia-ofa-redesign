export class MonitoringFormationEntity { 
    numeroDossier: string;
    typeMouvement?: 'vertical' | 'horizontal';
    matriculeAgentCandidat?: string;
    dateMiseEnFormation?: string;
    dateDebutMiseEnFormation?: string;
    dateFinMiseEnFormation?: string;
    dateValidationAcquis?: string;
    dateHabilitation?: string;
    dateObservation?: string;
    dateDebutObservation?: string;
    dateFinObservation?: string;
    dateTitularisation?: string;
    datePriseDePoste?: string;
    commentaireMiseEnFormation?: string;
    commentaireHabilitation?: string;
    commentaireObservation?: string;
    commentaireTitularisation?: string;
    commentaireValidationAcquis?: string;
    demandeMiseEnFormationFile?: File;
    commentairePriseDePoste?: string;
    lettreMutationFile?: File;
    syntheseEvaluationFile?: File;
    compteRenduComHabilitationFile?: File;
    approbationHabilitationFile?: File;
    suiviProgresObservationFile?: File;
    approbationTitularisationFile?: File;
    validationFormationPriseDePosteFile?: File;

    constructor(data?: Partial<MonitoringFormationEntity>) {
        this.numeroDossier = data?.numeroDossier || '';
        this.typeMouvement = data?.typeMouvement || 'vertical';
        this.matriculeAgentCandidat = data?.matriculeAgentCandidat || '';
        this.dateMiseEnFormation = data?.dateMiseEnFormation || '';
        this.dateFinMiseEnFormation = data?.dateFinMiseEnFormation || '';
        this.dateDebutMiseEnFormation = data?.dateDebutMiseEnFormation || '';
        this.dateValidationAcquis = data?.dateValidationAcquis || '';
        this.dateHabilitation = data?.dateHabilitation || '';
        this.dateObservation = data?.dateObservation || '';
        this.dateTitularisation = data?.dateTitularisation || '';
        this.datePriseDePoste = data?.datePriseDePoste || '';
        this.commentaireMiseEnFormation = data?.commentaireMiseEnFormation || '';
        this.commentaireHabilitation = data?.commentaireHabilitation || '';
        this.commentaireObservation = data?.commentaireObservation || '';
        this.commentaireTitularisation = data?.commentaireTitularisation || '';
        this.demandeMiseEnFormationFile = data?.demandeMiseEnFormationFile;
        this.commentairePriseDePoste = data?.commentairePriseDePoste || '';
        this.lettreMutationFile = data?.lettreMutationFile;
        this.syntheseEvaluationFile = data?.syntheseEvaluationFile;
        this.compteRenduComHabilitationFile = data?.compteRenduComHabilitationFile;
        this.approbationHabilitationFile = data?.approbationHabilitationFile;
        this.suiviProgresObservationFile = data?.suiviProgresObservationFile;
        this.approbationTitularisationFile = data?.approbationTitularisationFile;
        this.validationFormationPriseDePosteFile = data?.validationFormationPriseDePosteFile;
    }
}