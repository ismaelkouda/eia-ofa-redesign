interface Profil {
  nom: string,
  uniqId: string,
}


export class UserDataEntity {
  id?: string;
  email?: string;
  nom: string;
  sexe: string;
  civilite: string;
  contact: string;
  contacts?: string;
  structure?: string;
  prenoms: string;
  dateNaissance: string;
  matricule: string;
  profilUtilisateurUniqId: string;
  profilUtilisateur?: Profil;
  equipeCode: number;
  role: string;
  
    constructor(data?: Partial<UserDataEntity>) {
        this.id = data?.id;
        this.email = data?.email;
        this.structure = data?.structure;
        this.profilUtilisateur = data?.profilUtilisateur;
        this.nom = data?.nom || '';
        this.prenoms = data?.prenoms || '';
        this.contact = data?.contact || '';
        this.contacts = data?.contacts || '';
        this.civilite = data?.civilite || '';
        this.equipeCode = data?.equipeCode || 0;
        this.sexe = data?.sexe || '';
        this.dateNaissance = data?.dateNaissance || '';
        this.profilUtilisateurUniqId = data?.profilUtilisateurUniqId || '';
        this.matricule = data?.matricule || '';
        this.role = data?.role || '';
    }
}
  