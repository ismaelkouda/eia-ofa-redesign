import { Menu } from './navmenu.service';

export const MENUAGENT: Menu[] = [
  {
    headTitle1: "VUE GENERALE",
  },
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
    headTitle1: "Suivi des Performances",
  },
  {
    id: 1,
    level: 1,
    title: "Campagne Fixation",
    icon: "calendar",
    type: "sub",
    active: false,
    children: [
      { path: '/fixation-campaign/my-information', title: 'Mes challenges', type: 'link' },
      { path: '/fixation-campaign/my-career', title: 'Objectifs', type: 'link' },
      { path: '/fixation-campaign/my-eia', title: 'Mon EIA', type: 'link' },
      { path: '/fixation-campaign/my-api', title: 'Mon API', type: 'link' }
    ]
  },
  {
    id: 1,
    level: 1,
    title: "Campagne Mi-Parcours",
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
    title: "Campagne Finale",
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
    headTitle1: "	Mes Données RH",
  },
  {
    id: 1,
    level: 1,
    title: "Databook",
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
    title: "Historique",
    icon: "search",
    type: "sub",
    active: false,
    children: [
      {
        path: '/history/eia',
        title: 'EIA',
        type: 'link',
      },
      {
        path: '/history/api',
        title: 'API',
        type: 'link',
      },
      {
        path: '/history/ofa',
        title: 'OFA',
        type: 'link',
      }
    ]
  },
  {
    id: 6,
    level: 1,
    title: "Contrat",
    icon: "project",
    type: "sub",
    active: false,
    children: [
      { path: '/contract/eia', title: 'EIA', type: 'link' },
      { path: '/contract/api', title: 'API', type: 'link' }
    ]
  },
  {
    headTitle1: "Propositions & Décisions",
  },
  {
    id: 10,
    level: 1,
    title: "Proposition OFA",
    icon: "editors",
    type: "sub",
    active: false,
    children: [
      { path: '/ofa-proposal/my-proposals', title: 'Mes Propositions', type: 'link' },
      { path: '/ofa-proposal/arbitration-manager', title: 'Arbitrage Directeur', type: 'link' },
      { path: '/ofa-proposal/board-direction', title: 'Conseil Direction', type: 'link' }
    ]
  }
];