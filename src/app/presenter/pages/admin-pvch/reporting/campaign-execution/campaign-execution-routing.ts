import { Routes } from '@angular/router';
import { CampaignExecutionComponent } from './campaign-execution.component';

export const pages: Routes = [
  {
    path: '',
    component: CampaignExecutionComponent,
    data: {
      title: 'Suivi exécution par rapport aux campagnes - HrValue centralise le suivi d\'exécution',
      breadcrumb: 'Suivi exécution par rapport aux campagnes',
    },
  },
];
