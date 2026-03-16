import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ProductService } from '../../services/product';
import { CartService } from '../../services/cart';
import { WishlistService } from '../../services/wishlist';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-product-detail',
  standalone: false,
  templateUrl: './product-detail.html'
})
export class ProductDetailComponent implements OnInit {
  product: any = null;
  quantity = 1;
  message = '';
  error = '';

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private cartService: CartService,
    private wishlistService: WishlistService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    const id = +this.route.snapshot.paramMap.get('id')!;
    this.productService.getProduct(id).subscribe(p => this.product = p);
  }

  addToCart() {
    const user = this.authService.getUser();
    if (!user) { this.error = 'Please login to add to cart.'; return; }

    this.cartService.addToCart({
      userId: user.userId,
      productId: this.product.productId,
      quantity: this.quantity
    }).subscribe({
      next: () => this.message = 'Added to cart!',
      error: () => this.error = 'Failed to add to cart.'
    });
  }

  addToWishlist() {
    const user = this.authService.getUser();
    if (!user) { this.error = 'Please login.'; return; }

    this.wishlistService.addToWishlist({
      userId: user.userId,
      productId: this.product.productId
    }).subscribe({
      next: () => this.message = 'Added to wishlist!',
      error: (err) => this.error = err.error?.message || 'Failed.'
    });
  }
}