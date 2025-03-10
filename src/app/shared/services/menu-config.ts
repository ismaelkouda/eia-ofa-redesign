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
    path: '/dashboard',
    type: "link",
    active: true,
  },
  {
    headTitle1: "GESTION",
  },
  {
    id: 2,
    level: 1,
    title: "Capital Humain Opérateurs",
    icon: "user",
    type: "sub",
    active: false,
    children: [
      { path: '/human-capital-operators/agent-operators', title: 'Agents Opérateurs', type: 'link' },
      { path: '/human-capital-operators/state-effective-co', title: 'Etat Effectifs CO', type: 'link' },
      { path: '/human-capital-operators/downloads', title: 'Téléchargements', type: 'link' }
    ]
  },
  {
    id: 3,
    level: 1,
    title: "Structure Organisationnelle",
    icon: "learning",
    type: "sub",
    active: false,
    children: [
      { path: '/organizational-structure/sectors', title: 'Secteurs', type: 'link' },
      { path: '/organizational-structure/hierarchical-lines', title: 'Lignes Hiérarchiques', type: 'link' },
      { path: '/organizational-structure/assignments', title: 'Affectations', type: 'link' }
    ]
  },
  {
    id: 4,
    level: 1,
    title: "Opérations RH-Opérateur",
    icon: "job-search",
    type: "sub",
    active: false,
    children: [
      { path: '/motivated-operations-rh-op/motivated-requests', title: 'Demandes motivées', type: 'link' },
      { path: '/motivated-operations-rh-op/operator-recruitments', title: 'Entrées Opérateurs', type: 'link' },
      { path: '/motivated-operations-rh-op/operator-movements', title: 'Mouvements Opérateurs', type: 'link' },
      { path: '/motivated-operations-rh-op/operator-outputs', title: 'Sorties Opérateurs', type: 'link' }
    ]
  },
  {
    id: 7,
    level: 1,
    title: "Traitement des besoins",
    icon: "task",
    type: "sub",
    active: false,
    children: [
      { path: '/needs-treatment/waiting-line', title: 'Prise en charge', type: 'link' },
      { path: '/needs-treatment/recruitment', title: 'Recrutements CO', type: 'link' },
      { path: '/needs-treatment/monitoring-treatment', title: 'Suivi des formations', type: 'link' },
      { path: '/needs-treatment/notification-center', title: 'Centre de notifications', type: 'link' }
    ]
  },
  {
    id: 6,
    level: 1,
    title: "Supervision des opérations",
    icon: "project", 
    type: "sub",
    active: false,
    children: [
      { path: '/operations-supervision/co-recruitment-tracking', title: 'Suivi des recrutements CO', type: 'link' },
      { path: '/operations-supervision/co-workforce-tracking', title: 'Suivi des effectifs CO', type: 'link' }
    ]
  },
  {
    id: 10,
    level: 1,
    title: "Reporting SLA",
    icon: "charts", 
    type: "sub",
    active: false,
    children: [
      { path: '/sla-reports/gaps-analysis', title: 'Analyse des gaps', type: 'link' },
      { path: '/sla-reports/projections', title: 'Projections', type: 'link' }
    ]
  },
  {
    headTitle1: "ADMINISTRATION",
  },
  {
    id: 5,
    level: 1,
    title: "Référentiel de Supervision",
    icon: "search",
    type: "sub",
    active: false,
    children: [
      { path: '/reference-supervision/trigger-element', title: 'Éléments déclencheurs', type: 'link' },
      { path: '/reference-supervision/supervision-profiles', title: 'Profils de Supervision', type: 'link' },
      { path: '/reference-supervision/sla-objectives', title: 'Objectifs SLA', type: 'link' }
    ]
  },
  {
    id: 8,
    level: 1,
    title: "Intervenants",
    icon: "widget",
    type: "sub",
    active: false,
    children: [
      { path: '/speakers/exploitation', title: 'Exploitation', type: 'link' },
      { path: '/speakers/pvch', title: 'Pvch', type: 'link' },
      { path: '/speakers/formation', title: 'Formation', type: 'link' },
      { path: '/speakers/infges', title: 'Infges', type: 'link' },
      // { path: '/speakers/teams', title: 'Équipes', type: 'link' },
    ]
  },
  {
    id: 9,
    level: 1,
    title: "Paramètres & Sécurité",
    icon: "icons",
    type: "sub",
    active: false,
    children: [
      { path: '/settings-security/users', title: 'Utilisateurs', type: 'link' },
      // { path: '/settings-security/profiles-authorizations', title: 'Profils Habilitations', type: 'link' },
      { path: '/settings-security/access-logs', title: 'Journal des accès', type: 'link' }
    ]
  }
];
