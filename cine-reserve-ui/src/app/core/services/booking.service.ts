import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

export interface Seat {
  id: number;
  rowNumber: string;
  seatNumber: number;
  isVip: boolean;
  basePrice: number;
  status: 'available' | 'selected' | 'sold';
}

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5085/api/Bookings';

  // Local private state variable to hold the precise database integer ID
  private activeShowtimeId: number | null = null;

  private selectedShowtimeSubject = new BehaviorSubject<number | null>(null);
  public selectedShowtime$ = this.selectedShowtimeSubject.asObservable();

  // Fresh layout factory blueprint function
  private generateFreshLayout(): Seat[] {
    return Array.from({ length: 80 }, (_, i) => ({
      id: i + 1,
      rowNumber: String.fromCharCode(65 + Math.floor(i / 10)),
      seatNumber: (i % 10) + 1,
      isVip: Math.floor(i / 10) >= 6,
      basePrice: Math.floor(i / 10) >= 6 ? 15.00 : 10.00,
      status: 'available'
    }));
  }

  private seatsSubject = new BehaviorSubject<Seat[]>(this.generateFreshLayout());
  public seats$ = this.seatsSubject.asObservable();

  private selectedSeatsSubject = new BehaviorSubject<Seat[]>([]);
  public selectedSeats$ = this.selectedSeatsSubject.asObservable();

  setSelectedShowtime(showtimeId: number) {
    // 1. Sync both the subject and the local tracking property instantly
    this.activeShowtimeId = showtimeId;
    this.selectedShowtimeSubject.next(showtimeId);
    this.selectedSeatsSubject.next([]); // Flush previous checkout selections out of the cart

    // 2. Fetch occupied seats ONLY matching this specific showtime id parameter
    this.http.get<number[]>(`${this.apiUrl}/occupied-seats/${showtimeId}`).subscribe({
      next: (occupiedSeatIds) => {
        const showtimeSpecificGrid = this.generateFreshLayout().map(seat => ({
          ...seat,
          status: occupiedSeatIds.includes(seat.id) ? ('sold' as const) : ('available' as const)
        }));
        this.seatsSubject.next(showtimeSpecificGrid);
      },
      error: (err) => console.error("Error updating seating map from database records:", err)
    });
  }

  toggleSeatSelection(seat: Seat) {
    if (seat.status === 'sold') return;

    const currentSelected = this.selectedSeatsSubject.value;
    const isAlreadySelected = currentSelected.find(s => s.id === seat.id);

    let updatedSelection: Seat[];
    if (isAlreadySelected) {
      updatedSelection = currentSelected.filter(s => s.id !== seat.id);
    } else {
      updatedSelection = [...currentSelected, seat];
    }

    this.selectedSeatsSubject.next(updatedSelection);

    const updatedSeats = this.seatsSubject.value.map((s): Seat => {
      if (s.status === 'sold') return s;
      return {
        ...s,
        status: updatedSelection.some(sel => sel.id === s.id) ? ('selected' as const) : ('available' as const)
      };
    });

    this.seatsSubject.next(updatedSeats);
  }

  // 3. Updated process checkout payload mapping configuration method
  processCheckout(seatIds: number[], totalAmount: number): Observable<any> {
    const payload = {
      showtimeId: this.activeShowtimeId, // Passes the guaranteed active tracking integer value
      seatIds: seatIds,
      totalAmount: totalAmount
    };

    console.log("Sending checkout payload configuration data to .NET backend:", payload);
    return this.http.post(`${this.apiUrl}/checkout`, payload);
  }
}