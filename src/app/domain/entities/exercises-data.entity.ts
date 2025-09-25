export class ExercisesDataEntity {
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
  equipeCode: number;
  role: string;
  directionCode?: string;
  employeeId?: string;
  fullName?: string;
  organizationalEntityCode?: string;

  constructor(data?: Partial<ExercisesDataEntity>) {
    this.id = data?.id;
    this.email = data?.email;
    this.structure = data?.structure;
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
    this.directionCode = data?.directionCode || '';
    this.employeeId = data?.employeeId || '';
    this.fullName = data?.fullName || '';
    this.organizationalEntityCode = data?.organizationalEntityCode || '';
  }
}
