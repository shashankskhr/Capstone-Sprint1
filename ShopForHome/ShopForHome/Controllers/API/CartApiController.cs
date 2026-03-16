using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopForHome.Data;
using ShopForHome.DTOs;
using ShopForHome.Models;

namespace ShopForHome.Controllers.API
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class CartApiController : ControllerBase
    {
        private readonly AppDbContext _context;

        public CartApiController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/CartApi/{userId}
        [HttpGet("{userId}")]
        public async Task<IActionResult> GetCart(int userId)
        {
            var cart = await _context.Carts
                .Include(c => c.Product)
                    .ThenInclude(p => p!.Category)
                .Where(c => c.UserId == userId)
                .ToListAsync();

            return Ok(cart);
        }

        // POST: api/CartApi
        [HttpPost]
        public async Task<IActionResult> AddToCart([FromBody] CartItemDto dto)
        {
            var existing = await _context.Carts
                .FirstOrDefaultAsync(c => c.UserId == dto.UserId && c.ProductId == dto.ProductId);

            if (existing != null)
            {
                existing.Quantity += dto.Quantity;
            }
            else
            {
                _context.Carts.Add(new Cart
                {
                    UserId = dto.UserId,
                    ProductId = dto.ProductId,
                    Quantity = dto.Quantity
                });
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Added to cart." });
        }

        // PUT: api/CartApi/{cartId}
        [HttpPut("{cartId}")]
        public async Task<IActionResult> UpdateQuantity(int cartId, [FromBody] UpdateQuantityDto dto)
        {
            var item = await _context.Carts.FindAsync(cartId);
            if (item == null) return NotFound();

            if (dto.Quantity <= 0)
            {
                _context.Carts.Remove(item);
            }
            else
            {
                item.Quantity = dto.Quantity;
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Cart updated." });
        }

        // DELETE: api/CartApi/{cartId}
        [HttpDelete("{cartId}")]
        public async Task<IActionResult> RemoveFromCart(int cartId)
        {
            var item = await _context.Carts.FindAsync(cartId);
            if (item == null) return NotFound();

            _context.Carts.Remove(item);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Removed from cart." });
        }
    }
}