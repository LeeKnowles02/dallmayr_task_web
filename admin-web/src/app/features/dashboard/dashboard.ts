import { Component, inject, signal, effect, OnDestroy } from '@angular/core';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { StatusBadge } from '../../shared/components/status-badge/status-badge';
import { Avatar } from '../../shared/components/avatar/avatar';
import { EnumLabelPipe } from '../../shared/pipes/enum-label.pipe';
import { DashboardApiService } from '../../core/api/dashboard-api.service';
import { TasksApiService } from '../../core/api/tasks-api.service';
import { getApiErrorMessage } from '../../core/api/api-error';
import { ToastService } from '../../shared/components/toast/toast.service';
import { DashboardSummary, TaskItem, TaskStatus, TaskPriority } from '../../shared/models/models';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, FormsModule, DatePipe, StatusBadge, Avatar, EnumLabelPipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnDestroy {
  private readonly dashboardApi = inject(DashboardApiService);
  private readonly tasksApi     = inject(TasksApiService);
  private readonly route        = inject(ActivatedRoute);
  private readonly router       = inject(Router);
  private readonly toast        = inject(ToastService);

  readonly summary  = signal<DashboardSummary | null>(null);
  readonly tasks    = signal<TaskItem[]>([]);
  readonly total    = signal(0);
  readonly loading  = signal(true);

  readonly filterStatus   = signal<TaskStatus | ''>('');
  readonly filterPriority = signal<TaskPriority | ''>('');
  readonly filterSearch   = signal('');

  readonly statuses:   TaskStatus[]   = ['Pending', 'Assigned', 'InProgress'];
  readonly priorities: TaskPriority[] = ['Low', 'Medium', 'High', 'Urgent'];

  searchInput = '';

  private readonly searchInput$ = new Subject<string>();
  private readonly destroy$     = new Subject<void>();

  constructor() {
    const searchParam = this.route.snapshot.queryParams['search'] ?? '';
    if (typeof searchParam === 'string' && searchParam.trim()) {
      this.searchInput = searchParam.trim();
      this.filterSearch.set(searchParam.trim());
    }

    this.searchInput$.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      takeUntil(this.destroy$),
    ).subscribe(value => {
      this.filterSearch.set(value.trim());
    });

    this.dashboardApi.getSummary().subscribe({
      next: data => this.summary.set(data),
      error: err => this.toast.error(getApiErrorMessage(err, 'Failed to load dashboard summary.')),
    });

    effect(() => {
      const status   = this.filterStatus();
      const priority = this.filterPriority();
      const search   = this.filterSearch();
      this.loading.set(true);
      this.tasksApi.getAll({ status, priority, search: search || undefined, limit: 50 }).subscribe({
        next: res => {
          const active = res.data.filter(
            t => t.status !== 'Completed' && t.status !== 'Cancelled',
          );
          const rows = status ? res.data : active;
          this.tasks.set(rows);
          this.total.set(status ? res.total : rows.length);
          this.loading.set(false);
        },
        error: err => {
          this.toast.error(getApiErrorMessage(err, 'Failed to load tasks.'));
          this.loading.set(false);
        },
      });
    });
  }

  onSearchInput(value: string): void {
    this.searchInput$.next(value);
  }

  clearFilters(): void {
    this.searchInput = '';
    this.searchInput$.next('');
    this.filterStatus.set('');
    this.filterPriority.set('');
    this.filterSearch.set('');
    this.router.navigate([], { queryParams: {}, replaceUrl: true });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
