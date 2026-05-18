using System;
using System.Collections.Generic;
using System.Text;

namespace CineReserve.Core.Entities
{
    public class Movie
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public int DurationMins { get; set; }
        public ICollection<Showtime> Showtimes { get; set; } = new List<Showtime>();
    }
}
