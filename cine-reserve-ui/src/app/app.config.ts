import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
// 1. Import withFetch
import { provideHttpClient, withInterceptors, withFetch } from '@angular/common/http'; 
import { jwtInterceptor } from './core/interceptors/jwt-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    // 2. Add withFetch() inside provideHttpClient
    provideHttpClient(withFetch(), withInterceptors([jwtInterceptor])) 
  ]
};