import { Status } from '@core/constants/status.enum';

export interface Objectif {
  id: number;
  reference: string;
  description: string;
  cible: string;
  indicateur: string;
  date: string;
  statut: Status;
}

export const MOCK_OBJECTIFS: Objectif[] = [
  {
    id: 1,
    reference: 'RP1',
    description: 'Visiter au moins 15 PDVs par coordinateur chaque semaine',
    cible: '15 visites hebdomadaires',
    indicateur: 'Nombre de visites réalisées',
    date: '2025-05-20 10:00:00',
    statut: Status.INITIALISE,
  },
  {
    id: 2,
    reference: 'RP2',
    description: 'Mise en place de plans de grattage sur les PDVs actifs',
    cible: '100% des PDVs actifs avec grattage',
    indicateur: 'Taux de couverture grattage',
    date: '2025-05-18 09:30:00',
    statut: Status.FIXE,
  },
  {
    id: 3,
    reference: 'RP3',
    description: 'Maintenir un stock moyen de 1.5 jours sur chaque PDV',
    cible: 'Stock > 1.5 jours',
    indicateur: 'Stock moyen par point de vente',
    date: '2025-05-17 14:45:00',
    statut: Status.REVU,
  },
  {
    id: 4,
    reference: 'RP1',
    description: 'Activer 90% des PDVs chaque mois',
    cible: '90% de PDVs actifs',
    indicateur: '% de PDVs actifs',
    date: '2025-05-15 11:15:00',
    statut: Status.ACCEPTE,
  },
  {
    id: 5,
    reference: 'RP4',
    description: 'S’assurer de la disponibilité produit 100% du temps',
    cible: 'Pas de rupture constatée',
    indicateur: 'Taux de rupture de stock',
    date: '2025-05-16 16:00:00',
    statut: Status.VALIDE,
  },
  {
    id: 6,
    reference: 'RP5',
    description: 'Recruter 50 nouveaux PDVs d’ici fin trimestre',
    cible: '50 nouveaux PDVs',
    indicateur: 'Nombre de recrutements validés',
    date: '2025-05-14 08:00:00',
    statut: Status.APPROUVE,
  },
  {
    id: 7,
    reference: 'RP6',
    description: 'Former les agents sur le nouveau module de vente',
    cible: '100% des agents formés',
    indicateur: 'Nombre d’agents formés / total',
    date: '2025-05-13 15:30:00',
    statut: Status.INITIALISE,
  },
  {
    id: 8,
    reference: 'RP7',
    description: 'Atteindre un taux de satisfaction client > 80%',
    cible: '> 80%',
    indicateur: 'Résultats enquête satisfaction',
    date: '2025-05-10 13:00:00',
    statut: Status.FIXE,
  },
  {
    id: 9,
    reference: 'RP8',
    description: 'Mettre en place un suivi automatisé des ventes',
    cible: 'Système de reporting en place',
    indicateur: 'Rapports générés hebdomadairement',
    date: '2025-05-09 17:15:00',
    statut: Status.REVU,
  },
  {
    id: 10,
    reference: 'RP9',
    description: 'Réduire le délai de traitement des commandes à 24h',
    cible: 'Traitement < 24h',
    indicateur: 'Temps moyen de traitement',
    date: '2025-05-08 09:45:00',
    statut: Status.ACCEPTE,
  },
];
