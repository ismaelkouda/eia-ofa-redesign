import { Routes } from '@angular/router';

export const dashData: Routes = [
    {
        path: '',
        data: {
            title: "Tableau de bord - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            breadcrumb: "Tableau de bord",

        },
        loadChildren: () => import('../../presenter/pages/admin/statistics/statistics.routes').then(r => r.pages)
    },
    {
        path: 'organizational-structure',
        data: {
            title: "Structure organisationnelle - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            breadcrumb: "Structure organisationnelle",

        },
        loadChildren: () => import('../../presenter/pages/admin/organizational-structure/organizational-structure.routes').then(r => r.pages)
    },
    {
        path: 'skills-referential',
        data: {
            title: "Réferentiel de compétences - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            breadcrumb: "Réferentiel de compétences",

        },
        loadChildren: () => import('../../presenter/pages/admin/skills-referential/skills-referential.routes').then(r => r.pages)
    },
    {
        path: 'assessment-referential',
        data: {
            title: "Réferentiel d'évaluations - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            breadcrumb: "Réferentiel d'évaluations",

        },
        loadChildren: () => import('../../presenter/pages/admin/assessment-referential/assessment-referential.routes').then(r => r.pages)
    },
    {
        path: 'human-capital',
        data: {
            title: "Capital Humain - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            breadcrumb: "Capital Humain",

        },
        loadChildren: () => import('../../presenter/pages/admin/human-capital/human-capital.routes').then(r => r.pages)
    },
    {
        path: 'human-capital',
        data: {
            title: "Capital Humain - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            breadcrumb: "Capital Humain",

        },
        loadChildren: () => import('../../presenter/pages/admin/human-capital/human-capital.routes').then(r => r.pages)
    },
    {
        path: 'databook',
        data: {
            title: "DataBook - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            breadcrumb: "DataBook",

        },
        loadChildren: () => import('../../presenter/pages/admin/databook/databook.routes').then(r => r.pages)
    },
    {
        path: 'history',
        data: {
            title: "Historique - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            breadcrumb: "Historique",

        },
        loadChildren: () => import('../../presenter/pages/admin/history/history.routes').then(r => r.pages)
    },
    {
        path: 'ofa-proposal',
        data: {
            title: "Propositions OFA - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            breadcrumb: "Propositions OFA",

        },
        loadChildren: () => import('../../presenter/pages/admin/ofa-proposal/ofa-proposal.routes').then(r => r.pages)
    },
    {
        path: 'campaign',
        data: {
            title: "Campagnes - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            breadcrumb: "Campagnes",

        },
        loadChildren: () => import('../../presenter/pages/admin/campaign/campaign.routes').then(r => r.pages)
    },
    {
        path: 'campaign-management',
        data: {
            title: "Gestion des campagnes - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            breadcrumb: "Gestion des campagnes",

        },
        loadChildren: () => import('../../presenter/pages/admin/campaign-management/campaign-management.routes').then(r => r.pages)
    },
    {
        path: 'contract',
        data: {
            title: "Contrats - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            breadcrumb: "Contrats",

        },
        loadChildren: () => import('../../presenter/pages/admin/contract/contract.routes').then(r => r.pages)
    },
    {
        path: 'evaluation',
        data: {
            title: "Evaluations - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            breadcrumb: "Evaluations",

        },
        loadChildren: () => import('../../presenter/pages/admin/evaluation/evaluation.routes').then(r => r.pages)
    },
    {
        path: 'ofa',
        data: {
            title: "OFA - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            breadcrumb: "OFA",

        },
        loadChildren: () => import('../../presenter/pages/admin/ofa/ofa.routes').then(r => r.pages)
    },
    {
        path: 'settings-security',
        data: {
            title: "Paramètres - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            breadcrumb: "Paramètres",

        },
        loadChildren: () => import('../../presenter/pages/admin/settings-security/settings-security.routes').then(r => r.pages)
    },


]
