import { Component, inject, signal, effect, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin, Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { Avatar } from '../../shared/components/avatar/avatar';
import { StatusBadge } from '../../shared/components/status-badge/status-badge';
import { getApiErrorMessage } from '../../core/api/api-error';
import { TasksApiService } from '../../core/api/tasks-api.service';
import { ToastService } from '../../shared/components/toast/toast.service';
import { TaskItem, TaskStatus } from '../../shared/models/models';

const PAGE_SIZE = 20;

@Component({
  selector: 'app-history',
  imports: [FormsModule, DatePipe, RouterLink, Avatar, StatusBadge],
  templateUrl: './history.html',
  styleUrl: './history.scss',
})
export class History implements OnDestroy {
  private readonly tasksApi = inject(TasksApiService);
  private readonly toast    = inject(ToastService);

  readonly tasks       = signal<TaskItem[]>([]);
  readonly total       = signal(0);
  readonly loading     = signal(true);
  readonly currentPage = signal(1);
  readonly totalPages  = signal(1);

  readonly searchText     = signal('');
  readonly filterStatus   = signal<TaskStatus | ''>('');
  readonly filterDateFrom = signal('');
  readonly filterDateTo   = signal('');

  readonly statuses: TaskStatus[] = ['Completed', 'Cancelled'];

  private readonly searchInput$ = new Subject<string>();
  private readonly destroy$     = new Subject<void>();

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages() }, (_, i) => i + 1);
  }

  constructor() {
    // Debounce free-text search only
    this.searchInput$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      takeUntil(this.destroy$),
    ).subscribe(value => {
      this.searchText.set(value);
      this.currentPage.set(1);
      this.fetchHistory();
    });

    // Instant refetch for dropdown/date filters
    effect(() => {
      this.filterStatus();
      this.filterDateFrom();
      this.filterDateTo();
      this.currentPage.set(1);
      this.fetchHistory();
    });
  }

  onSearchInput(value: string): void {
    this.searchInput$.next(value);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages()) return;
    this.currentPage.set(page);
    this.fetchHistory();
  }

  resetFilters(): void {
    this.searchInput$.next('');
    this.searchText.set('');
    this.filterStatus.set('');
    this.filterDateFrom.set('');
    this.filterDateTo.set('');
  }

  exportCsv(): void {
    const rows = this.tasks();
    if (!rows.length) return;

    const headers = [
      'Task ID', 'Title', 'Technician', 'Customer', 'Location', 'Status',
      'Completed At', 'Cancelled At', 'Notes / Reason',
    ];
    const lines = rows.map(t => [
      `#TK-${t.id}`,
      `"${t.title.replace(/"/g, '""')}"`,
      t.technician?.fullName ?? '',
      t.customer?.name ?? '',
      t.customer?.location ?? '',
      t.status,
      t.completedAt ?? '',
      t.cancelledAt ?? '',
      `"${(t.status === 'Cancelled' ? t.cancellationReason : t.completionNotes)?.replace(/"/g, '""') ?? ''}"`,
    ].join(','));

    const csv = [headers.join(','), ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `task-history-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  printLog(): void {
    window.print();
  }

  private fetchHistory(): void {
    this.loading.set(true);

    const status   = this.filterStatus();
    const search   = this.searchText().trim() || undefined;
    const dateFrom = this.filterDateFrom() || undefined;
    const dateTo   = this.filterDateTo()   || undefined;
    const page     = this.currentPage();

    if (status) {
      this.tasksApi.getAll({ status, search, dateFrom, dateTo, page, limit: PAGE_SIZE })
        .subscribe({
          next: res => {
            this.tasks.set(res.data);
            this.total.set(res.total);
            this.totalPages.set(res.totalPages);
            this.loading.set(false);
          },
          error: err => {
            this.toast.error(getApiErrorMessage(err, 'Failed to load history.'));
            this.loading.set(false);
          },
        });
    } else {
      forkJoin({
        completed: this.tasksApi.getAll({ status: 'Completed', search, dateFrom, dateTo, page: 1, limit: 100 }),
        cancelled: this.tasksApi.getAll({ status: 'Cancelled', search, dateFrom, dateTo, page: 1, limit: 100 }),
      }).subscribe({
        next: ({ completed, cancelled }) => {
          const merged = [...completed.data, ...cancelled.data]
            .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
          const totalCount = completed.total + cancelled.total;
          this.total.set(totalCount);
          this.totalPages.set(Math.ceil(merged.length / PAGE_SIZE));
          // Client-side page slice
          const start = (page - 1) * PAGE_SIZE;
          this.tasks.set(merged.slice(start, start + PAGE_SIZE));
          this.loading.set(false);
        },
        error: err => {
          this.toast.error(getApiErrorMessage(err, 'Failed to load history.'));
          this.loading.set(false);
        },
      });
    }
  }
}
