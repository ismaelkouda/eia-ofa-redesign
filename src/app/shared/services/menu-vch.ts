import { Menu } from './navmenu.service';

export const MENUVCH: Menu[] = [
  {
    id: 1,
    level: 1,
    title: "Tableau de bord",
    icon: "fas fa-home",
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
    title: "Initialisation",
    icon: "fas fa-cog",
    type: "sub",
    active: false,
    children: [
      { path: '/initialization/campaign', title: 'Campagne', type: 'link' },
      { path: '/initialization/job-skills', title: 'Compétences emplois', type: 'link' },
      { path: '/initialization/agent-objectives', title: 'Objectifs agents', type: 'link' },
      { path: '/initialization/agents', title: 'Agents', type: 'link' },
      { path: '/initialization/structures', title: 'Structures', type: 'link' },
      { path: '/initialization/evaluation-tracking', title: 'Suivi évaluation', type: 'link' },
      { path: '/initialization/hierarchy-assignment', title: 'Affectation hiérarchie', type: 'link' },
      { path: '/initialization/transferred-agents', title: 'Agents mutés', type: 'link' },
      { path: '/initialization/interview-planner', title: 'Planifier entretien', type: 'link' }
    ]
  },
  {
    id: 3,
    level: 1,
    title: "Reporting",
    icon: "fas fa-chart-bar",
    type: "sub",
    active: false,
    children: [
      { path: '/reporting/triennial-analysis', title: 'Analyse triennale', type: 'link' },
      { path: '/reporting/evaluation-tracking-tb', title: 'TB suivi évaluation', type: 'link' },
      { path: '/reporting/evaluation-result-tb', title: 'TB résultat évaluation', type: 'link' },
      { path: '/reporting/exceptional-agents', title: 'Agents Exceptionnels', type: 'link' },
      { path: '/reporting/eia-analysis', title: 'Analyse EIA', type: 'link' },
      { path: '/reporting/execution-rate', title: 'Taux execution', type: 'link' },
      { path: '/reporting/execution-deadline', title: 'Delai execution', type: 'link' },
      { path: '/reporting/structure-performance', title: 'Performances structures', type: 'link' },
      { path: '/reporting/agent-performance', title: 'Performances agents', type: 'link' },
      { path: '/reporting/agent-skills', title: 'Compétences agents', type: 'link' },
      { path: '/reporting/top-flop', title: 'Top 10/Flop 10', type: 'link' },
      { path: '/reporting/formations', title: 'Formations', type: 'link' }
    ]
  },
  {
    id: 4,
    level: 1,
    title: "Extractions",
    icon: "fas fa-download",
    type: "sub",
    active: false,
    children: [
      { path: '/extractions/competences', title: 'Compétences', type: 'link' },
      { path: '/extractions/formations', title: 'Formations', type: 'link' },
      { path: '/extractions/analyses', title: 'Analyses', type: 'link' }
    ]
  },
  {
    id: 5,
    level: 1,
    title: "Synthèse EIA",
    icon: "fas fa-file-alt",
    type: "sub",
    active: false,
    children: [
      { path: '/synthesis-eia/objective', title: 'Objectif EIA', type: 'link' },
      { path: '/synthesis-eia/know-being', title: 'Savoir être', type: 'link' },
      { path: '/synthesis-eia/know-doing', title: 'Savoir faire', type: 'link' },
      { path: '/synthesis-eia/global-appreciation', title: 'Appréciation globale', type: 'link' },
      { path: '/synthesis-eia/realization', title: 'Réalisation', type: 'link' }
    ]
  },
  {
    id: 6,
    level: 1,
    title: "Historique",
    icon: "fas fa-history",
    type: "sub",
    active: false,
    children: [
      { path: '/history/agents', title: 'Agents', type: 'link' }
    ]
  }
];