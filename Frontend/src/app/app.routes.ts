import { Routes } from '@angular/router';
import { LayoutComponent } from './components/layout/layout.component';
import { TaskListComponent } from './components/tasks/task-list.component';
import { TaskFormComponent } from './components/tasks/task-form.component';
import { CategoryListComponent } from './components/categories/category-list.component';
import { CategoryFormComponent } from './components/categories/category-form.component';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: '', redirectTo: 'tasks', pathMatch: 'full' },
      { path: 'tasks', component: TaskListComponent },
      { path: 'tasks/new', component: TaskFormComponent },
      { path: 'tasks/:id/edit', component: TaskFormComponent },
      { path: 'categories', component: CategoryListComponent },
      { path: 'categories/new', component: CategoryFormComponent },
      { path: 'categories/:id/edit', component: CategoryFormComponent }
    ]
  }
];
