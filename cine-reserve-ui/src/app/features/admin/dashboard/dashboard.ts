import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CinemaService } from '../../../core/services/cinema.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class Dashboard {
  cinemaService = inject(CinemaService);

  // Form Models
  newMovie = { title: '', durationMins: 120 };
  newShowtime = { movieId: 1, startTime: '' };

  onAddMovie() {
    this.cinemaService.addMovie(this.newMovie.title, this.newMovie.durationMins).subscribe({
      next: (res: any) => {
        alert(`Movie '${res.title}' added successfully with ID: ${res.id}`);
        this.newShowtime.movieId = res.id; // Auto-fill the next form
      },
      error: (err) => alert('Failed to add movie: ' + err.message)
    });
  }

  onAddShowtime() {
    this.cinemaService.addShowtime(this.newShowtime.movieId, this.newShowtime.startTime).subscribe({
      next: () => alert('Showtime scheduled successfully!'),
      error: (err) => alert('Failed to schedule showtime: ' + err.message)
    });
  }
}