export interface DashboardStatistics {
  id: number;
  libelle: string;
  slug: string;
  statut: string;
  is_active: boolean;
  date_debut: string;
  date_fin: string;
  annee: string;
  nombre_fiche: number;
  planifier: number;
  effectuer: number;
  accepter: number;
  valider: number;
  approuver: number;
  nb_n_moins_un: number;
  nb_n_moins_deux: number;
  taux: number;
}
