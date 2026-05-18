namespace CineReserveWebAPI.DTOs
{
    public record AddMovieDto(string Title, int DurationMins);
    public record AddShowtimeDto(int MovieId, DateTime StartTime);
}
