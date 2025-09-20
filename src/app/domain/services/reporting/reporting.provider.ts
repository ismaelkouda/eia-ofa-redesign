import { Provider } from '@angular/core';
import { ReportingRepositoryImpl } from 'src/app/data/repositories/modules/reporting/reporting.repository.impl';
import { REPORTING_REPOSITORY, REPORTING_BASE_URL } from 'src/app/core/tokens/reporting-base-url.token';
import { environment } from 'src/environments/environment';

export const REPORTING_PROVIDERS: Provider[] = [
  { provide: REPORTING_REPOSITORY, useClass: ReportingRepositoryImpl },
  {
    provide: REPORTING_BASE_URL,
    useValue: (window as any).env?.BASE_URL_REPORTING || environment.apiBaseUrl
  }
];
