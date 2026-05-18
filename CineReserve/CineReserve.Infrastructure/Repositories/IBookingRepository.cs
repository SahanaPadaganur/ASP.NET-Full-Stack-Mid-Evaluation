using System;
using System.Collections.Generic;
using System.Text;

namespace CineReserve.Infrastructure.Repositories
{
    public interface IBookingRepository
    {
        Task<bool> AcquireSeatLockAndBookAsync(int userId, int showtimeId, List<int> seatIds, decimal totalAmount);
    }
}
