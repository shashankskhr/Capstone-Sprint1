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
    public class DiscountCouponApiController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DiscountCouponApiController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/DiscountCouponApi (Admin)
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAll()
        {
            var coupons = await _context.DiscountCoupons.ToListAsync();
            return Ok(coupons);
        }

        // POST: api/DiscountCouponApi (Admin creates coupon)
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create([FromBody] DiscountCoupon coupon)
        {
            _context.DiscountCoupons.Add(coupon);
            await _context.SaveChangesAsync();
            return Ok(coupon);
        }

        // POST: api/DiscountCouponApi/assign (Admin assigns to users)
        [HttpPost("assign")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> AssignToUsers([FromBody] AssignCouponDto dto)
        {
            foreach (var userId in dto.UserIds)
            {
                var exists = await _context.UserCoupons
                    .AnyAsync(uc => uc.UserId == userId && uc.CouponId == dto.CouponId);

                if (!exists)
                {
                    _context.UserCoupons.Add(new UserCoupon
                    {
                        UserId = userId,
                        CouponId = dto.CouponId
                    });
                }
            }
            await _context.SaveChangesAsync();
            return Ok(new { message = "Coupons assigned." });
        }

        // GET: api/DiscountCouponApi/my-coupons/{userId} (User views their coupons)
        [HttpGet("my-coupons/{userId}")]
        [Authorize]
        public async Task<IActionResult> MyCoupons(int userId)
        {
            var coupons = await _context.UserCoupons
                .Include(uc => uc.DiscountCoupon)
                .Where(uc => uc.UserId == userId && !uc.IsUsed)
                .Select(uc => uc.DiscountCoupon)
                .ToListAsync();

            return Ok(coupons);
        }

        // POST: api/DiscountCouponApi/validate
        [HttpPost("validate")]
        [Authorize]
        public async Task<IActionResult> Validate([FromBody] ValidateCouponDto dto)
        {
            var userCoupon = await _context.UserCoupons
                .Include(uc => uc.DiscountCoupon)
                .FirstOrDefaultAsync(uc =>
                    uc.UserId == dto.UserId &&
                    uc.DiscountCoupon!.CouponCode == dto.CouponCode &&
                    !uc.IsUsed);

            if (userCoupon == null)
                return BadRequest(new { message = "Invalid or expired coupon." });

            return Ok(new
            {
                discountPercent = userCoupon.DiscountCoupon!.DiscountPercent,
                couponId = userCoupon.CouponId
            });
        }
    }
}