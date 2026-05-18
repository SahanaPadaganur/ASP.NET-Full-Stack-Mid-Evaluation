/*import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const adminGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const role = localStorage.getItem('user_role');

  if (role === 'Admin') {
    return true; // Let the Admin in!
  }

  // Kick regular users back to the booking screen
  alert('Access Denied: Authorized Personnel Only');
  router.navigate(['/book']);
  return false;
}; 
*/
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service'; // <-- Import your service
import { isPlatformBrowser } from '@angular/common';

export const adminGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const authService = inject(AuthService); // <-- Inject the service
  const platformId = inject(PLATFORM_ID); // <-- Injected platform tracker

  // Read the live runtime role value
  const role = authService.getUserRole();

  if (role === 'Admin') {
    return true; // Grant access instantly!
  }

  // If role is missing or not Admin, reject and route back safely
  if (!isPlatformBrowser(platformId)) {
    alert(`Access Denied. Current Role: ${role || 'Guest'}. Required: Admin`);
  }
  //alert(`Access Denied. Current Role: ${role}. Required: Admin`);
  router.navigate(['/book']);
  return false;
};