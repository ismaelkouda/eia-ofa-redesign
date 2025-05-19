import { Routes } from '@angular/router';
import { StatisticsComponent } from './ui/statistics.component';
import { StatisticsTitleResolver } from '@core/resolvers/statistics-title.resolver';

export const pages: Routes = [
  {
    path: '',
    children: [
      {
        path: 'statistics',
        component: StatisticsComponent,
        resolve: {
          dynamicTitle: StatisticsTitleResolver,
        },
        data: {
          reuseComponent: true,
        },
      },
    ],
  },
];
