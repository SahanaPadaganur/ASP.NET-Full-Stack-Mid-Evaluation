import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { isPlatformBrowser } from '@angular/common';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  // 1. If we are running on the server, allow the route to pass temporarily 
  // so the application can boot up safely in the browser.
  if (!isPlatformBrowser(platformId)) {
    return true; 
  }

  // 2. Once safely inside the browser, check for the real token
  if (authService.getToken()) {
    return true;
  }

  // 3. No token found in browser? Kick to login.
  router.navigate(['/login']);
  return false;
};