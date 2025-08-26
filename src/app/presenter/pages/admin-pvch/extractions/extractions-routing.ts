import { Routes } from '@angular/router';
import { ExtractionsComponent } from './extractions.component';

export const pages: Routes = [
  {
    path: '',
    component: ExtractionsComponent,
    data: {
      title: 'Extraction - HrValue centralise les extractions de données',
      breadcrumb: 'Extraction',
    },
  },
]; 