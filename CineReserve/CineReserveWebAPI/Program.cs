using Asp.Versioning;
using CineReserve.Infrastructure.Data;
using CineReserve.Infrastructure.Repositories;
using CineReserveWebAPI.Middleware;
using CineReserveWebAPI.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.OpenApi;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using Scalar.AspNetCore;
using System.Text;
using System.Threading.RateLimiting;

var builder = WebApplication.CreateBuilder(args);

// ==========================================
// 1. DATABASE & REPOSITORY CONFIGURATION
// ==========================================
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddScoped<IBookingRepository, BookingRepository>();
builder.Services.AddScoped<IAuthService, AuthService>();

builder.Services.AddControllers();

// ==========================================
// 2. NETWORKING & SECURITY (Rate Limiting)
// ==========================================
builder.Services.AddRateLimiter(options =>
{
    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.User.Identity?.Name ?? httpContext.Connection.RemoteIpAddress?.ToString() ?? "anonymous",
            factory: partition => new FixedWindowRateLimiterOptions
            {
                AutoReplenishment = true,
                PermitLimit = 20, // 20 requests per 10 seconds to prevent bot-booking
                QueueLimit = 0,
                Window = TimeSpan.FromSeconds(10)
            }));
});

// ==========================================
// 3. API VERSIONING
// ==========================================
builder.Services.AddApiVersioning(options =>
{
    options.DefaultApiVersion = new ApiVersion(1, 0);
    options.AssumeDefaultVersionWhenUnspecified = true;
    options.ReportApiVersions = true;
    options.ApiVersionReader = new UrlSegmentApiVersionReader();
}).AddApiExplorer(options =>
{
    options.GroupNameFormat = "'v'VVV";
    options.SubstituteApiVersionInUrl = true;
});

// ==========================================
// 4. JWT AUTHENTICATION
// ==========================================
var jwtKey = builder.Configuration["Jwt:Key"] ?? "SuperSecretHackathonLongKey123456789!";
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = false,
            ValidateAudience = false,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
    });

builder.Services.AddAuthorization();

// ==========================================
// 5. NATIVE OPENAPI (.NET 10 Approach)
// ==========================================
builder.Services.AddOpenApi(options =>
{
    options.AddDocumentTransformer((document, context, cancellationToken) =>
    {
        var schemeName = "Bearer";

        var scheme = new OpenApiSecurityScheme
        {
            Type = SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT",
            Description = "Enter your JWT Token here",
            In = ParameterLocation.Header
        };

        document.Components ??= new OpenApiComponents();

        // FIX 1: Removed .Interfaces. IOpenApiSecurityScheme is now directly in Microsoft.OpenApi
        document.Components.SecuritySchemes ??= new Dictionary<string, IOpenApiSecurityScheme>();

        document.Components.SecuritySchemes.Add(schemeName, scheme);

        // FIX 2: Removed .Models. OpenApiSecuritySchemeReference is now directly in Microsoft.OpenApi
        var requirement = new OpenApiSecurityRequirement
        {
            [new OpenApiSecuritySchemeReference(schemeName)] = new List<string>()
        };

        if (document.Paths != null)
        {
            foreach (var path in document.Paths.Values)
            {
                if (path.Operations != null)
                {
                    foreach (var operation in path.Operations.Values)
                    {
                        operation.Security ??= new List<OpenApiSecurityRequirement>();
                        operation.Security.Add(requirement);
                    }
                }
            }
        }

        return Task.CompletedTask;
    });
});
var app = builder.Build();

// ==========================================
// 6. MIDDLEWARE PIPELINE
// ==========================================

// 6a. Global Exception Handler MUST be first to catch everything below it
app.UseMiddleware<GlobalExceptionMiddleware>();

if (app.Environment.IsDevelopment())
{
    // Generate the openapi.json endpoint
    app.MapOpenApi();

    // Serve the modern Scalar UI at /scalar
    app.MapScalarApiReference(options =>
    {
        options.WithTitle("CineReserve Engine API");
        options.WithDefaultHttpClient(ScalarTarget.CSharp, ScalarClient.HttpClient);
    });
}

app.UseHttpsRedirection();

app.UseCors(policy => policy
    .WithOrigins("http://localhost:4200") // Angular default
    .AllowAnyMethod()
    .AllowAnyHeader());

app.UseRateLimiter();

// Auth MUST come before MapControllers
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();