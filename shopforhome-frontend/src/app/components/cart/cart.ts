import { Component, OnInit } from '@angular/core';
import { CartService } from '../../services/cart';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-cart',
  standalone: false,
  templateUrl: './cart.html'
})
export class CartComponent implements OnInit {
  cartItems: any[] = [];
  userId: number = 0;

  constructor(
    private cartService: CartService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    const user = this.authService.getUser();
    this.userId = user.userId;
    this.loadCart();
  }

  loadCart() {
    this.cartService.getCart(this.userId).subscribe(items => this.cartItems = items);
  }

  updateQty(cartId: number, qty: number) {
    this.cartService.updateQuantity(cartId, qty).subscribe(() => this.loadCart());
  }

  remove(cartId: number) {
    this.cartService.removeFromCart(cartId).subscribe(() => this.loadCart());
  }

  getTotal(): number {
    return this.cartItems.reduce((sum, item) =>
      sum + item.product.price * item.quantity, 0);
  }
}