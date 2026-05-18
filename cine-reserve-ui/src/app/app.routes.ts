import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login';
import { BookingContainer } from './features/booking/booking-container/booking-container';
import { Dashboard } from './features/admin/dashboard/dashboard';

// Import our new guards!
import { authGuard } from './core/guards/auth-guard';
import { adminGuard } from './core/guards/admin-guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  
  // Protect the booking screen (Requires Login)
  { 
    path: 'book', 
    component: BookingContainer,
    canActivate: [authGuard] 
  },
  
  // Protect the admin screen (Requires Admin Role)
  { 
    path: 'admin', 
    component: Dashboard,
    canActivate: [authGuard, adminGuard] 
  },
  
  { path: '**', redirectTo: 'login' }
];