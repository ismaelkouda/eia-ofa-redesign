interface Profil {
  uniqId: string;
  nom: string;
}

export interface User {
  fullName: string;
  firstName: string;
  lastName: string;
  uniqId: string;
  nom: string;
  prenoms: string;
  email: string;
  equipeCode: string;
  contacts?: string;
  dateNaissance: string;
  employeeId: string;
  matricule: string;
  sexe: string;
  status: string;
  statut: string;
  createdAt: string;
  updatedAt: string;
  civilite?: string;
  profilUtilisateur: Profil;
  profile?: string;
  structure?: string;
  role?: string;
}
