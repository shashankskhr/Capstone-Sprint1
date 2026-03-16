import { Component, OnInit } from '@angular/core';
import { ProductService } from '../../../services/product';

@Component({
  selector: 'app-admin-stock',
  standalone: false,
  templateUrl: './admin-stock.html'
})
export class AdminStockComponent implements OnInit {
  lowStockProducts: any[] = [];

  constructor(private productService: ProductService) {}

  ngOnInit() {
    this.productService.getLowStock().subscribe(p => this.lowStockProducts = p);
  }
}