import { Component, inject, input, OnInit, signal } from '@angular/core';
import { AbstractControl, FormGroup, FormControl, ValidationErrors, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ProductService } from '../product.service';

function skuFormat(control: AbstractControl): ValidationErrors | null {
  const valid = /^[A-Z]{2}-\d+$/.test(control.value ?? '');
  return valid ? null : { skuFormat: true };
}

@Component({
  selector: 'app-product-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './product-form.html',
})
export class ProductForm implements OnInit {
  id = input<string>();
  private productService = inject(ProductService);
  private router = inject(Router);
  errorMessage = signal<string | null>(null);
  submitting = signal(false);

  productForm = new FormGroup({
    name:  new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    sku:   new FormControl('', { nonNullable: true, validators: [Validators.required, skuFormat] }),
    price: new FormControl(0,  { nonNullable: true, validators: [Validators.required, Validators.min(0.01)] }),
  });

  ngOnInit() {
    const id = this.id();
    if (!id) return;
    this.productService.getById(Number(id)).subscribe({
      next: (product) => this.productForm.patchValue({ name: product.name, sku: product.sku, price: product.price }),
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(err.status === 404 ? 'Product not found.' : 'Failed to load product.');
      },
    });
  }

  onSubmit() {
    if (this.productForm.invalid) return;
    this.submitting.set(true);
    this.errorMessage.set(null);
    const id = this.id();
    if (id) {
      this.productService.update(Number(id), this.productForm.getRawValue()).subscribe({
        next: () => { this.submitting.set(false); this.router.navigate(['/products', id]); },
        error: (err: HttpErrorResponse) => {
          this.submitting.set(false);
          this.errorMessage.set(err.status === 409 ? 'SKU already exists.' : 'Failed to save product.');
        },
      });
    } else {
      this.productService.create(this.productForm.getRawValue()).subscribe({
        next: (created) => { this.submitting.set(false); this.router.navigate(['/products', created.id]); },
        error: (err: HttpErrorResponse) => {
          this.submitting.set(false);
          this.errorMessage.set(err.status === 409 ? 'SKU already exists.' : 'Failed to create product.');
        },
      });
    }
  }
}
