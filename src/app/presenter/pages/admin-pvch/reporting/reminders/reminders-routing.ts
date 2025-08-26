import { Routes } from '@angular/router';
import { RemindersComponent } from './reminders.component';

export const pages: Routes = [
  {
    path: '',
    component: RemindersComponent,
    data: {
      title: 'Suivi de relances - HrValue centralise le suivi des relances',
      breadcrumb: 'Suivi de relances',
    },
  },
];
