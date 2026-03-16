import { Component, OnInit } from '@angular/core';
import { WishlistService } from '../../services/wishlist';
import { CartService } from '../../services/cart';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-wishlist',
  standalone: false,
  templateUrl: './wishlist.html'
})
export class WishlistComponent implements OnInit {
  wishlistItems: any[] = [];
  userId: number = 0;
  message = '';

  constructor(
    private wishlistService: WishlistService,
    private cartService: CartService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    const user = this.authService.getUser();
    this.userId = user.userId;
    this.loadWishlist();
  }

  loadWishlist() {
    this.wishlistService.getWishlist(this.userId).subscribe(items => this.wishlistItems = items);
  }

  remove(wishlistId: number) {
    this.wishlistService.removeFromWishlist(wishlistId).subscribe(() => this.loadWishlist());
  }

  moveToCart(item: any) {
    this.cartService.addToCart({
      userId: this.userId,
      productId: item.productId,
      quantity: 1
    }).subscribe(() => {
      this.message = `${item.product.productName} moved to cart!`;
      this.remove(item.wishlistId);
    });
  }
}