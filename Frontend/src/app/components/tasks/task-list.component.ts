import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TaskService, CategoryService } from '../../services';
import { Task, Category, TaskStatus } from '../../models';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 class="text-2xl font-semibold text-neutral-800">Tareas</h2>
          <p class="text-neutral-500 mt-1">Gestiona y organiza tus tareas</p>
        </div>
        <a routerLink="/tasks/new" class="btn btn-primary inline-flex items-center gap-2">
          <i class="fas fa-plus"></i>
          <span>Nueva Tarea</span>
        </a>
      </div>

      <!-- Filters Card -->
      <div class="card !p-4">
        <div class="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div class="flex items-center gap-2 text-neutral-500">
            <i class="fas fa-filter"></i>
            <span class="text-sm font-medium">Filtros:</span>
          </div>
          
          <div class="flex flex-col sm:flex-row gap-3 flex-1 w-full sm:w-auto">
            <!-- Status Filter -->
            <div class="flex items-center gap-2 flex-1 sm:flex-initial">
              <label class="text-sm text-neutral-500 whitespace-nowrap">Estado:</label>
              <select [(ngModel)]="filterStatus" class="select text-sm flex-1 sm:w-44">
                <option [ngValue]="null">Todos los estados</option>
                <option [ngValue]="TaskStatus.Pending">🟡 Pendiente</option>
                <option [ngValue]="TaskStatus.InProgress">🔵 En Progreso</option>
                <option [ngValue]="TaskStatus.Completed">🟢 Completada</option>
                <option [ngValue]="TaskStatus.Cancelled">⚫ Cancelada</option>
              </select>
            </div>

            <!-- Category Filter -->
            <div class="flex items-center gap-2 flex-1 sm:flex-initial">
              <label class="text-sm text-neutral-500 whitespace-nowrap">Categoría:</label>
              <select [(ngModel)]="filterCategory" class="select text-sm flex-1 sm:w-44">
                <option value="">Todas las categorías</option>
                @for (cat of categories(); track cat.id) {
                  <option [value]="cat.id">{{ cat.name }}</option>
                }
              </select>
            </div>
          </div>

          <!-- Clear Filters -->
          @if (filterStatus !== null || filterCategory) {
            <button (click)="clearFilters()" 
                    class="text-sm text-neutral-500 hover:text-neutral-700 flex items-center gap-1 transition-colors">
              <i class="fas fa-times"></i>
              Limpiar
            </button>
          }
        </div>

        <!-- Active Filters Tags -->
        @if (filterStatus !== null || filterCategory) {
          <div class="flex flex-wrap gap-2 mt-3 pt-3 border-t border-neutral-100">
            @if (filterStatus !== null) {
              <span class="inline-flex items-center gap-1 px-2 py-1 bg-neutral-100 text-neutral-600 rounded-full text-xs">
                {{ getStatusLabel(filterStatus) }}
                <button (click)="filterStatus = null" class="hover:text-neutral-800">
                  <i class="fas fa-times text-xs"></i>
                </button>
              </span>
            }
            @if (filterCategory) {
              <span class="inline-flex items-center gap-1 px-2 py-1 bg-neutral-100 text-neutral-600 rounded-full text-xs">
                {{ getCategoryName(filterCategory) }}
                <button (click)="filterCategory = ''" class="hover:text-neutral-800">
                  <i class="fas fa-times text-xs"></i>
                </button>
              </span>
            }
          </div>
        }
      </div>

      <!-- Results count -->
      @if (!loading()) {
        <p class="text-sm text-neutral-400">
          {{ filteredTasks().length }} {{ filteredTasks().length === 1 ? 'tarea' : 'tareas' }}
          @if (filterStatus !== null || filterCategory) {
            <span>encontradas</span>
          }
        </p>
      }

      <!-- Loading -->
      @if (loading()) {
        <div class="flex justify-center py-12">
          <i class="fas fa-spinner fa-spin text-2xl text-neutral-400"></i>
        </div>
      }

      <!-- Task List -->
      @if (!loading() && filteredTasks().length > 0) {
        <div class="grid gap-4">
          @for (task of filteredTasks(); track task.id) {
            <div class="card hover:shadow-md transition-shadow">
              <div class="flex flex-col sm:flex-row sm:items-center gap-4">
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-3">
                    <span [class]="getStatusClass(task.status)" class="w-3 h-3 rounded-full"></span>
                    <h3 class="font-medium text-neutral-800 truncate">{{ task.title }}</h3>
                  </div>
                  <p class="text-sm text-neutral-500 mt-1 line-clamp-2">{{ task.description }}</p>
                  <div class="flex flex-wrap items-center gap-3 mt-3 text-xs text-neutral-400">
                    <span class="inline-flex items-center gap-1">
                      <i class="fas fa-folder"></i>
                      {{ task.categoryName }}
                    </span>
                    <span class="inline-flex items-center gap-1" [class.text-red-500]="isOverdue(task)">
                      <i class="fas fa-calendar"></i>
                      {{ formatDate(task.dueDate) }}
                    </span>
                    <span class="inline-flex items-center gap-1">
                      <i class="fas fa-clock"></i>
                      {{ getStatusLabel(task.status) }}
                    </span>
                  </div>
                </div>
                <div class="flex items-center gap-2 sm:ml-auto">
                  <a [routerLink]="['/tasks', task.id, 'edit']" 
                     class="p-2 rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors">
                    <i class="fas fa-pen"></i>
                  </a>
                  <button (click)="deleteTask(task)" 
                          class="p-2 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </div>
            </div>
          }
        </div>
      }

      <!-- Empty State -->
      @if (!loading() && filteredTasks().length === 0) {
        <div class="card text-center py-12">
          <i class="fas fa-inbox text-4xl text-neutral-300 mb-4"></i>
          <h3 class="text-lg font-medium text-neutral-600 mb-2">No hay tareas</h3>
          <p class="text-neutral-400 mb-4">
            {{ tasks().length > 0 ? 'No hay tareas con los filtros seleccionados' : 'Comienza creando tu primera tarea' }}
          </p>
          @if (tasks().length === 0) {
            <a routerLink="/tasks/new" class="btn btn-primary inline-flex items-center gap-2">
              <i class="fas fa-plus"></i>
              <span>Nueva Tarea</span>
            </a>
          } @else {
            <button (click)="clearFilters()" class="btn btn-secondary inline-flex items-center gap-2">
              <i class="fas fa-times"></i>
              <span>Limpiar Filtros</span>
            </button>
          }
        </div>
      }
    </div>
  `
})
export class TaskListComponent implements OnInit {
  private taskService = inject(TaskService);
  private categoryService = inject(CategoryService);
  
  tasks = signal<Task[]>([]);
  categories = signal<Category[]>([]);
  loading = signal(true);
  filterStatus: TaskStatus | null = null;
  filterCategory: string = '';
  TaskStatus = TaskStatus;

  ngOnInit() {
    this.loadCategories();
    this.loadTasks();
  }

  loadCategories() {
    this.categoryService.getAll().subscribe({
      next: (cats) => this.categories.set(cats)
    });
  }

  loadTasks() {
    this.loading.set(true);
    this.taskService.getAll().subscribe({
      next: (tasks) => {
        this.tasks.set(tasks);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  filteredTasks(): Task[] {
    let result = this.tasks();
    
    if (this.filterStatus !== null) {
      result = result.filter(t => t.status === this.filterStatus);
    }
    
    if (this.filterCategory) {
      result = result.filter(t => t.categoryId === this.filterCategory);
    }
    
    return result;
  }

  clearFilters() {
    this.filterStatus = null;
    this.filterCategory = '';
  }

  getCategoryName(categoryId: string): string {
    const category = this.categories().find(c => c.id === categoryId);
    return category ? category.name : '';
  }

  deleteTask(task: Task) {
    if (confirm(`¿Estás seguro de eliminar "${task.title}"?`)) {
      this.taskService.delete(task.id).subscribe({
        next: () => this.loadTasks()
      });
    }
  }

  getStatusClass(status: TaskStatus): string {
    const classes: Record<TaskStatus, string> = {
      [TaskStatus.Pending]: 'bg-yellow-400',
      [TaskStatus.InProgress]: 'bg-blue-400',
      [TaskStatus.Completed]: 'bg-green-400',
      [TaskStatus.Cancelled]: 'bg-neutral-400'
    };
    return classes[status];
  }

  getStatusLabel(status: TaskStatus): string {
    const labels: Record<TaskStatus, string> = {
      [TaskStatus.Pending]: 'Pendiente',
      [TaskStatus.InProgress]: 'En Progreso',
      [TaskStatus.Completed]: 'Completada',
      [TaskStatus.Cancelled]: 'Cancelada'
    };
    return labels[status];
  }

  isOverdue(task: Task): boolean {
    return task.status !== TaskStatus.Completed && 
           task.status !== TaskStatus.Cancelled && 
           new Date(task.dueDate) < new Date();
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('es-ES', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    });
  }
}
