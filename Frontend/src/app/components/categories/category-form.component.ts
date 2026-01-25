import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../../services';
import { CreateCategory } from '../../models';

@Component({
  selector: 'app-category-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="max-w-xl mx-auto">
      <div class="mb-6">
        <a routerLink="/categories" class="inline-flex items-center gap-2 text-neutral-500 hover:text-neutral-700 transition-colors">
          <i class="fas fa-arrow-left"></i>
          <span>Volver a categorías</span>
        </a>
      </div>

      <div class="card">
        <h2 class="text-xl font-semibold text-neutral-800 mb-6">
          {{ isEdit() ? 'Editar Categoría' : 'Nueva Categoría' }}
        </h2>

        <form (ngSubmit)="onSubmit()" class="space-y-5">
          <div>
            <label class="label">Nombre</label>
            <input type="text" [(ngModel)]="form.name" name="name" 
                   class="input" placeholder="Nombre de la categoría" required>
          </div>

          <div>
            <label class="label">Descripción</label>
            <textarea [(ngModel)]="form.description" name="description" 
                      class="input min-h-24 resize-none" placeholder="Describe la categoría..."></textarea>
          </div>

          <div class="flex justify-end gap-3 pt-4">
            <a routerLink="/categories" class="btn btn-secondary">Cancelar</a>
            <button type="submit" class="btn btn-primary" [disabled]="submitting()">
              @if (submitting()) {
                <i class="fas fa-spinner fa-spin mr-2"></i>
              }
              {{ isEdit() ? 'Guardar Cambios' : 'Crear Categoría' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class CategoryFormComponent implements OnInit {
  private categoryService = inject(CategoryService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  isEdit = signal(false);
  submitting = signal(false);
  categoryId: string | null = null;

  form: CreateCategory = {
    name: '',
    description: ''
  };

  ngOnInit() {
    this.categoryId = this.route.snapshot.paramMap.get('id');
    if (this.categoryId) {
      this.isEdit.set(true);
      this.categoryService.getById(this.categoryId).subscribe(category => {
        this.form.name = category.name;
        this.form.description = category.description;
      });
    }
  }

  onSubmit() {
    if (!this.form.name) return;

    this.submitting.set(true);

    if (this.isEdit() && this.categoryId) {
      this.categoryService.update(this.categoryId, this.form).subscribe({
        next: () => this.router.navigate(['/categories']),
        error: () => this.submitting.set(false)
      });
    } else {
      this.categoryService.create(this.form).subscribe({
        next: () => this.router.navigate(['/categories']),
        error: () => this.submitting.set(false)
      });
    }
  }
}
