using System;
using System.Collections.Generic;
using System.Text;

namespace CineReserve.Core.Entities
{
    public class Booking
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public Guid BookingRef { get; set; } = Guid.NewGuid();
        public decimal TotalAmount { get; set; }
        public DateTime BookedAt { get; set; } = DateTime.UtcNow;
        public ICollection<TicketDetail> Tickets { get; set; } = new List<TicketDetail>();
    }
}
