using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopForHome.Data;
using ShopForHome.Models;
using ShopForHome.DTOs;

namespace ShopForHome.Controllers.API
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class OrdersApiController : ControllerBase
    {
        private readonly AppDbContext _context;

        public OrdersApiController(AppDbContext context)
        {
            _context = context;
        }

        [HttpPost]
        public async Task<IActionResult> PlaceOrder([FromBody] PlaceOrderDto dto)
        {
            var cartItems = await _context.Carts
                .Include(c => c.Product)
                .Where(c => c.UserId == dto.UserId)
                .ToListAsync();

            if (!cartItems.Any())
                return BadRequest(new { message = "Cart is empty." });

            decimal total = cartItems.Sum(c => c.Product!.Price * c.Quantity);
            decimal discount = 0;

            if (dto.CouponId.HasValue)
            {
                var userCoupon = await _context.UserCoupons
                    .Include(uc => uc.DiscountCoupon)
                    .FirstOrDefaultAsync(uc =>
                        uc.UserId == dto.UserId &&
                        uc.CouponId == dto.CouponId &&
                        !uc.IsUsed);

                if (userCoupon != null)
                {
                    discount = total * (userCoupon.DiscountCoupon!.DiscountPercent / 100);
                    userCoupon.IsUsed = true;
                }
            }

            var order = new Order
            {
                UserId = dto.UserId,
                TotalAmount = total - discount,
                DiscountApplied = discount
            };

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            foreach (var item in cartItems)
            {
                _context.OrderItems.Add(new OrderItem
                {
                    OrderId = order.OrderId,
                    ProductId = item.ProductId,
                    Quantity = item.Quantity,
                    UnitPrice = item.Product!.Price
                });

                // Reduce stock
                item.Product.Stock -= item.Quantity;
            }

            // Clear cart
            _context.Carts.RemoveRange(cartItems);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Order placed successfully.", orderId = order.OrderId });
        }

        [HttpGet("user/{userId}")]
        public async Task<IActionResult> GetUserOrders(int userId)
        {
            var orders = await _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .Where(o => o.UserId == userId)
                .ToListAsync();

            return Ok(orders);
        }
    }
}