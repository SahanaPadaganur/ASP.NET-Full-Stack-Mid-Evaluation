using Azure.Core;
using CineReserve.Core.Entities;
using CineReserve.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace CineReserve.Infrastructure.Repositories
{
    public class BookingRepository : IBookingRepository
    {
        private readonly ApplicationDbContext _context;

        public BookingRepository(ApplicationDbContext context) => _context = context;

        public async Task<bool> AcquireSeatLockAndBookAsync(int userId, int showtimeId, List<int> seatIds, decimal totalAmount)
        {
            // Enforce Serializable transaction to act as a pessimistic lock across concurrent threads
            using var transaction = await _context.Database.BeginTransactionAsync(System.Data.IsolationLevel.Serializable);
            try
            {
                var user = await _context.Users.FindAsync(userId);
                if (user == null || user.CreditBalance < totalAmount) return false;

                // Check if seats are already occupied
                var alreadyBooked = await _context.TicketDetails.AnyAsync(t => t.ShowtimeId == showtimeId && seatIds.Contains(t.SeatId));
                if (alreadyBooked) return false;

                // Deduct mock balance
                user.CreditBalance -= totalAmount;

                var booking = new Booking { UserId = userId, TotalAmount = totalAmount };
                _context.Bookings.Add(booking);
                await _context.SaveChangesAsync();

                var tickets = seatIds.Select(seatId => new TicketDetail
                {
                    BookingId = booking.Id,
                    ShowtimeId = showtimeId,
                    SeatId = seatId
                }).ToList();

                _context.TicketDetails.AddRange(tickets);
                await _context.SaveChangesAsync();

                await transaction.CommitAsync();
                return true;
            }
            catch (Exception ex)
            {
                // This exposes the exact SQL tracking error, missing column, or constraint break in your console!
                Console.WriteLine("=================== CINERESERVE DATABASE CRASH LOG ===================");
                Console.WriteLine($"Error Message: {ex.Message}");
                Console.WriteLine($"Inner Exception: {ex.InnerException?.Message}");
                Console.WriteLine($"Stack Trace: {ex.StackTrace}");
                Console.WriteLine("======================================================================");

                await transaction.RollbackAsync();
                return false;
            }
        }
    }
}
