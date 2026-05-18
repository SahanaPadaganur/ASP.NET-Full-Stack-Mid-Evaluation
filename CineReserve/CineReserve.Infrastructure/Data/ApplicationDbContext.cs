using CineReserve.Core.Entities;
using Microsoft.EntityFrameworkCore;
using System.Reflection.Emit;

namespace CineReserve.Infrastructure.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Movie> Movies => Set<Movie>();
    public DbSet<Showtime> Showtimes => Set<Showtime>();
    public DbSet<Seat> Seats => Set<Seat>();
    public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<TicketDetail> TicketDetails => Set<TicketDetail>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // 1. Explicitly define decimal precision for financial integrity (Fixes the warnings)
        modelBuilder.Entity<Booking>().Property(b => b.TotalAmount).HasPrecision(18, 2);
        modelBuilder.Entity<Seat>().Property(s => s.BasePrice).HasPrecision(18, 2);
        modelBuilder.Entity<User>().Property(u => u.CreditBalance).HasPrecision(18, 2);

        // 2. Crucial Hackathon Concurrency Hard-Stop: Composite Unique Key
        modelBuilder.Entity<TicketDetail>()
            .HasIndex(t => new { t.ShowtimeId, t.SeatId })
            .IsUnique();

        // 3. High-Performance Query Indexes
        modelBuilder.Entity<Showtime>()
            .HasIndex(s => s.MovieId);

        modelBuilder.Entity<TicketDetail>()
            .HasIndex(t => t.BookingId);
    }
}