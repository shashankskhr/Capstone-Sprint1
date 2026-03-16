import { Component, OnInit } from '@angular/core';
import { ProductService } from '../../../services/product';

@Component({
  selector: 'app-admin-products',
  standalone: false,
  templateUrl: './admin-products.html'
})
export class AdminProductsComponent implements OnInit {

  products: any[] = [];
  categories: any[] = [];
  message = '';
  error = '';
  csvFile: File | null = null;
  editMode = false;
  editId: number | null = null;

  form: any = this.emptyForm();

  constructor(private productService: ProductService) {}

  ngOnInit() {
    this.loadProducts();
    this.loadCategories();
  }

  emptyForm() {
    return {
      productName: '',
      description: '',
      price: 0,
      stock: 0,
      rating: 0,
      imageUrl: '',
      categoryId: null
    };
  }

  loadCategories() {
    this.productService.getCategories().subscribe({
      next: (c) => {
        console.log('Categories:', c);
        this.categories = c;
      },
      error: (err) => console.log('Category error:', err)
    });
  }

  loadProducts() {
    this.productService.getProducts().subscribe({
      next: (p) => {
        console.log('Products loaded:', p);
        this.products = p;
      },
      error: (err) => {
        console.log('Product load error:', err);
        this.error = 'Failed to load products.';
      }
    });
  }

  save() {
    this.message = '';
    this.error = '';

    console.log('Saving product:', this.form); // debug

    if (!this.form.productName || !this.form.categoryId) {
      this.error = 'Product name and category are required.';
      return;
    }

    // Convert to proper types
    const payload = {
      productName: this.form.productName,
      description: this.form.description,
      price: parseFloat(this.form.price),
      stock: parseInt(this.form.stock),
      rating: parseFloat(this.form.rating),
      imageUrl: this.form.imageUrl,
      categoryId: parseInt(this.form.categoryId)
    };

    console.log('Payload:', payload); // debug

    if (this.editMode && this.editId) {
      this.productService.updateProduct(this.editId, payload).subscribe({
        next: (res) => {
          console.log('Update response:', res);
          this.message = 'Product updated successfully!';
          this.resetForm();
          this.loadProducts();
        },
        error: (err) => {
          console.log('Update error:', err);
          this.error = err.error?.message || 'Failed to update product.';
        }
      });
    } else {
      this.productService.createProduct(payload).subscribe({
        next: (res) => {
          console.log('Create response:', res);
          this.message = 'Product added successfully!';
          this.resetForm();
          this.loadProducts(); // reload list
        },
        error: (err) => {
          console.log('Create error:', err);
          this.error = err.error?.message || 'Failed to add product.';
        }
      });
    }
  }

  edit(p: any) {
    this.editMode = true;
    this.editId = p.productId;
    this.form = {
      productName: p.productName,
      description: p.description,
      price: p.price,
      stock: p.stock,
      rating: p.rating,
      imageUrl: p.imageUrl,
      categoryId: p.categoryId
    };
    window.scrollTo(0, 0);
  }

  delete(id: number) {
    if (confirm('Are you sure you want to delete this product?')) {
      this.productService.deleteProduct(id).subscribe({
        next: () => {
          this.message = 'Product deleted.';
          this.loadProducts();
        },
        error: (err) => {
          console.log('Delete error:', err);
          this.error = 'Failed to delete product.';
        }
      });
    }
  }

  resetForm() {
    this.form = this.emptyForm();
    this.editMode = false;
    this.editId = null;
  }

  onCsvSelected(event: any) {
    this.csvFile = event.target.files[0];
  }

  uploadCsv() {
    if (!this.csvFile) {
      this.error = 'Please select a CSV file first.';
      return;
    }
    this.productService.uploadCsv(this.csvFile).subscribe({
      next: (res: any) => {
        this.message = res.message;
        this.loadProducts();
      },
      error: (err) => {
        console.log('CSV upload error:', err);
        this.error = 'CSV upload failed.';
      }
    });
  }
}