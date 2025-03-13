interface Profil {
    uniqId: string;
    nom: string;
}

export interface User {
    fullName: string;
    nom: string;
    prenoms: string;
    email: string;
    equipeCode: string;
    contacts?: string;
    dateNaissance: string;
    matricule: string;
    sexe: string;
    statut: string;
    createdAt: string;
    updatedAt: string;
    civilite?: string;
    profilUtilisateur: Profil
    structure?: string;
    role?: string;
}