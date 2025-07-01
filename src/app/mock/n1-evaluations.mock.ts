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

export interface EiaEvaluation {
  id: number;
  index?: number;
  employeeId: string;
  fullName: string;
  positionString: string;
  orgEntity: {
    fullName: string;
  };
  totalGoals: number;
  status: 'initialized' | 'submitted' | 'completed' | 'accepted' | 'validated' | 'approved';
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

export const MOCK_EIA_EVALUATIONS: EiaEvaluation[] = [
  {
    id: 1,
    employeeId: '1506',
    fullName: 'TIEMOKO HONORE',
    positionString: 'DETACHE SMB SIEGE',
    orgEntity: { fullName: 'DRHA' },
    totalGoals: 7,
    status: 'initialized',
  },
  {
    id: 2,
    employeeId: '1666',
    fullName: 'KUO SAHIE FRANCOIS',
    positionString: 'DETACHE SMB SIEGE',
    orgEntity: { fullName: 'DRHA' },
    totalGoals: 9,
    status: 'submitted',
  },
  {
    id: 3,
    employeeId: '1854',
    fullName: 'BROU MARIE AKOSSI',
    positionString: 'DETACHE SMB SIEGE',
    orgEntity: { fullName: 'DRHA' },
    totalGoals: 8,
    status: 'completed',
  },
  {
    id: 4,
    employeeId: '1867',
    fullName: 'KONE VAMISSA',
    positionString: 'DETACHE SMB DEPOT (POMPIER)',
    orgEntity: { fullName: 'DRHA' },
    totalGoals: 10,
    status: 'accepted',
  },
  {
    id: 5,
    employeeId: '1909',
    fullName: 'WHO DJAS KANGA ALLOUAN FRANCK',
    positionString: 'RESPONSABLE FORMATION',
    orgEntity: { fullName: 'FORM' },
    totalGoals: 6,
    status: 'validated',
  },
  {
    id: 6,
    employeeId: '1969',
    fullName: 'TOURE EPSE BERTE KARIDJATOU',
    positionString: 'RESPONSABLE POLE VALORISATION CAPITAL HUMAIN',
    orgEntity: { fullName: 'PVCH' },
    totalGoals: 9,
    status: 'approved',
  },
  {
    id: 7,
    employeeId: '2044',
    fullName: 'FOLQUET MARIA DIANE ANGELLA',
    positionString: 'RESPONSABLE POLE GESTION CAPITAL',
    orgEntity: { fullName: 'PGCH' },
    totalGoals: 8,
    status: 'validated',
  },
];

export const MOCK_EIA_STATISTICS = {
  total: 7,
  totalPercent: 100,
  totalCompleted: 3,
  totalCompletedPercent: 42.86,
  totalAccepted: 1,
  totalAcceptedPercent: 14.29,
  totalValidated: 2,
  totalValidatedPercent: 28.57,
  totalApproved: 1,
  totalApprovedPercent: 14.29,
};
