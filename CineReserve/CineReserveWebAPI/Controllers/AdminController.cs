using CineReserve.Core.Entities;
using CineReserve.Infrastructure.Data;
using CineReserveWebAPI.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CineReserve.WebAPI.Controllers
{

    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")] // ONLY Admins can access these endpoints
    public class AdminController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AdminController(ApplicationDbContext context) => _context = context;

        [HttpPost("movies")]
        public async Task<IActionResult> AddMovie([FromBody] AddMovieDto dto)
        {
            var movie = new Movie { Title = dto.Title, DurationMins = dto.DurationMins };
            _context.Movies.Add(movie);
            await _context.SaveChangesAsync();
            return Created($"/api/shows/movies/{movie.Id}", movie);
        }

        [HttpPost("showtimes")]
        public async Task<IActionResult> ScheduleShow([FromBody] AddShowtimeDto dto)
        {
            // 1. Fetch the incoming movie details to get its running duration length
            var currentMovie = await _context.Movies.FindAsync(dto.MovieId);
            if (currentMovie == null) return NotFound(new { error = "Target Movie ID does not exist." });

            // Calculate start and end boundaries for the requested showtime
            DateTime newShowStart = dto.StartTime;
            DateTime newShowEnd = dto.StartTime.AddMinutes(currentMovie.DurationMins);

            // 2. Core Validation Rule: Check if ANY showtime overlaps within this precise timeline window
            var hasOverlap = await _context.Showtimes
                .Include(s => s.Movie)
                .AnyAsync(s =>
                    (newShowStart >= s.StartTime && newShowStart < s.StartTime.AddMinutes(s.Movie.DurationMins)) ||
                    (newShowEnd > s.StartTime && newShowEnd <= s.StartTime.AddMinutes(s.Movie.DurationMins)) ||
                    (newShowStart <= s.StartTime && newShowEnd >= s.StartTime.AddMinutes(s.Movie.DurationMins))
                );

            if (hasOverlap)
            {
                // Reject with a 400 Bad Request if the room is occupied
                return BadRequest(new { error = "Schedule Conflict: Another movie is already scheduled to play during this time window." });
            }

            // 3. Save the showtime if the validation passes
            var showtime = new Showtime { MovieId = dto.MovieId, StartTime = dto.StartTime };
            _context.Showtimes.Add(showtime);
            await _context.SaveChangesAsync();
            return Ok(showtime);
        }

    }
}