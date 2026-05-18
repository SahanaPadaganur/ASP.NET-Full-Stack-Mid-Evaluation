using System;
using System.Collections.Generic;
using System.Text;

namespace CineReserve.Core.Entities
{
    public class TicketDetail
    {
        public int Id { get; set; }
        public int BookingId { get; set; }
        public Booking Booking { get; set; } = null!;
        public int ShowtimeId { get; set; }
        public Showtime Showtime { get; set; } = null!;
        public int SeatId { get; set; }
        public Seat Seat { get; set; } = null!;
    }
}
