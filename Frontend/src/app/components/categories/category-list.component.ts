import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CategoryService } from '../../services';
import { Category } from '../../models';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 class="text-2xl font-semibold text-neutral-800">Categorías</h2>
          <p class="text-neutral-500 mt-1">Organiza tus tareas por categorías</p>
        </div>
        <a routerLink="/categories/new" class="btn btn-primary inline-flex items-center gap-2">
          <i class="fas fa-plus"></i>
          <span>Nueva Categoría</span>
        </a>
      </div>

      <!-- Loading -->
      @if (loading()) {
        <div class="flex justify-center py-12">
          <i class="fas fa-spinner fa-spin text-2xl text-neutral-400"></i>
        </div>
      }

      <!-- Category Grid -->
      @if (!loading() && categories().length > 0) {
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          @for (category of categories(); track category.id) {
            <div class="card hover:shadow-md transition-shadow group">
              <div class="flex items-start justify-between">
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-lg bg-neutral-100 flex items-center justify-center">
                      <i class="fas fa-folder text-neutral-500"></i>
                    </div>
                    <h3 class="font-medium text-neutral-800 truncate">{{ category.name }}</h3>
                  </div>
                  <p class="text-sm text-neutral-500 mt-3 line-clamp-2">{{ category.description || 'Sin descripción' }}</p>
                </div>
                <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <a [routerLink]="['/categories', category.id, 'edit']"
                     class="p-2 rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors">
                    <i class="fas fa-pen text-sm"></i>
                  </a>
                  <button (click)="deleteCategory(category)"
                          class="p-2 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                    <i class="fas fa-trash text-sm"></i>
                  </button>
                </div>
              </div>
            </div>
          }
        </div>
      }

      <!-- Empty State -->
      @if (!loading() && categories().length === 0) {
        <div class="card text-center py-12">
          <i class="fas fa-folder-open text-4xl text-neutral-300 mb-4"></i>
          <h3 class="text-lg font-medium text-neutral-600 mb-2">No hay categorías</h3>
          <p class="text-neutral-400 mb-4">Crea categorías para organizar tus tareas</p>
          <a routerLink="/categories/new" class="btn btn-primary inline-flex items-center gap-2">
            <i class="fas fa-plus"></i>
            <span>Nueva Categoría</span>
          </a>
        </div>
      }
    </div>
  `
})
export class CategoryListComponent implements OnInit {
  private categoryService = inject(CategoryService);
  
  categories = signal<Category[]>([]);
  loading = signal(true);

  ngOnInit() {
    this.loadCategories();
  }

  loadCategories() {
    this.loading.set(true);
    this.categoryService.getAll().subscribe({
      next: (categories) => {
        this.categories.set(categories);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  deleteCategory(category: Category) {
    if (confirm(`¿Estás seguro de eliminar "${category.name}"? Las tareas asociadas perderán esta categoría.`)) {
      this.categoryService.delete(category.id).subscribe({
        next: () => this.loadCategories()
      });
    }
  }
}
