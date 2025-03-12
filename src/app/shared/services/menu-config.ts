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
    headTitle1: "ADMINISTRATION",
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
      { path: '/settings-security/access-logs', title: 'Journal des accès', type: 'link' }
    ]
  }
];
