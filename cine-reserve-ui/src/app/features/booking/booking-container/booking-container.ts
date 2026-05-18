import { Component, inject } from '@angular/core';
import { Router } from '@angular/router'; // 1. Import Router
import { SeatMatrix } from '../seat-matrix/seat-matrix'; 
import { CheckoutSidebar } from '../checkout-sidebar/checkout-sidebar';
import { ShowtimeFilter } from '../showtime-filter/showtime-filter'; 
import { BookingService } from '../../../core/services/booking.service';
import { ViewChild } from '@angular/core'; // Add this to look at child properties
import { AuthService } from '../../../core/services/auth.service';


@Component({
  selector: 'app-booking-container',
  standalone: true,
  imports: [SeatMatrix, CheckoutSidebar, ShowtimeFilter], 
  templateUrl: './booking-container.html',
  styleUrls: ['./booking-container.css']
})

// 1. Make sure to import your ShowtimeFilter if not already there

export class BookingContainer {
  // Inject your services
  private bookingService = inject(BookingService);
  private router = inject(Router);
  private authService = inject(AuthService);

  // Grab a direct live reference to the showtime filter component instance properties
  @ViewChild(ShowtimeFilter) showtimeFilterComponent!: ShowtimeFilter;

  goToAdmin() {
    this.router.navigate(['/admin']);
  }

  // Read what the Filter component thinks is selected
  get debugShowtimeId(): number | string {
    return this.showtimeFilterComponent?.selectedShowtimeId ?? 'Not initialized yet';
  }

  // Read what the central BookingService state machine actually holds right now
  get serviceShowtimeId(): number | string {
    // We can cast to 'any' to peek at private properties for debugging
    return (this.bookingService as any).activeShowtimeId ?? 'NULL / UNDEFINED';
  }

  // Track how many items are in the cart array
  get selectedSeatsCount(): number {
    return (this.bookingService as any).selectedSeatsSubject?.value?.length ?? 0;
  }

  ngOnInit() {
    this.bookingService.setSelectedShowtime(1);
  }
}
