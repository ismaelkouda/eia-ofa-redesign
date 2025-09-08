import { Menu } from './navmenu.service';

export const MENUAGENT: Menu[] = [
  {
    id: 0,
    level: 1,
    title: 'Tableau de bord',
    icon: 'home',
    path: '/statistics',
    type: 'link',
    active: true,
  },
  {
    headTitle1: 'EXERCICE EN COURS',
  },
  {
    id: 1,
    level: 1,
    title: 'Déclinaison API',
    icon: 'calendar',
    type: 'sub',
    active: false,
    children: [
      { path: '/api-variations/sir-objectives', title: 'Objectifs SIR 2025', type: 'link' },
      { path: '/api-variations/employee/me', title: 'Moi', type: 'link' },
      { path: '/api-variations/employee/n1', title: 'Mes N-1', type: 'link' },
      { path: '/api-variations/employee/n2', title: 'Mes N-2', type: 'link' },
      {
        path: '/api-variations/employee/all-my-collaborators',
        title: 'Tous mes collaborateurs',
        type: 'link',
      },
    ],
  },
  {
    id: 1,
    level: 1,
    title: 'Suivi des réalisations',
    icon: 'bar-chart-2',
    type: 'sub',
    active: false,
    children: [
      { path: '/monitoring-achievements/overview', title: 'Vue d\'ensemble', type: 'link' },
      { path: '/monitoring-achievements/q1', title: 'Réalisations Q1', type: 'link' },
      { path: '/monitoring-achievements/q2', title: 'Réalisations Q2', type: 'link' },
      { path: '/monitoring-achievements/q3', title: 'Réalisations Q3', type: 'link' },
      { path: '/monitoring-achievements/q4', title: 'Réalisations Q4', type: 'link' }
    ]
  },
  {
    id: 1,
    level: 1,
    title: 'EIA Mi-Parcours',
    icon: 'calendar',
    type: 'sub',
    active: false,
    children: [
      { path: '/halfway-campaign/eia/auto-evaluation', title: 'Auto-Evaluation', type: 'link' },
      { path: '/halfway-campaign/eia/me', title: 'Moi', type: 'link' },
      { path: '/halfway-campaign/eia/employee/n1', title: 'Mes N-1', type: 'link' },
      { path: '/halfway-campaign/eia/employee/n2', title: 'Mes N-2', type: 'link' },
      {
        path: '/halfway-campaign/eia/employee/all-my-collaborators',
        title: 'Tous mes collaborateurs',
        type: 'link',
      },
    ],
  },
  {
    id: 1,
    level: 1,
    title: 'API Mi-Parcours',
    icon: 'calendar',
    type: 'sub',
    active: false,
    children: [
      { path: '/halfway-campaign/api/auto-evaluation', title: 'Auto-évaluation', type: 'link' },
      { path: '/halfway-campaign/api/employee/me', title: 'Moi', type: 'link' },
      { path: '/halfway-campaign/api/employee/n1', title: 'Mes N-1', type: 'link' },
      { path: '/halfway-campaign/api/employee/n2', title: 'Mes N-2', type: 'link' },
      {
        path: '/halfway-campaign/api/employee/all-my-collaborators',
        title: 'Tous mes collaborateurs',
        type: 'link',
      },
    ],
  },
  {
    id: 1,
    level: 1,
    title: 'Evaluation EIA',
    icon: 'calendar',
    type: 'sub',
    active: false,
    children: [
      { path: '/final-campaign/eia/auto-evaluation', title: 'Auto-Evaluation', type: 'link' },
      { path: '/final-campaign/eia/me', title: 'Moi', type: 'link' },
      { path: '/final-campaign/eia/employee/n1', title: 'Mes N-1', type: 'link' },
      { path: '/final-campaign/eia/employee/n2', title: 'Mes N-2', type: 'link' },
      {
        path: '/final-campaign/eia/employee/all-my-collaborators',
        title: 'Tous mes collaborateurs',
        type: 'link',
      },
    ],
  },
  {
    id: 1,
    level: 1,
    title: 'Evaluation API',
    icon: 'calendar',
    type: 'sub',
    active: false,
    children: [
      { path: '/final-campaign/api/auto-evaluation', title: 'Auto-évaluation', type: 'link' },
      { path: '/final-campaign/api/employee/me', title: 'Moi', type: 'link' },
      { path: '/final-campaign/api/employee/n1', title: 'Mes N-1', type: 'link' },
      { path: '/final-campaign/api/employee/n2', title: 'Mes N-2', type: 'link' },
      {
        path: '/final-campaign/api/employee/all-my-collaborators',
        title: 'Tous mes collaborateurs',
        type: 'link',
      },
    ],
  },
  {
    headTitle1: ' HISTORIQUES',
  },
  {
    id: 1,
    level: 1,
    title: 'Mon Databook',
    icon: 'board',
    type: 'sub',
    active: false,
    children: [
      { path: '/databook/my-information', title: 'Mes informations', type: 'link' },
      { path: '/databook/my-career', title: 'Mon parcours', type: 'link' },
      { path: '/databook/my-courses', title: 'Mes formations', type: 'link' },
    ],
  },
  {
    id: 2,
    level: 1,
    title: 'Mes EIA',
    icon: 'search',
    type: 'sub',
    active: false,
    children: [
      { path: '/history/eia', title: 'Historique EIA', type: 'link' }
    ]
  },
  {
    id: 3,
    level: 1,
    title: 'Mes API',
    icon: 'search',
    type: 'sub',
    active: false,
    children: [
      { path: '/history/api', title: 'Historique API', type: 'link' }
    ]
  },
];
