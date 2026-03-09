import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withPreloading, PreloadAllModules } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

import { routes } from './app.routes';
import { loggingInterceptor } from './interceptors/logging.interceptor';
import { errorInterceptor } from './interceptors/error.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    // Lazy loading via PreloadAllModules strategy
    provideRouter(routes, withPreloading(PreloadAllModules)),
    // HttpClient with functional interceptors
    provideHttpClient(withInterceptors([loggingInterceptor, errorInterceptor])),
    // Angular Animations (required for Material)
    provideAnimationsAsync(),
  ]
};