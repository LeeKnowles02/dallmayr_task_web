import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Avatar } from '../../../shared/components/avatar/avatar';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge';
import { EnumLabelPipe } from '../../../shared/pipes/enum-label.pipe';
import { TasksApiService } from '../../../core/api/tasks-api.service';
import { CustomersApiService } from '../../../core/api/customers-api.service';
import { TechniciansApiService } from '../../../core/api/technicians-api.service';
import { getApiErrorMessage } from '../../../core/api/api-error';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { TaskItem, TaskHistory, TaskStatus, TaskType, TaskPriority, Customer, Technician } from '../../../shared/models/models';

@Component({
  selector: 'app-task-detail',
  imports: [RouterLink, DatePipe, FormsModule, Avatar, StatusBadge, EnumLabelPipe],
  templateUrl: './task-detail.html',
  styleUrl: './task-detail.scss',
})
export class TaskDetail {
  private readonly route        = inject(ActivatedRoute);
  private readonly router       = inject(Router);
  private readonly tasksApi     = inject(TasksApiService);
  private readonly customersApi = inject(CustomersApiService);
  private readonly techsApi     = inject(TechniciansApiService);
  private readonly toast        = inject(ToastService);

  readonly task      = signal<TaskItem | null>(null);
  readonly history   = signal<TaskHistory[]>([]);
  readonly loading   = signal(true);
  readonly saving    = signal(false);
  readonly isEditing = signal(false);

  readonly customers   = signal<Customer[]>([]);
  readonly technicians = signal<Technician[]>([]);

  readonly taskTypes:  TaskType[]     = ['Installation', 'Refurbishment', 'Maintenance', 'Repair', 'Collection'];
  readonly statuses:   TaskStatus[]   = ['Pending', 'Assigned', 'InProgress', 'Completed', 'Cancelled'];
  readonly priorities: TaskPriority[] = ['Low', 'Medium', 'High', 'Urgent'];

  editForm: Partial<TaskItem> & {
    completionNotes?: string;
    cancellationReason?: string;
  } = {};

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!id || Number.isNaN(id)) {
      this.loading.set(false);
      return;
    }

    forkJoin({
      task:        this.tasksApi.getById(id),
      history:     this.tasksApi.getHistory(id),
      customers:   this.customersApi.getAll(1, 100),
      technicians: this.techsApi.getAll(1, 100),
    }).subscribe({
      next: ({ task, history, customers, technicians }) => {
        this.task.set(task);
        this.history.set(history.data);
        this.customers.set(customers.data);
        this.technicians.set(technicians.data);
        this.loading.set(false);
      },
      error: err => {
        this.loading.set(false);
        this.toast.error(getApiErrorMessage(err, 'Failed to load task.'));
      },
    });
  }

  startEdit(): void {
    const t = this.task()!;
    this.editForm = {
      title:        t.title,
      description:  t.description,
      taskType:     t.taskType,
      priority:     t.priority,
      status:       t.status,
      technicianId: t.technicianId,
      customerId:   t.customerId,
      dueDate:              t.dueDate ? t.dueDate.slice(0, 10) : '',
      completionNotes:      t.completionNotes ?? '',
      cancellationReason:   t.cancellationReason ?? '',
    };
    this.isEditing.set(true);
  }

  cancelEdit(): void {
    this.isEditing.set(false);
  }

  saveEdit(): void {
    const id = this.task()!.id;
    this.saving.set(true);

    const payload: Record<string, unknown> = {
      title:        this.editForm.title?.trim(),
      description:  this.editForm.description?.trim() || undefined,
      taskType:     this.editForm.taskType,
      priority:     this.editForm.priority,
      status:       this.editForm.status,
      technicianId: this.editForm.technicianId ? Number(this.editForm.technicianId) : undefined,
      customerId:   this.editForm.customerId   ? Number(this.editForm.customerId)   : undefined,
      dueDate:      this.editForm.dueDate ? new Date(this.editForm.dueDate as string).toISOString() : undefined,
    };

    if (this.editForm.status === 'Completed') {
      payload['completionNotes'] = this.editForm.completionNotes?.trim() || undefined;
    }
    if (this.editForm.status === 'Cancelled') {
      payload['cancellationReason'] = this.editForm.cancellationReason?.trim() || undefined;
    }

    this.tasksApi.update(id, payload as Partial<TaskItem>).subscribe({
      next: updated => {
        this.task.set(updated);
        this.isEditing.set(false);
        this.saving.set(false);
        this.toast.success('Task updated successfully.');
        this.tasksApi.getHistory(updated.id).subscribe({
          next: res => this.history.set(res.data),
        });
        if (updated.status === 'Completed' || updated.status === 'Cancelled') {
          this.router.navigate(['/dashboard']);
        }
      },
      error: err => {
        this.toast.error(getApiErrorMessage(err, 'Failed to update task.'));
        this.saving.set(false);
      },
    });
  }
}
