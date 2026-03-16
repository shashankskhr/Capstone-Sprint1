import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CartService } from '../../services/cart';
import { OrderService } from '../../services/order';
import { CouponService } from '../../services/coupon';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-checkout',
  standalone: false,
  templateUrl: './checkout.html'
})
export class CheckoutComponent implements OnInit {
  cartItems: any[] = [];
  userId: number = 0;
  couponCode = '';
  couponId: number | null = null;
  discountPercent = 0;
  message = '';
  error = '';

  constructor(
    private cartService: CartService,
    private orderService: OrderService,
    private couponService: CouponService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    const user = this.authService.getUser();
    this.userId = user.userId;
    this.cartService.getCart(this.userId).subscribe(items => this.cartItems = items);
  }

  getSubtotal(): number {
    return this.cartItems.reduce((s, i) => s + i.product.price * i.quantity, 0);
  }

  getDiscount(): number {
    return this.getSubtotal() * (this.discountPercent / 100);
  }

  getTotal(): number {
    return this.getSubtotal() - this.getDiscount();
  }

  applyCoupon() {
    this.couponService.validateCoupon({
      userId: this.userId,
      couponCode: this.couponCode
    }).subscribe({
      next: (res: any) => {
        this.discountPercent = res.discountPercent;
        this.couponId = res.couponId;
        this.message = `Coupon applied! ${res.discountPercent}% off.`;
      },
      error: (err) => this.error = err.error?.message || 'Invalid coupon.'
    });
  }

  placeOrder() {
    this.orderService.placeOrder({
      userId: this.userId,
      couponId: this.couponId
    }).subscribe({
      next: () => {
        this.message = 'Order placed successfully!';
        setTimeout(() => this.router.navigate(['/orders']), 1500);
      },
      error: () => this.error = 'Failed to place order.'
    });
  }
}