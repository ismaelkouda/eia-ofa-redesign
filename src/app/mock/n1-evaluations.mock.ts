export interface N1Evaluation {
  id: number;
  index?: number;
  matricule: string;
  fullName: string;
  poste: string;
  structure: string;
  categorie: string;
  classification: string;
  statut: 'initialisé' | 'fixé' | 'revu' | 'accepté' | 'validé' | 'approuvé';
  is_planified: boolean;
  date_planification?: string;
  nombre_objectifs: number;
}

export const MOCK_N1_EVALUATIONS: N1Evaluation[] = [
  {
    id: 1,
    matricule: '1506',
    fullName: 'TIEMOKO HONORE',
    poste: 'DETACHE SMB SIEGE',
    structure: 'DRHA',
    categorie: '13C',
    classification: 'IC',
    statut: 'initialisé',
    is_planified: false,
    nombre_objectifs: 7,
  },
  {
    id: 2,
    matricule: '1666',
    fullName: 'KUO SAHIE FRANCOIS',
    poste: 'DETACHE SMB SIEGE',
    structure: 'DRHA',
    categorie: '16C',
    classification: 'IC',
    statut: 'fixé',
    is_planified: true,
    date_planification: '2025-06-01 10:00:00',
    nombre_objectifs: 9,
  },
  {
    id: 3,
    matricule: '1854',
    fullName: 'BROU MARIE AKOSSI',
    poste: 'DETACHE SMB SIEGE',
    structure: 'DRHA',
    categorie: '16A',
    classification: 'IC',
    statut: 'revu',
    is_planified: true,
    date_planification: '2025-06-02 09:00:00',
    nombre_objectifs: 8,
  },
  {
    id: 4,
    matricule: '1867',
    fullName: 'KONE VAMISSA',
    poste: 'DETACHE SMB DEPOT (POMPIER)',
    structure: 'DRHA',
    categorie: '12A',
    classification: 'AM',
    statut: 'accepté',
    is_planified: true,
    date_planification: '2025-06-03 14:30:00',
    nombre_objectifs: 10,
  },
  {
    id: 5,
    matricule: '1909',
    fullName: 'WHO DJAS KANGA ALLOUAN FRANCK',
    poste: 'RESPONSABLE FORMATION',
    structure: 'FORM',
    categorie: '15C',
    classification: 'IC',
    statut: 'validé',
    is_planified: true,
    date_planification: '2025-06-05 11:00:00',
    nombre_objectifs: 6,
  },
  {
    id: 6,
    matricule: '1969',
    fullName: 'TOURE EPSE BERTE KARIDJATOU',
    poste: 'RESPONSABLE POLE VALORISATION CAPITAL HUMAIN',
    structure: 'PVCH',
    categorie: '15C',
    classification: 'IC',
    statut: 'approuvé',
    is_planified: true,
    date_planification: '2025-06-06 16:00:00',
    nombre_objectifs: 9,
  },
  {
    id: 7,
    matricule: '2044',
    fullName: 'FOLQUET MARIA DIANE ANGELLA',
    poste: 'RESPONSABLE POLE GESTION CAPITAL',
    structure: 'PGCH',
    categorie: '15C',
    classification: 'IC',
    statut: 'validé',
    is_planified: false,
    nombre_objectifs: 8,
  },
];
