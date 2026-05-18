using System;
using System.Collections.Generic;
using System.Text;

namespace CineReserve.Core.Entities
{
    public class Showtime
    {
        public int Id { get; set; }
        public int MovieId { get; set; }
        public Movie Movie { get; set; } = null!;
        public DateTime StartTime { get; set; }
        public ICollection<TicketDetail> Tickets { get; set; } = new List<TicketDetail>();
    }
}
