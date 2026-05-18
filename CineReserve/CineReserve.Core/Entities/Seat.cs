using System;
using System.Collections.Generic;
using System.Text;

namespace CineReserve.Core.Entities
{
    public class Seat
    {
        public int Id { get; set; }
        public string RowNumber { get; set; } = string.Empty; // A-H
        public int SeatNumber { get; set; }
        public bool IsVip { get; set; }
        public decimal BasePrice { get; set; }
    }
}
