export enum Status {
  ACTIF = 'actif',
  INACTIF = 'inactif',
  INCONNU = 'inconnu',
  CLOTURE = 'clôturé',
  ACCEPTE = 'accepté',

  FIXE = 'fixed',
  PLANIFIE = 'planned',

  INITIALISE = 'initialized',
  SOUMIS = 'submitted',
  TERMINE = 'completed',
  COMPLETE = 'complete',
  REVU = 'reviewed',
  ACCEPTE_OBJECTIF = 'accepted',
  VALIDE = 'validated',
  APPROUVE = 'approved',

  // Statuts pour les campagnes d'exercices
  PENDING = 'pending',
  ACTIVE = 'active',
  CLOSED = 'closed',
  STARTED = 'started',

  // Statuts pour les évaluations EIA
  IN_PROGRESS = 'in_progress',
  IN_PROGRESS_DASH = 'in-progress',
  CANCELLED = 'cancelled',
  WAITING = 'waiting',

  // Appréciations pour les évaluations EIA
  EXCELLENT = 'excellent',
  VERY_GOOD = 'very_good',
  GOOD = 'good',
  AVERAGE = 'average',
  BELOW_AVERAGE = 'below_average',
  NOT_EVALUATED = 'not_evaluated',
  NOT_EVALUATED_ALT = 'not-evaluated',
  
  // Statuts pour OKR
  OUI = 'oui',
  NON = 'non',
}

export const StatusInfo: Record<Status, { color: string; label: string }> = {
  [Status.ACTIF]: { color: 'green', label: 'Actif' },
  [Status.INACTIF]: { color: 'red', label: 'Inactif' },
  [Status.INCONNU]: { color: 'red', label: 'Inconnu' },
  [Status.CLOTURE]: { color: 'gray', label: 'Clôturé' },
  [Status.ACCEPTE]: { color: '#048C04', label: 'Accepté' },

  [Status.INITIALISE]: { color: '#6c757d', label: 'Initialisé' },
  [Status.FIXE]: { color: '#42a5f5', label: 'Fixé' },
  [Status.PLANIFIE]: { color: '#00bcd4', label: 'Planifié' },
  [Status.SOUMIS]: { color: '#ff9800', label: 'Soumis' },
  [Status.TERMINE]: { color: '#28a745', label: 'Effectué' },
  [Status.COMPLETE]: { color: '#28a745', label: 'Effectué' },
  [Status.REVU]: { color: '#5c6bc0', label: 'Revu' },
  [Status.ACCEPTE_OBJECTIF]: { color: '#048C04', label: 'Accepté' },
  [Status.VALIDE]: { color: '#00936e', label: 'Validé' },
  [Status.APPROUVE]: { color: '#673ab7', label: 'Approuvé' },

  // Statuts pour les campagnes d'exercices
  [Status.PENDING]: { color: '#ff9800', label: 'En attente' },
  [Status.ACTIVE]: { color: '#4caf50', label: 'Actif' },
  [Status.CLOSED]: { color: '#f44336', label: 'Clôturé' },
  [Status.STARTED]: { color: '#42a5f5', label: 'En cours' },

  // Statuts pour les évaluations EIA
  [Status.IN_PROGRESS]: { color: '#ff9800', label: 'En cours' },
  [Status.IN_PROGRESS_DASH]: { color: '#ff9800', label: 'En cours' },
  [Status.CANCELLED]: { color: '#f44336', label: 'Annulé' },
  [Status.WAITING]: { color: '#ffc107', label: 'En attente' },

  // Appréciations pour les évaluations EIA
  [Status.EXCELLENT]: { color: '#4caf50', label: 'Excellent' },
  [Status.VERY_GOOD]: { color: '#00bcd4', label: 'Très bien' },
  [Status.GOOD]: { color: '#42a5f5', label: 'Bien' },
  [Status.AVERAGE]: { color: '#ff9800', label: 'Moyen' },
  [Status.BELOW_AVERAGE]: { color: '#f44336', label: 'En dessous de la moyenne' },
  [Status.NOT_EVALUATED]: { color: '#6c757d', label: 'Non évalué' },
  [Status.NOT_EVALUATED_ALT]: { color: '#6c757d', label: 'Non évalué' },
  
  // Statuts pour OKR
  [Status.OUI]: { color: '#4caf50', label: 'Oui' },
  [Status.NON]: { color: '#f44336', label: 'Non' },
};

// === Statuts pour les formations ===
export enum CourseStatus {
  EFFECTUE = 'effectué',
  EN_COURS = 'en_cours',
  PLANIFIE = 'planifié',
  ANNULE = 'annulé',
  EVALUE = 'évalué',
}

export const CourseStatusInfo: Record<CourseStatus, { color: string; label: string }> = {
  [CourseStatus.EFFECTUE]: { color: '#00936e', label: 'Effectué' },
  [CourseStatus.EN_COURS]: { color: '#42a5f5', label: 'En cours' },
  [CourseStatus.PLANIFIE]: { color: '#00bcd4', label: 'Planifié' },
  [CourseStatus.ANNULE]: { color: '#f44336', label: 'Annulé' },
  [CourseStatus.EVALUE]: { color: '#673ab7', label: 'Évalué' },
};

// === Statuts pour les formations de compétences ===
export enum CompetenceFormationStatus {
  INITIALIZED = 'initialized',
  NOT_INITIALIZED = 'not-initialized',
}

export const CompetenceFormationStatusInfo: Record<CompetenceFormationStatus, { color: string; label: string }> = {
  [CompetenceFormationStatus.INITIALIZED]: { color: '#17a2b8', label: 'Initié' },
  [CompetenceFormationStatus.NOT_INITIALIZED]: { color: '#ff9800', label: 'Non-initié' },
};
