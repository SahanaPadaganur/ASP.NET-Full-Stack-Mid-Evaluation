import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap } from 'rxjs';
import { isPlatformBrowser } from '@angular/common'; // <-- 1. Import this

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:5085/api/Auth'; 
  private http = inject(HttpClient);
  
  // 2. Inject the Platform ID to check where the code is running
  private platformId = inject(PLATFORM_ID);
  
  private loggedInSubject = new BehaviorSubject<boolean>(this.hasToken());
  public isLoggedIn$ = this.loggedInSubject.asObservable();

  register(user: any) {
    return this.http.post(`${this.apiUrl}/register`, user);
  }

  // Inside your AuthService class, add this helper method:
  getUserRole(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem('user_role');
    }
    return null;
  }

  login(credentials: any) {
    return this.http.post<any>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => {
        // Log the response to your browser console so you can inspect what the backend sent!
        console.log('Backend Auth Response:', response);

        if (response && response.token) {
          localStorage.setItem('jwt_token', response.token);
          
          // Force match whatever property name your backend is using (e.g., response.role)
          const userRole = response.role || response.userRole || 'User';
          localStorage.setItem('user_role', userRole);
          
          this.loggedInSubject.next(true);
        }
      })
    );
  }

  logout() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('jwt_token');
      localStorage.removeItem('user_role');
    }
    this.loggedInSubject.next(false);
  }

  getToken() {
    // 3. Only access localStorage if we are in the browser
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem('jwt_token');
    }
    return null;
  }

  private hasToken(): boolean {
    // 4. Only access localStorage if we are in the browser
    if (isPlatformBrowser(this.platformId)) {
      return !!localStorage.getItem('jwt_token');
    }
    return false;
  }
}