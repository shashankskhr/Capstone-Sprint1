import { Component, OnInit } from '@angular/core';
import { OrderService } from '../../services/order';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-orders',
  standalone: false,
  templateUrl: './orders.html'
})
export class OrdersComponent implements OnInit {
  orders: any[] = [];

  constructor(
    private orderService: OrderService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    const user = this.authService.getUser();
    this.orderService.getUserOrders(user.userId).subscribe(o => this.orders = o);
  }
}