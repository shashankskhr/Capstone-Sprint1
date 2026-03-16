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
    public class WishlistApiController : ControllerBase
    {
        private readonly AppDbContext _context;

        public WishlistApiController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("{userId}")]
        public async Task<IActionResult> GetWishlist(int userId)
        {
            var wishlist = await _context.Wishlists
                .Include(w => w.Product)
                .Where(w => w.UserId == userId)
                .ToListAsync();

            return Ok(wishlist);
        }

        [HttpPost]
        public async Task<IActionResult> AddToWishlist([FromBody] WishlistDto dto)
        {
            var exists = await _context.Wishlists
                .AnyAsync(w => w.UserId == dto.UserId && w.ProductId == dto.ProductId);

            if (exists)
                return BadRequest(new { message = "Already in wishlist." });

            _context.Wishlists.Add(new Wishlist
            {
                UserId = dto.UserId,
                ProductId = dto.ProductId
            });

            await _context.SaveChangesAsync();
            return Ok(new { message = "Added to wishlist." });
        }

        [HttpDelete("{wishlistId}")]
        public async Task<IActionResult> Remove(int wishlistId)
        {
            var item = await _context.Wishlists.FindAsync(wishlistId);
            if (item == null) return NotFound();

            _context.Wishlists.Remove(item);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Removed from wishlist." });
        }
    }
}