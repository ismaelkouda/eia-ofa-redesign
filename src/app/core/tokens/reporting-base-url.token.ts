import { InjectionToken } from '@angular/core';
import { ReportingRepository } from 'src/app/domain/services/reporting/reporting.service';

export const REPORTING_REPOSITORY = new InjectionToken<ReportingRepository>('REPORTING_REPOSITORY');

export const REPORTING_BASE_URL = new InjectionToken<string>('REPORTING_BASE_URL');
