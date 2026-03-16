import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ProductService } from '../../services/product';

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.html'
})
export class HomeComponent implements OnInit {
  categories: any[] = [];
  featuredProducts: any[] = [];

  constructor(private productService: ProductService, private router: Router) {}

  ngOnInit() {
    this.productService.getCategories().subscribe(c => this.categories = c);
    this.productService.getProducts().subscribe(p => this.featuredProducts = p.slice(0, 6));
  }

  browseByCategory(categoryId: number) {
    this.router.navigate(['/products'], { queryParams: { categoryId } });
  }
}