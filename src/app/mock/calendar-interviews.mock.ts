export interface InterviewEvent {
  id: string;
  date: Date;
  time: string;
  employee: {
    matricule: string;
    fullName: string;
    poste: string;
    structure: string;
  };
  type: 'entretien_annuel' | 'suivi_objectifs' | 'evaluation_mi_parcours';
  status: 'planifie' | 'confirme' | 'reporte' | 'annule';
  location?: string;
  notes?: string;
}

export const MOCK_CALENDAR_INTERVIEWS: InterviewEvent[] = [
  {
    id: '1',
    date: new Date(2025, 4, 24), // 24 Mai 2025
    time: '09:00',
    employee: {
      matricule: 'EMP001',
      fullName: 'KOUAME Jean Baptiste',
      poste: 'RESPONSABLE FORMATION',
      structure: 'DRHA',
    },
    type: 'entretien_annuel',
    status: 'planifie',
    location: 'Bureau 201',
    notes: 'Entretien annuel 2025 - Performance exceptionnelle',
  },
  {
    id: '2',
    date: new Date(2025, 4, 24), // 24 Mai 2025
    time: '14:30',
    employee: {
      matricule: 'EMP002',
      fullName: 'TRAORE Marie Ange',
      poste: 'DETACHE SMB SIEGE',
      structure: 'FORM',
    },
    type: 'suivi_objectifs',
    status: 'planifie',
    location: 'Salle de réunion A',
    notes: 'Suivi des objectifs Q2 - Révision des indicateurs',
  },
  {
    id: '3',
    date: new Date(2025, 4, 26), // 26 Mai 2025
    time: '10:15',
    employee: {
      matricule: 'EMP003',
      fullName: 'YAO Kouadio Pierre',
      poste: 'ANALYSTE RH',
      structure: 'PGCH',
    },
    type: 'evaluation_mi_parcours',
    status: 'planifie',
    location: 'Bureau 105',
    notes: 'Évaluation à mi-parcours - Très bon développement',
  },
  {
    id: '4',
    date: new Date(2025, 4, 27), // 27 Mai 2025
    time: '08:30',
    employee: {
      matricule: 'EMP004',
      fullName: 'KONE Fatou Aicha',
      poste: 'GESTIONNAIRE PAIE',
      structure: 'DRHA',
    },
    type: 'entretien_annuel',
    status: 'planifie',
    location: 'Bureau 301',
    notes: 'Premier entretien annuel - Intégration réussie',
  },
  {
    id: '5',
    date: new Date(2025, 4, 27), // 27 Mai 2025
    time: '15:00',
    employee: {
      matricule: 'EMP005',
      fullName: 'DIALLO Mamadou Saliou',
      poste: 'CHEF DE SERVICE PAIE',
      structure: 'DRHA',
    },
    type: 'suivi_objectifs',
    status: 'planifie',
    location: 'Bureau 402',
    notes: 'Reporté à cause de mission - À reprogrammer',
  },
  {
    id: '6',
    date: new Date(2025, 4, 28), // 28 Mai 2025
    time: '09:45',
    employee: {
      matricule: 'EMP006',
      fullName: 'OUATTARA Aminata',
      poste: 'FORMATRICE SENIOR',
      structure: 'FORM',
    },
    type: 'entretien_annuel',
    status: 'planifie',
    location: 'Salle de formation 1',
    notes: 'Entretien annuel - Évaluation des compétences pédagogiques',
  },
  {
    id: '7',
    date: new Date(2025, 4, 29), // 29 Mai 2025
    time: '11:30',
    employee: {
      matricule: 'EMP007',
      fullName: 'BAMBA Seydou',
      poste: 'COORDINATEUR PROJET',
      structure: 'PGCH',
    },
    type: 'evaluation_mi_parcours',
    status: 'planifie',
    location: 'Bureau 205',
    notes: 'Évaluation mi-parcours - Projet stratégique en cours',
  },
  {
    id: '8',
    date: new Date(2025, 4, 30), // 30 Mai 2025
    time: '14:00',
    employee: {
      matricule: 'EMP008',
      fullName: 'COULIBALY Mariam',
      poste: 'ASSISTANTE RH',
      structure: 'DRHA',
    },
    type: 'suivi_objectifs',
    status: 'planifie',
    location: 'Bureau 103',
    notes: 'Suivi objectifs - Focus sur la digitalisation',
  },
  {
    id: '9',
    date: new Date(2025, 5, 2), // 2 Juin 2025
    time: '10:00',
    employee: {
      matricule: 'EMP009',
      fullName: 'TOURE Abdoulaye',
      poste: 'RESPONSABLE RECRUTEMENT',
      structure: 'DRHA',
    },
    type: 'entretien_annuel',
    status: 'planifie',
    location: 'Bureau 304',
    notes: 'Entretien annuel - Bilan des recrutements 2024-2025',
  },
  {
    id: '10',
    date: new Date(2025, 5, 3), // 3 Juin 2025
    time: '16:30',
    employee: {
      matricule: 'EMP010',
      fullName: 'SANGARE Adja Fatoumata',
      poste: 'CHARGEE DE COMMUNICATION',
      structure: 'FORM',
    },
    type: 'suivi_objectifs',
    status: 'planifie',
    location: 'Bureau 208',
    notes: 'Annulé - Congé maternité',
  },
  {
    id: '11',
    date: new Date(2025, 5, 4), // 4 Juin 2025
    time: '08:00',
    employee: {
      matricule: 'EMP011',
      fullName: "KOFFI N'Goran Emmanuel",
      poste: 'CONTROLEUR DE GESTION',
      structure: 'PGCH',
    },
    type: 'evaluation_mi_parcours',
    status: 'planifie',
    location: 'Bureau 401',
    notes: 'Évaluation mi-parcours - Analyse des performances budgétaires',
  },
  {
    id: '12',
    date: new Date(2025, 5, 5), // 5 Juin 2025
    time: '13:15',
    employee: {
      matricule: 'EMP012',
      fullName: 'DIABATE Salimata',
      poste: 'SPECIALISTE DEVELOPPEMENT',
      structure: 'FORM',
    },
    type: 'entretien_annuel',
    status: 'planifie',
    location: 'Salle de réunion B',
    notes: 'Entretien annuel - Évolution de carrière et formation',
  },
  {
    id: '13',
    date: new Date(2025, 5, 6), // 6 Juin 2025
    time: '09:30',
    employee: {
      matricule: 'EMP013',
      fullName: 'KEITA Mohamed Lamine',
      poste: 'AUDITEUR INTERNE',
      structure: 'PGCH',
    },
    type: 'suivi_objectifs',
    status: 'planifie',
    location: 'Bureau 501',
    notes: "Reporté - Mission d'audit en cours",
  },
  {
    id: '14',
    date: new Date(2025, 5, 9), // 9 Juin 2025
    time: '15:45',
    employee: {
      matricule: 'EMP014',
      fullName: 'ASSANI Khadija Bintou',
      poste: 'COORDINATRICE QUALITE',
      structure: 'PGCH',
    },
    type: 'evaluation_mi_parcours',
    status: 'planifie',
    location: 'Bureau 302',
    notes: 'Évaluation mi-parcours - Certification ISO en cours',
  },
  {
    id: '15',
    date: new Date(2025, 5, 10), // 10 Juin 2025
    time: '11:00',
    employee: {
      matricule: 'EMP015',
      fullName: 'DEMBELE Bakary',
      poste: 'TECHNICIEN INFORMATIQUE',
      structure: 'DRHA',
    },
    type: 'entretien_annuel',
    status: 'planifie',
    location: 'Salle informatique',
    notes: 'Entretien annuel - Modernisation du parc informatique',
  },
  {
    id: '16',
    date: new Date(2025, 5, 11), // 11 Juin 2025
    time: '14:30',
    employee: {
      matricule: 'EMP016',
      fullName: 'FOFANA Awa',
      poste: "JURISTE D'ENTREPRISE",
      structure: 'PGCH',
    },
    type: 'suivi_objectifs',
    status: 'planifie',
    location: 'Bureau juridique',
    notes: 'Suivi objectifs - Veille réglementaire et conformité',
  },
  {
    id: '17',
    date: new Date(2025, 5, 12), // 12 Juin 2025
    time: '10:30',
    employee: {
      matricule: 'EMP017',
      fullName: 'GBAGBO Yves Patrick',
      poste: 'CHEF COMPTABLE',
      structure: 'PGCH',
    },
    type: 'evaluation_mi_parcours',
    status: 'planifie',
    location: 'Bureau comptabilité',
    notes: 'Évaluation mi-parcours - Clôture semestrielle',
  },
  {
    id: '18',
    date: new Date(2025, 5, 13), // 13 Juin 2025
    time: '16:00',
    employee: {
      matricule: 'EMP018',
      fullName: 'KONE Djénèba',
      poste: 'RESPONSABLE LOGISTIQUE',
      structure: 'FORM',
    },
    type: 'entretien_annuel',
    status: 'planifie',
    location: 'Bureau logistique',
    notes: 'Entretien annuel - Optimisation des processus logistiques',
  },
];
