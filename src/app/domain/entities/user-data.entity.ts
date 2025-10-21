interface Profil {
  nom: string;
  uniqId: string;
}

export class UserDataEntity {
  id?: string;
  email?: string;
  firstName: string;
  lastName: string;
  sexe: string;
  civilite: string;
  contact: string;
  contacts?: string;
  structure?: string;
  dateNaissance: string;
  employeeId: string;
  uniqId: string;
  profilUtilisateur?: Profil;
  equipeCode: number;
  role: string;
  profile?: string;

  constructor(data?: Partial<UserDataEntity>) {
    this.id = data?.id;
    this.email = data?.email;
    this.structure = data?.structure;
    this.profilUtilisateur = data?.profilUtilisateur;
    this.contact = data?.contact || '';
    this.contacts = data?.contacts || '';
    this.civilite = data?.civilite || '';
    this.equipeCode = data?.equipeCode || 0;
    this.sexe = data?.sexe || '';
    this.dateNaissance = data?.dateNaissance || '';
    this.uniqId = data?.uniqId || '';
    this.role = data?.role || '';
    this.profile = data?.profile || '';
  }
}
