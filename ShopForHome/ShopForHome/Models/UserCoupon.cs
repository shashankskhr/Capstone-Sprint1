namespace ShopForHome.Models
{
    public class UserCoupon
    {
        public int UserCouponId { get; set; }
        public int UserId { get; set; }
        public int CouponId { get; set; }
        public bool IsUsed { get; set; } = false;

        public User? User { get; set; }
        public DiscountCoupon? DiscountCoupon { get; set; }
    }
}