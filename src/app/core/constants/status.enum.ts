export enum Status {
  ACTIF = 'actif',
  INCONNU = 'inconnu',
  CLOTURE = 'clôturé',
  ACCEPTE = 'accepté',
  INITIALISE = 'initialized',
  FIXE = 'fixé',
  REVU = 'revu',
  VALIDE = 'validé',
  APPROUVE = 'approuvé',
}

export const StatusInfo: Record<Status, { color: string; label: string }> = {
  [Status.ACTIF]: { color: 'green', label: 'Actif' },
  [Status.CLOTURE]: { color: 'gray', label: 'Clôturé' },
  [Status.ACCEPTE]: { color: '#048C04', label: 'Accepté' },
  [Status.INCONNU]: { color: 'red', label: 'Inconnu' },

  [Status.INITIALISE]: {
    color: '#2d3436',
    label: 'initialized',
  },
  [Status.FIXE]: { color: '#42a5f5', label: 'Fixé' },
  [Status.REVU]: { color: '#5c6bc0', label: 'Revu' },
  [Status.VALIDE]: { color: '#00936e', label: 'Validé' },
  [Status.APPROUVE]: { color: '#673ab7', label: 'Approuvé' },
};
