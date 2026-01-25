export enum TaskStatus {
  Pending = 'Pending',
  InProgress = 'InProgress',
  Completed = 'Completed',
  Cancelled = 'Cancelled'
}

export interface Task {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  status: TaskStatus;
  dueDate: Date;
  rowVersion: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTask {
  title: string;
  description: string;
  categoryId: string;
  status: TaskStatus;
  dueDate: Date;
}

export interface UpdateTask {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  status: TaskStatus;
  dueDate: Date;
  rowVersion: string;
}
