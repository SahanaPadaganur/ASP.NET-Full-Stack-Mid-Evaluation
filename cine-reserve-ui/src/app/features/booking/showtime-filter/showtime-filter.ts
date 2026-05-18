import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CinemaService } from '../../../core/services/cinema.service';
import { BookingService } from '../../../core/services/booking.service';

@Component({
  selector: 'app-showtime-filter',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './showtime-filter.html',
  styleUrls: ['./showtime-filter.css']
})
export class ShowtimeFilter implements OnInit {
  cinemaService = inject(CinemaService);
  bookingService = inject(BookingService);

  showtimes: any[] = [];
  selectedShowtimeId: number | null = null;

  ngOnInit() {
    // Fetch real data from your .NET API when the component loads
    this.cinemaService.getShowtimes().subscribe({
      next: (data) => {
        this.showtimes = data;
        // Auto-select the first showtime if available
        if (this.showtimes.length > 0) {
          this.onSelect(this.showtimes[0].id);
        }
      },
      error: (err) => console.error('Make sure you added showtimes in the Admin panel!', err)
    });
  }

  onSelect(id: number) {
    this.selectedShowtimeId = id;
    this.bookingService.setSelectedShowtime(id);
  }
}