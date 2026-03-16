namespace ShopForHome.DTOs
{
    public class AssignCouponDto
    {
        public List<int> UserIds { get; set; } = new();
        public int CouponId { get; set; }
    }
}