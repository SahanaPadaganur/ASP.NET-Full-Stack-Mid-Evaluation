import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class CinemaService {
  private http = inject(HttpClient);
  
  private adminApiUrl = 'http://localhost:5085/api/Admin';
  private publicApiUrl = 'http://localhost:5085/api/Bookings';

  // Helper method to retrieve the active JWT token from the browser context
  private getAuthHeaders() {
    const token = localStorage.getItem('token'); 
    return {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${token}` // Injects the credential challenge payload
      })
    };
  }

  // Admin Methods (Now safely authenticated)
  addMovie(title: string, durationMins: number) {
    return this.http.post(
      `${this.adminApiUrl}/movies`, 
      { title, durationMins }, 
      this.getAuthHeaders() // Pass headers as the third argument
    );
  }

  addShowtime(movieId: number, startTime: string) {
    return this.http.post(
      `${this.adminApiUrl}/showtimes`, 
      { movieId, startTime }, 
      this.getAuthHeaders() // Pass headers as the third argument
    );
  }

  // Public Method (Accessible without headers)
  getShowtimes() {
    return this.http.get<any[]>(`${this.publicApiUrl}/showtimes`);
  }
}