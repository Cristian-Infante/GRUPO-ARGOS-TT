import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="min-h-screen bg-neutral-50">
      <!-- Header -->
      <header class="bg-white border-b border-neutral-200 fixed top-0 left-0 right-0 z-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between items-center h-16">
            <div class="flex items-center gap-3">
              <i class="fas fa-tasks text-neutral-700 text-xl"></i>
              <h1 class="text-lg font-semibold text-neutral-800">Task Manager</h1>
            </div>
            <nav class="hidden md:flex gap-1">
              <a routerLink="/tasks" routerLinkActive="bg-neutral-100" 
                 class="px-4 py-2 rounded-lg text-neutral-600 hover:text-neutral-800 hover:bg-neutral-100 transition-colors">
                <i class="fas fa-list-check mr-2"></i>Tareas
              </a>
              <a routerLink="/categories" routerLinkActive="bg-neutral-100"
                 class="px-4 py-2 rounded-lg text-neutral-600 hover:text-neutral-800 hover:bg-neutral-100 transition-colors">
                <i class="fas fa-folder mr-2"></i>Categorías
              </a>
            </nav>
            <button class="md:hidden p-2 rounded-lg hover:bg-neutral-100" (click)="toggleMenu()">
              <i class="fas fa-bars text-neutral-600"></i>
            </button>
          </div>
        </div>
      </header>

      <!-- Mobile Menu -->
      @if (menuOpen) {
        <div class="md:hidden fixed inset-0 z-40 bg-black/20" (click)="toggleMenu()"></div>
        <div class="md:hidden fixed top-16 left-0 right-0 z-50 bg-white border-b border-neutral-200 shadow-lg">
          <nav class="flex flex-col p-4 gap-2">
            <a routerLink="/tasks" routerLinkActive="bg-neutral-100" (click)="toggleMenu()"
               class="px-4 py-3 rounded-lg text-neutral-600 hover:text-neutral-800 hover:bg-neutral-100 transition-colors">
              <i class="fas fa-list-check mr-2"></i>Tareas
            </a>
            <a routerLink="/categories" routerLinkActive="bg-neutral-100" (click)="toggleMenu()"
               class="px-4 py-3 rounded-lg text-neutral-600 hover:text-neutral-800 hover:bg-neutral-100 transition-colors">
              <i class="fas fa-folder mr-2"></i>Categorías
            </a>
          </nav>
        </div>
      }

      <!-- Main Content -->
      <main class="pt-16 min-h-screen">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <router-outlet />
        </div>
      </main>
    </div>
  `
})
export class LayoutComponent {
  menuOpen = false;

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }
}
