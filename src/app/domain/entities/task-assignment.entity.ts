export class TaskAssignmentEntity {
    numeroDossier: string;
    matriculeAgentRecrute: string | number;
    dateRecrutement: string;
    commentaireRecrutement: string;
    justificatifRecrutementFile?: File;
}