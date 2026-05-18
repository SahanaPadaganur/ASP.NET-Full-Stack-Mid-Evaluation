namespace CineReserveWebAPI.DTOs
{
    public record BookingRequestDto(
    int ShowtimeId,
    List<int> SeatIds,
    decimal TotalAmount
);
}
