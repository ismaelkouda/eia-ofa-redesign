import { Menu } from './navmenu.service';

export const MENUAGENT: Menu[] = [
  {
    id: 0,
    level: 1,
    title: "Tableau de bord",
    icon: "home",
    path: '/statistics',
    type: "link",
    active: true,
  },
  {
    headTitle1: "CAMPAGNE DE L'EXERCICE 2025",
  },
  {
    id: 1,
    level: 1,
    title: "Fixation objectifs",
    icon: "calendar",
    type: "sub",
    active: false,
    children: [
      { path: '/fixation-campaign/objectives', title: 'Directives 2025 de la DG', type: 'link' },
      { path: '/fixation-campaign/my-eia', title: 'Challenge EIA', type: 'link' },
      { path: '/fixation-campaign/my-api', title: 'Mon API', type: 'link' }
    ]
  },
  {
    id: 1,
    level: 1,
    title: "Evaluation Mi-Parcours",
    icon: "calendar",
    type: "sub",
    active: false,
    children: [
      { path: '/halfway-campaign/eia-auto-evaluation', title: 'Auto-Evaluation EIA', type: 'link' },
      { path: '/halfway-campaign/api-auto-evaluation', title: 'Auto-Evaluation API', type: 'link' },
      { path: '/halfway-campaign/eia-evaluation', title: 'Evaluation EIA', type: 'link' },
      { path: '/halfway-campaign/api-evaluation', title: 'Evaluation API', type: 'link' }
    ]
  },
  {
    id: 1,
    level: 1,
    title: "Evaluation Finale",
    icon: "calendar",
    type: "sub",
    active: false,
    children: [
      { path: '/final-campaign/eia-auto-evaluation', title: 'Auto-Evaluation EIA', type: 'link' },
      { path: '/final-campaign/api-auto-evaluation', title: 'Auto-Evaluation API', type: 'link' },
      { path: '/final-campaign/eia-evaluation', title: 'Evaluation EIA', type: 'link' },
      { path: '/final-campaign/api-evaluation', title: 'Evaluation API', type: 'link' }
    ]
  },
  {
    headTitle1: "	Historique des performances",
  },
  {
    id: 1,
    level: 1,
    title: "Mon Databook",
    icon: "board",
    type: "sub",
    active: false,
    children: [
      { path: '/databook/my-information', title: 'Mes informations', type: 'link' },
      { path: '/databook/my-career', title: 'Mon parcours', type: 'link' },
      { path: '/databook/my-courses', title: 'Mes formations', type: 'link' }
    ]
  },
  {
    id: 2,
    level: 1,
    title: "Mes EIA",
    icon: "search",
    path: '/my-eia',
    type: "link",
    active: false
  },
  {
    id: 3,
    level: 1,
    title: "Mes API",
    icon: "search",
    path: '/my-api',
    type: "link",
    active: false
  }
];