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
      { path: '/databook/mes-informations', title: 'Mes informations', type: 'link' },
      { path: '/databook/mon-parcours', title: 'Mon parcours', type: 'link' },
      { path: '/databook/mes-formations', title: 'Mes formations', type: 'link' }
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
        path: '/historique/eia',
        title: 'EIA',
        type: 'link',
      },
      {
        path: '/historique/api',
        title: 'API',
        type: 'link',
      },
      {
        path: '/historique/ofa',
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
      { path: '/campagnes/campagne-eia', title: 'Campagne EIA', type: 'link' },
      { path: '/campagnes/campagne-api', title: 'Campagne API', type: 'link' },
      { path: '/campagnes/campagne-ofa', title: 'Campagne OFA', type: 'link' }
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
      { path: '/contrat/eia', title: 'EIA', type: 'link' },
      { path: '/contrat/api', title: 'API', type: 'link' }
    ]
  },
  {
    id: 8,
    level: 1,
    title: "Evaluation EIA",
    icon: "widget",
    type: "sub",
    active: false,
    children: [
      { path: '/evaluation-eia/tenue-poste', title: 'Tenue Poste', type: 'link' },
      { path: '/evaluation-eia/competence', title: 'Competence', type: 'link' },
      { path: '/evaluation-eia/formations', title: 'Formations', type: 'link' },
      { path: '/evaluation-eia/affectation', title: 'Affectation', type: 'link' }
    ]
  },
  {
    id: 9,
    level: 1,
    title: "Evaluation API",
    icon: "widget",
    type: "sub",
    active: false,
    children: [
      { path: '/evaluation-api/tenue-poste', title: 'Axe 1', type: 'link' },
      { path: '/evaluation-api/competence', title: 'Axe 2', type: 'link' },
    ]
  },
  {
    id: 10,
    level: 1,
    title: "Proposition OFA",
    icon: "editors",
    type: "sub",
    active: false,
    children: [
      { path: '/proposition-ofa/mes-propositions', title: 'Mes Propositions', type: 'link' },
      { path: '/proposition-ofa/arbitrage-directeur', title: 'Arbitrage Directeur', type: 'link' },
      { path: '/proposition-ofa/conseil-direction', title: 'Conseil Direction', type: 'link' }
    ]
  }
];