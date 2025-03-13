import { Menu } from './navmenu.service';

export const MENUITEMS: Menu[] = [
  {
    headTitle1: "VUE GENERALE",
  },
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
    headTitle1: "GESTION",
  },
  {
    id: 2,
    level: 1,
    title: "Structure Organisationnelle",
    icon: "project",
    type: "link",
    path: '/organizational-structure',
    active: false,
  },
  {
    id: 3,
    level: 1,
    title: "Referentiel de competences",
    icon: "board",
    type: "link",
    path: '/skills-referential',
    active: false
  },
  {
    id: 4,
    level: 1,
    title: "Réferentiel d'évaluations",
    icon: "widget",
    type: "sub",
    active: false,
    children: [
      { path: '/assessment-referential/levels', title: 'Niveaux', type: 'link' },
      { path: '/assessment-referential/appreciation', title: 'Appreciation', type: 'link' },
      { path: '/assessment-referential/grid', title: 'Grille Evaluations', type: 'link' }
    ]
  },
  {
    id: 5,
    level: 1,
    title: "Capital Humain",
    icon: "user",
    type: "sub",
    active: false,
    children: [
      { path: '/human-capital/agents', title: 'Liste Agent', type: 'link' },
      { path: '/human-capital/movements', title: 'Mouvement RH', type: 'link' },
      { path: '/human-capital/recruitment', title: 'Recrutement RH', type: 'link' },
      { path: '/human-capital/exit', title: 'Sortie RH', type: 'link' }
    ]
  },
  {
    id: 6,
    level: 1,
    title: "Gestion Campagne",
    icon: "calendar",
    type: "sub",
    active: false,
    children: [
      { path: '/campaign/objectives', title: 'Contrat objectifs', type: 'link' },
      { path: '/campaign/mid-year', title: 'Evaluation Mi-Parcours', type: 'link' },
      { path: '/campaign/annual', title: 'Evaluation Annuelle', type: 'link' }
    ]
  },
  {
    id: 7,
    level: 1,
    title: "Contrat",
    icon: "task",
    type: "sub",
    active: false,
    children: [
      { path: '/contract/eia', title: 'Contrat EIA', type: 'link' },
      { path: '/contract/api', title: 'Contrat API', type: 'link' }
    ]
  },
  {
    id: 8,
    level: 1,
    title: "Evaluation",
    icon: "file",
    type: "sub",
    active: false,
    children: [
      { path: '/evaluation/eia', title: 'Evaluation EIA', type: 'link' },
      { path: '/evaluation/api', title: 'Evaluation API', type: 'link' }
    ]
  },
  {
    id: 9,
    level: 1,
    title: "OFA",
    icon: "editors",
    type: "sub",
    active: false,
    children: [
      { path: '/ofa/proposition', title: 'Proposition', type: 'link' },
      { path: '/ofa/analysis', title: 'Analyse', type: 'link' }
    ]
  },
  {
    headTitle1: "ADMINISTRATION",
  },
  {
    id: 10,
    level: 1,
    title: "Paramètres & Sécurité",
    icon: "icons",
    type: "sub",
    active: false,
    children: [
      { path: '/settings-security/users', title: 'Utilisateurs', type: 'link' },
      { path: '/settings-security/access-logs', title: 'Journal des accès', type: 'link' }
    ]
  }
];