import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideRouter, RouteReuseStrategy } from '@angular/router';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
  withInterceptorsFromDi,
} from '@angular/common/http';
import { routes } from './app.routes';
import { LoadingBarHttpClientModule } from '@ngx-loading-bar/http-client';
import { CustomRouteReuseStrategy } from './shared/utils/custom-route-reuse-strategy';
import { AuthInterceptor } from '@core/services/auth.interceptor';
import { ApiResponseInterceptor } from '@core/interceptors/api-response.interceptor';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { environment } from '../environments/environment';
import localeFr from '@angular/common/locales/fr';
import { registerLocaleData } from '@angular/common';
import { DataModule } from '@data/data.module';
import { DIGITAL_SPACE_REPOSITORY } from '@core/tokens/digital-space-repository.token';
import { DigitalSpaceRepositoryImpl } from '@data/repositories/digital-space.repository.impl';

export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}

registerLocaleData(localeFr);

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: API_BASE_URL, useValue: environment.apiBaseUrl },
    { provide: DIGITAL_SPACE_REPOSITORY, useClass: DigitalSpaceRepositoryImpl },
    provideAnimations(),
    provideHttpClient(withInterceptorsFromDi(), withInterceptors([AuthInterceptor])),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: ApiResponseInterceptor,
      multi: true,
    },
    provideRouter(routes),
    {
      provide: RouteReuseStrategy,
      useClass: CustomRouteReuseStrategy,
    },
    importProvidersFrom(
      LoadingBarHttpClientModule,
      TranslateModule.forRoot({
        loader: {
          provide: TranslateLoader,
          useFactory: HttpLoaderFactory,
          deps: [HttpClient],
        },
      }),
      DataModule,
    ),
  ],
};
