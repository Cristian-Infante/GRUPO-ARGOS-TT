import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TaskService, CategoryService } from '../../services';
import { Task, CreateTask, UpdateTask, Category, TaskStatus } from '../../models';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="max-w-2xl mx-auto">
      <div class="mb-6">
        <a routerLink="/tasks" class="inline-flex items-center gap-2 text-neutral-500 hover:text-neutral-700 transition-colors">
          <i class="fas fa-arrow-left"></i>
          <span>Volver a tareas</span>
        </a>
      </div>

      <div class="card">
        <h2 class="text-xl font-semibold text-neutral-800 mb-6">
          {{ isEdit() ? 'Editar Tarea' : 'Nueva Tarea' }}
        </h2>

        <form (ngSubmit)="onSubmit()" class="space-y-5">
          <div>
            <label class="label">Título</label>
            <input type="text" [(ngModel)]="form.title" name="title" 
                   class="input" placeholder="Nombre de la tarea" required>
          </div>

          <div>
            <label class="label">Descripción</label>
            <textarea [(ngModel)]="form.description" name="description" 
                      class="input min-h-24 resize-none" placeholder="Describe la tarea..."></textarea>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="label">Categoría</label>
              <select [(ngModel)]="form.categoryId" name="categoryId" class="select" required>
                <option value="">Selecciona una categoría</option>
                @for (cat of categories(); track cat.id) {
                  <option [value]="cat.id">{{ cat.name }}</option>
                }
              </select>
            </div>

            <div>
              <label class="label">Fecha de Vencimiento</label>
              <input type="date" [(ngModel)]="form.dueDate" name="dueDate" class="input" required>
            </div>
          </div>

          <div>
            <label class="label">Estado</label>
            <div class="flex flex-wrap gap-2">
              @for (status of statusOptions; track status.value) {
                <button type="button" (click)="form.status = status.value"
                        [class.bg-neutral-800]="form.status === status.value"
                        [class.text-white]="form.status === status.value"
                        class="px-3 py-1.5 rounded-full text-sm font-medium border border-neutral-300 hover:bg-neutral-100 transition-colors">
                  {{ status.label }}
                </button>
              }
            </div>
          </div>

          <div class="flex justify-end gap-3 pt-4">
            <a routerLink="/tasks" class="btn btn-secondary">Cancelar</a>
            <button type="submit" class="btn btn-primary" [disabled]="submitting()">
              @if (submitting()) {
                <i class="fas fa-spinner fa-spin mr-2"></i>
              }
              {{ isEdit() ? 'Guardar Cambios' : 'Crear Tarea' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class TaskFormComponent implements OnInit {
  private taskService = inject(TaskService);
  private categoryService = inject(CategoryService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  categories = signal<Category[]>([]);
  isEdit = signal(false);
  submitting = signal(false);
  taskId: string | null = null;
  rowVersion: string = '';

  form = {
    title: '',
    description: '',
    categoryId: '',
    status: TaskStatus.Pending,
    dueDate: ''
  };

  statusOptions = [
    { value: TaskStatus.Pending, label: 'Pendiente' },
    { value: TaskStatus.InProgress, label: 'En Progreso' },
    { value: TaskStatus.Completed, label: 'Completada' },
    { value: TaskStatus.Cancelled, label: 'Cancelada' }
  ];

  ngOnInit() {
    this.categoryService.getAll().subscribe(cats => this.categories.set(cats));
    
    this.taskId = this.route.snapshot.paramMap.get('id');
    if (this.taskId) {
      this.isEdit.set(true);
      this.taskService.getById(this.taskId).subscribe(task => {
        this.form.title = task.title;
        this.form.description = task.description;
        this.form.categoryId = task.categoryId;
        this.form.status = task.status;
        this.form.dueDate = new Date(task.dueDate).toISOString().split('T')[0];
        this.rowVersion = task.rowVersion;
      });
    } else {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      this.form.dueDate = tomorrow.toISOString().split('T')[0];
    }
  }

  onSubmit() {
    if (!this.form.title || !this.form.categoryId || !this.form.dueDate) return;

    this.submitting.set(true);

    if (this.isEdit() && this.taskId) {
      const updateTask: UpdateTask = {
        id: this.taskId,
        title: this.form.title,
        description: this.form.description,
        categoryId: this.form.categoryId,
        status: this.form.status,
        dueDate: new Date(this.form.dueDate),
        rowVersion: this.rowVersion
      };
      this.taskService.update(this.taskId, updateTask).subscribe({
        next: () => this.router.navigate(['/tasks']),
        error: () => this.submitting.set(false)
      });
    } else {
      const createTask: CreateTask = {
        title: this.form.title,
        description: this.form.description,
        categoryId: this.form.categoryId,
        status: this.form.status,
        dueDate: new Date(this.form.dueDate)
      };
      this.taskService.create(createTask).subscribe({
        next: () => this.router.navigate(['/tasks']),
        error: () => this.submitting.set(false)
      });
    }
  }
}
