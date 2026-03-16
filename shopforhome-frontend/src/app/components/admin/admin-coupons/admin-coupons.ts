import { Component, OnInit } from '@angular/core';
import { CouponService } from '../../../services/coupon';
import { UserService } from '../../../services/user';

@Component({
  selector: 'app-admin-coupons',
  standalone: false,
  templateUrl: './admin-coupons.html'
})
export class AdminCouponsComponent implements OnInit {
  coupons: any[] = [];
  users: any[] = [];
  form = { couponCode: '', discountPercent: 0, expiryDate: '' };
  assignForm = { couponId: null, userIds: [] as number[] };
  message = '';

  constructor(
    private couponService: CouponService,
    private userService: UserService
  ) {}

  ngOnInit() {
    this.couponService.getAllCoupons().subscribe(c => this.coupons = c);
    this.userService.getUsers().subscribe(u => this.users = u);
  }

  createCoupon() {
    this.couponService.createCoupon(this.form).subscribe(() => {
      this.message = 'Coupon created!';
      this.couponService.getAllCoupons().subscribe(c => this.coupons = c);
    });
  }

  toggleUser(userId: number, event: any) {
    if (event.target.checked) {
      this.assignForm.userIds.push(userId);
    } else {
      this.assignForm.userIds = this.assignForm.userIds.filter(id => id !== userId);
    }
  }

  assignCoupon() {
    this.couponService.assignCoupon(this.assignForm).subscribe(() => {
      this.message = 'Coupon assigned to selected users!';
    });
  }
}