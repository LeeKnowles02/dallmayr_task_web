import { Component, inject, signal, effect } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { StatusBadge } from '../../shared/components/status-badge/status-badge';
import { Avatar } from '../../shared/components/avatar/avatar';
import { EnumLabelPipe } from '../../shared/pipes/enum-label.pipe';
import { DashboardApiService } from '../../core/api/dashboard-api.service';
import { TasksApiService } from '../../core/api/tasks-api.service';
import { DashboardSummary, TaskItem, TaskStatus, TaskPriority } from '../../shared/models/models';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, FormsModule, DatePipe, StatusBadge, Avatar, EnumLabelPipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private readonly dashboardApi = inject(DashboardApiService);
  private readonly tasksApi     = inject(TasksApiService);

  readonly summary  = signal<DashboardSummary | null>(null);
  readonly tasks    = signal<TaskItem[]>([]);
  readonly total    = signal(0);
  readonly loading  = signal(true);

  readonly filterStatus   = signal<TaskStatus | ''>('');
  readonly filterPriority = signal<TaskPriority | ''>('');

  readonly statuses:   TaskStatus[]   = ['Pending', 'Assigned', 'InProgress', 'Completed', 'Cancelled'];
  readonly priorities: TaskPriority[] = ['Low', 'Medium', 'High', 'Urgent'];

  constructor() {
    this.dashboardApi.getSummary().subscribe(data => this.summary.set(data));

    effect(() => {
      const status   = this.filterStatus();
      const priority = this.filterPriority();
      this.loading.set(true);
      this.tasksApi.getAll({ status, priority, limit: 50 }).subscribe({
        next: res => {
          this.tasks.set(res.data);
          this.total.set(res.total);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
    });
  }

  clearFilters(): void {
    this.filterStatus.set('');
    this.filterPriority.set('');
  }
}
