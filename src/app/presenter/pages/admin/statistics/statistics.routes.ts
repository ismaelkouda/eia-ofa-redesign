import { Routes } from '@angular/router';
import { StatisticsComponent } from './ui/statistics.component';
import { StatisticsTitleResolver } from '@core/resolvers/statistics-title.resolver';

export const pages: Routes = [
  {
    path: '',
    component: StatisticsComponent,
    resolve: {
      dynamicTitle: StatisticsTitleResolver,
    },
    runGuardsAndResolvers: 'always',
  },
];
