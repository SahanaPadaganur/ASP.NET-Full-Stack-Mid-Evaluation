namespace CineReserveWebAPI.DTOs
{
    public record RegisterRequestDto(string Username, string Password);
    public record LoginRequestDto(string Username, string Password);

    // Data going TO the frontend
    public record AuthResponseDto(string Token, string Username, string Role, decimal Balance);
}
