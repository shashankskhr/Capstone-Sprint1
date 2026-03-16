using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopForHome.Data;
using ShopForHome.DTOs;

namespace ShopForHome.Controllers.API
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class SalesReportApiController : ControllerBase
    {
        private readonly AppDbContext _context;

        public SalesReportApiController(AppDbContext context)
        {
            _context = context;
        }

        // POST: api/SalesReportApi
        [HttpPost]
        public async Task<IActionResult> GetReport([FromBody] SalesReportDto dto)
        {
            var orders = await _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .Include(o => o.User)
                .Where(o => o.OrderDate >= dto.FromDate && o.OrderDate <= dto.ToDate)
                .ToListAsync();

            var report = new
            {
                TotalOrders = orders.Count,
                TotalRevenue = orders.Sum(o => o.TotalAmount),
                TotalDiscount = orders.Sum(o => o.DiscountApplied),
                Orders = orders.Select(o => new
                {
                    o.OrderId,
                    o.OrderDate,
                    o.Status,
                    o.TotalAmount,
                    o.DiscountApplied,
                    CustomerName = o.User!.FullName,
                    Items = o.OrderItems.Select(oi => new
                    {
                        oi.Product!.ProductName,
                        oi.Quantity,
                        oi.UnitPrice
                    })
                })
            };

            return Ok(report);
        }
    }
}