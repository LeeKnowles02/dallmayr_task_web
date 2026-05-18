import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Avatar } from '../../shared/components/avatar/avatar';
import { StatusBadge } from '../../shared/components/status-badge/status-badge';
import { MOCK_TASKS } from '../../shared/models/mock-data';
import { TaskItem, TaskStatus } from '../../shared/models/models';

@Component({
  selector: 'app-history',
  imports: [FormsModule, DatePipe, Avatar, StatusBadge],
  templateUrl: './history.html',
  styleUrl: './history.scss',
})
export class History {
  private readonly source: TaskItem[] = MOCK_TASKS.filter(
    t => t.status === 'Completed' || t.status === 'Cancelled'
  );

  readonly searchText     = signal('');
  readonly filterStatus   = signal<TaskStatus | ''>('');
  readonly filterDateFrom = signal('');
  readonly filterDateTo   = signal('');

  readonly statuses: TaskStatus[] = ['Completed', 'Cancelled'];

  get filteredTasks(): TaskItem[] {
    const search = this.searchText().toLowerCase();
    return this.source.filter(t => {
      const matchSearch = !search
        || t.title.toLowerCase().includes(search)
        || t.technician?.fullName.toLowerCase().includes(search)
        || t.customer?.name.toLowerCase().includes(search);
      const matchStatus = !this.filterStatus() || t.status === this.filterStatus();
      return matchSearch && matchStatus;
    });
  }

  resetFilters(): void {
    this.searchText.set('');
    this.filterStatus.set('');
    this.filterDateFrom.set('');
    this.filterDateTo.set('');
  }

  exportCsv(): void { /* wired in Stage B */ }

  printLog(): void {
    window.print();
  }
}
