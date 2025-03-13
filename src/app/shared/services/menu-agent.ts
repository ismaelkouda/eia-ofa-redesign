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
    headTitle1: "GESTION",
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
    id: 5,
    level: 1,
    title: "Campagnes",
    icon: "calendar",
    type: "sub",
    active: false,
    children: [
      { path: '/campaign/eia', title: 'Campagne EIA', type: 'link' },
      { path: '/campaign/api', title: 'Campagne API', type: 'link' },
      { path: '/campaign/ofa', title: 'Campagne OFA', type: 'link' }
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
    id: 8,
    level: 1,
    title: "Evaluation EIA",
    icon: "widget",
    type: "link",
    path: '/evaluation/eia',
    active: false,
  },
  {
    id: 9,
    level: 1,
    title: "Evaluation API",
    icon: "widget",
    type: "link",
    path: '/evaluation/api',
    active: false,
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