interface Agent {
    matricule: string,
    nom: string,
    prenoms: string
}

export interface History {
    module: string,
    initiePar: Agent,
    adresseIP: string,
    agentUtilise: string,
    typeAction: string,
    action: string,
    createdAt?: string,
    source?: string,
    data: any[],
    idModel?: string
    typeModel?: string
}