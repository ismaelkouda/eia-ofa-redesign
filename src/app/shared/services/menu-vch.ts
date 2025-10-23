import { Menu } from './navmenu.service';

export const MENUVCH: Menu[] = [
  {
    id: 1,
    level: 1,
    title: "Tableau de bord",
    icon: "home",
    path: '/statistics',
    type: "link",
    active: true,
  },
  {
    headTitle1: "MODULES ADMINISTRATIFS",
  },
  {
    id: 2,
    level: 1,
    title: "Référentiel Agents / Capital Humain",
    icon: "users",
    type: "sub",
    active: false,
    children: [
      { path: '/agent-repository/agents', title: 'Agents', type: 'link' },
      { path: '/agent-repository/agents-entities', title: 'Lien Agents–Entités', type: 'link' }
    ]
  },
  {
    id: 3,
    level: 1,
    title: "Reporting",
    icon: "bar-chart-2",
    type: "sub",
    active: false,
    children: [
      { path: '/reporting/campaign-execution', title: 'Suivi exécution par rapport aux campagnes', type: 'link' },
      { path: '/reporting/objectives-declination', title: 'Niveau de déclinaison des objectifs', type: 'link' },
      { path: '/reporting/contributive', title: 'Reporting Contributif (EIA/API)', type: 'link' },
      { path: '/reporting/execution', title: 'Reporting Exécution', type: 'link' },
      { path: '/reporting/reminders', title: 'Suivi de relances', type: 'link' },
      { path: '/extractions', title: 'Extraction', type: 'link' }
    ]
  },
  {
    id: 4,
    level: 1,
    title: "Référentiel Campagne",
    icon: "calendar",
    type: "sub",
    active: false,
    children: [
      { path: '/campaign/exercises', title: 'Exercices', type: 'link' }
    ]
  },
  {
    id: 5,
    level: 1,
    title: "Postes & Compétences",
    icon: "briefcase",
    type: "sub",
    active: false,
    children: [
      { path: '/positions/create', title: 'Création de postes', type: 'link' },
      { path: '/positions/skills-assignment', title: 'Affecter compétences aux postes', type: 'link' },
      { path: '/skills/create', title: 'Création de compétences', type: 'link' },
      // { path: '/positions/entity-assignment', title: 'Affecter postes aux entités', type: 'link' }
    ]
  },
  {
    id: 6,
    level: 1,
    title: "Entités Organisationnelles",
    icon: "sitemap",
    type: "sub",
    active: false,
    children: [
      { path: '/entities/list', title: 'Liste', type: 'link' },
      // { path: '/entities/hierarchy', title: 'Liens hiérarchiques', type: 'link' },
      // { path: '/entities/position-links', title: 'Liens postes–unités', type: 'link' },
      { path: '/entities/org-chart', title: 'Organigramme', type: 'link' }
    ]
  },
  {
    id: 7,
    level: 1,
    title: "Gestion des Objectifs",
    icon: "sitemap",
    type: "sub",
    active: false,
    children: [
      { path: '/management-goals/work-shop', title: 'Work Shop', type: 'link' },
      { path: '/management-goals/direction', title: 'Direction', type: 'link' },
      { path: '/management-goals/agent', title: 'Agent', type: 'link' },
    ]
  },
  {
    id: 8,
    level: 1,
    title: "Paramètres & Sécurité",
    icon: "settings",
    type: "sub",
    active: false,
    children: [
      { path: '/security/users', title: 'Utilisateurs', type: 'link' },
      { path: '/security/profiles', title: 'Profils & Habilitations', type: 'link' },
      { path: '/security/access-log', title: 'Journal des accès', type: 'link' }
    ]
  }
];