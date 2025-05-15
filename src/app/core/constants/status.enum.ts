export enum Status {
  ACTIF = 'actif',
  INCONNU = 'inconnu',
  CLOTURE = 'clôturé',
  ACCEPTE = 'accepté',
}

export const StatusInfo: Record<Status, { color: string; label: string }> = {
  [Status.ACTIF]: { color: 'green', label: 'Actif' },
  [Status.CLOTURE]: { color: 'gray', label: 'Clôturé' },
  [Status.ACCEPTE]: { color: 'blue', label: 'Accepté' },
  [Status.INCONNU]: { color: 'red', label: 'Inconnu' },
};

