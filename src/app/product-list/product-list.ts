import { Component, inject, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { ProductCard } from '../product-card/product-card';
import { ProductService, Product } from '../product.service';

@Component({
  selector: 'app-product-list',
  imports: [RouterLink, ProductCard],
  templateUrl: './product-list.html',
})
export class ProductList implements OnInit {
  private productService = inject(ProductService);
  products = signal<Product[]>([]);
  errorMessage = signal<string | null>(null);
  loading = signal(false);

  ngOnInit() {
    this.loading.set(true);
    this.productService.getAll().subscribe({
      next: (data) => {
        this.products.set(data);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        if (err.status === 0) {
          this.errorMessage.set('Could not reach the server. Is it running?');
        } else {
          this.errorMessage.set(`Failed to load products (${err.status}).`);
        }
        this.loading.set(false);
      },
    });
  }
}
