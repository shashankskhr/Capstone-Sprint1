namespace ShopForHome.Models
{
    public class DiscountCoupon
    {
        public int DiscountCouponId { get; set; }
        public string CouponCode { get; set; } = string.Empty;
        public decimal DiscountPercent { get; set; }
        public DateTime? ExpiryDate { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.Now;

        public ICollection<UserCoupon> UserCoupons { get; set; } = new List<UserCoupon>();
    }
}