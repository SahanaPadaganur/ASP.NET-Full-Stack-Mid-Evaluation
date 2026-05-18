using CineReserveWebAPI.DTOs;
using CineReserveWebAPI.Services;
using Microsoft.AspNetCore.Mvc;

namespace CineReserve.WebAPI.Controllers
{

    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthController(IAuthService authService) => _authService = authService;

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequestDto request)
        {
            try
            {
                if (await _authService.RegisterAsync(request))
                    return Ok(new { message = "Registration successful" });

                return BadRequest(new { error = "Username already exists" });
            }
            catch (Exception ex)
            {
                // This temporary hackathon catch block exposes the deep Entity Framework exception!
                return StatusCode(500, new
                {
                    error = "Database Crash!",
                    details = ex.Message,
                    inner = ex.InnerException?.Message
                });
            }
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequestDto request)
        {
            var response = await _authService.AuthenticateAsync(request);
            if (response == null)
                return Unauthorized(new { error = "Invalid credentials" });

            return Ok(response);
        }
    }
}