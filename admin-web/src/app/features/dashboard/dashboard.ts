import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { StatusBadge } from '../../shared/components/status-badge/status-badge';
import { Avatar } from '../../shared/components/avatar/avatar';
import { EnumLabelPipe } from '../../shared/pipes/enum-label.pipe';
import { MOCK_DASHBOARD, MOCK_TASKS } from '../../shared/models/mock-data';
import { DashboardSummary, TaskItem, TaskStatus, TaskPriority } from '../../shared/models/models';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, FormsModule, DatePipe, StatusBadge, Avatar, EnumLabelPipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  readonly summary:    DashboardSummary = MOCK_DASHBOARD;
  readonly allTasks:   TaskItem[]       = MOCK_TASKS;

  readonly filterStatus   = signal<TaskStatus | ''>('');
  readonly filterPriority = signal<TaskPriority | ''>('');

  readonly statuses:   TaskStatus[]   = ['Pending', 'Assigned', 'InProgress', 'Completed', 'Cancelled'];
  readonly priorities: TaskPriority[] = ['Low', 'Medium', 'High', 'Urgent'];

  get filteredTasks(): TaskItem[] {
    return this.allTasks.filter(t => {
      const matchStatus   = !this.filterStatus()   || t.status   === this.filterStatus();
      const matchPriority = !this.filterPriority() || t.priority === this.filterPriority();
      return matchStatus && matchPriority;
    });
  }

  clearFilters(): void {
    this.filterStatus.set('');
    this.filterPriority.set('');
  }
}
