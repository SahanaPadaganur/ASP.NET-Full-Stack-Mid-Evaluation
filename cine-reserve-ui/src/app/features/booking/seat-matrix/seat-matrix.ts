import { CommonModule } from '@angular/common';
import { Component,Injectable,inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { BookingService } from '../../../core/services/booking.service';

export interface Seat {
  id: number;
  rowNumber?: string;   // Added to clear your TS2339 rowNumber error
  seatNumber: string;   // e.g., 'A3' or just '3'
  status: 'available' | 'selected' | 'reserved' | 'sold'; // Added 'sold' to clear TS2367
  isVip?: boolean;
}

@Component({
  selector: 'app-seat-matrix',
  standalone: true, // <-- MAKE SURE THIS LINE IS EXACTLY HERE!
  imports: [CommonModule],
  templateUrl: './seat-matrix.html',
  styleUrls: ['./seat-matrix.css']
})


@Injectable({
  providedIn: 'root'
})
export class SeatMatrix {
  private bookingService = inject(BookingService);
  
  // Expose the reactive stream from your centralized service
  seats$ = this.bookingService.seats$;

  /**
   * Captures UI click interactions from the cinema grid elements
   * @param seat Target layout seat footprint model mapping details
   */

  // 2. Ensure this exact method name exists to clear the click handler error!
  onSeatClick(seat: any) {
  this.bookingService.toggleSeatSelection(seat);
}
  
  private selectedSeatsSubject = new BehaviorSubject<Seat[]>([]);
  public selectedSeats$ = this.selectedSeatsSubject.asObservable();

  // 2. Generate seats with explicit IDs that map perfectly to your SQL script records
  private generateTheaterSeats(): Seat[] {
    const rows = ['A', 'B', 'C', 'D', 'E', 'F'];
    const seatsList: Seat[] = [];
    let currentId = 1; // SQL identity increment match counter

    rows.forEach(row => {
      for (let num = 1; num <= 10; num++) {
        // Mocking a couple of already-occupied layout blocks matching your UI view
        let initialStatus: 'available' | 'reserved' = 'available';
        if ((row === 'A' && num === 1) || (row === 'B' && num === 1) || (row === 'D' && num === 3)) {
          initialStatus = 'reserved';
        }

        seatsList.push({
          id: currentId++, // Assigns 1 through 60 sequentially!
          seatNumber: `${row}${num}`,
          status: initialStatus
        });
      }
    });

    return seatsList;
  }

toggleSeatSelection(seat: any) {
  if (seat.status === 'sold') return;

  // 1. Point to this.bookingService.seatsSubject instead of 'this'
  const currentSeats = this.bookingService['seatsSubject'].value.map((s: any) => {
    if (s.id === seat.id) {
      const newStatus = s.status === 'available' ? ('selected' as const) : ('available' as const);
      return { ...s, status: newStatus };
    }
    return s;
  });

  this.bookingService['seatsSubject'].next(currentSeats);

  // 2. Point to this.bookingService.selectedSeatsSubject instead of 'this'
  const selected = currentSeats.filter((s: any) => s.status === 'selected');
  this.bookingService['selectedSeatsSubject'].next(selected);
}

  // Helper method to pull just the array of numbers for the .NET payload
  getSelectedSeatIds(): number[] {
    return this.selectedSeatsSubject.value.map(s => s.id);
  }
}