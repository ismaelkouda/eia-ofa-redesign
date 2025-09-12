import { EnvService } from './env.service';

export const EnvServiceFactory = () => {
  const env = new EnvService();

  const browserWindow = (window || {}) as Record<string, any>;
  const browserWindowEnv = (browserWindow['__env'] || {}) as Record<string, any>;

  for (const key in browserWindowEnv) {
    if (browserWindowEnv.hasOwnProperty(key)) {
      (env as any)[key] = browserWindowEnv[key];
    }
  }

  return env;
};

export const EnvServiceProvider = {
  provide: EnvService,
  useFactory: EnvServiceFactory,
  deps: [],
};
