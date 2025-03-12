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
        path: 'settings-security',
        data: {
            title: "Paramètres - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            breadcrumb: "Paramètres",

        },
        loadChildren: () => import('../../presenter/pages/admin/administration/settings-security/settings-security.routes').then(r => r.pages)
    },


]
