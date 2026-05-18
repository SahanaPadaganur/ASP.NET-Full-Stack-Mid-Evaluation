using CineReserve.Infrastructure.Data;
using CineReserve.Infrastructure.Repositories;
using CineReserveWebAPI.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace CineReserve.WebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BookingsController : ControllerBase
    {
        private readonly IBookingRepository _bookingRepo;
        private readonly ApplicationDbContext _context;

        public BookingsController(IBookingRepository bookingRepo, ApplicationDbContext context)
        {
            _bookingRepo = bookingRepo;
            _context = context;
        }

        // Publicly accessible: Anyone can view showtimes
        [HttpGet("showtimes")]
        [AllowAnonymous]
        public async Task<IActionResult> GetShowtimes()
        {
            // Explicitly force lowercase camelCase property names to line up with Angular's expected view models
            var shows = await _context.Showtimes
                .Include(s => s.Movie)
                .Select(s => new
                {
                    id = s.Id,             // 🟢 Matches show.id perfectly in Angular
                    title = s.Movie.Title, // 🟢 Matches show.title perfectly in Angular
                    startTime = s.StartTime
                })
                .ToListAsync();

            return Ok(shows);
        }

        // Restricted: Only logged-in users can book
        [HttpPost("checkout")]
        [Authorize]
        public async Task<IActionResult> Checkout([FromBody] BookingRequestDto request)
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdString, out int userId))
                return Unauthorized();

            var success = await _bookingRepo.AcquireSeatLockAndBookAsync(userId, request.ShowtimeId, request.SeatIds, request.TotalAmount);

            if (!success)
                return Conflict(new { error = "Concurrency Conflict: Seats are already reserved or funds are insufficient." });

            return Ok(new { status = "Success", message = "Tickets booked successfully." });
        }

        [AllowAnonymous]
        [HttpGet("occupied-seats/{showtimeId}")]
        public async Task<IActionResult> GetOccupiedSeats(int showtimeId)
        {
            // Ensure we are ONLY fetching seat IDs that match THIS specific showtimeId!
            var occupiedSeatIds = await _context.TicketDetails
                .Where(t => t.ShowtimeId == showtimeId)
                .Select(t => t.SeatId)
                .ToListAsync();

            return Ok(occupiedSeatIds);
        }
    }
}