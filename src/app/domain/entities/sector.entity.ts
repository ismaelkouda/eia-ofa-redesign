import { AgentOperator } from "@presenter/pages/admin/management/human-capital-operators/agent-operators/data-access/interfaces/agent-operator";

export class SectorEntity {
    structureCode: string;
    code: string;
    nom: string;
    description: string;
    matriculeResponsable: string;
    contactsResponsable?: string;
    emailResponsable?: string;
    prenomsResponsable?: string;
    nomResponsable?: string;
    responsable?: AgentOperator;
    email?: string;
    posteTelephonique: string;
    photoSalleControle?: File;
    photoExterieureUnite?: File;
    photoInterieureUnite?: File;
    schemaFlux?: File;
  
    constructor(data?: Partial<SectorEntity>) {
        this.structureCode = data?.structureCode || '';
        this.code = data?.code || '';
        this.nom = data?.nom || '';
        this.description = data?.description || '';
        this.matriculeResponsable = data?.matriculeResponsable || '';
        this.nomResponsable = data?.nomResponsable || '';
        this.prenomsResponsable = data?.prenomsResponsable || '';
        this.emailResponsable = data?.emailResponsable || '';
        this.contactsResponsable = data?.contactsResponsable || '';
        this.responsable = data?.responsable;
        this.email = data?.email || '';
        this.posteTelephonique = data?.posteTelephonique || '';
        this.photoSalleControle = data?.photoSalleControle;
        this.photoExterieureUnite = data?.photoExterieureUnite;
        this.photoInterieureUnite = data?.photoInterieureUnite;
        this.schemaFlux = data?.schemaFlux;
    }
}
