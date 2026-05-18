import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Avatar } from '../../../shared/components/avatar/avatar';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge';
import { EnumLabelPipe } from '../../../shared/pipes/enum-label.pipe';
import { TasksApiService } from '../../../core/api/tasks-api.service';
import { TaskItem, TaskHistory, TaskPhoto } from '../../../shared/models/models';
import { environment } from '../../../../environments/environment';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-task-detail',
  imports: [RouterLink, DatePipe, Avatar, StatusBadge, EnumLabelPipe],
  templateUrl: './task-detail.html',
  styleUrl: './task-detail.scss',
})
export class TaskDetail {
  private readonly route    = inject(ActivatedRoute);
  private readonly tasksApi = inject(TasksApiService);

  readonly task    = signal<TaskItem | null>(null);
  readonly history = signal<TaskHistory[]>([]);
  readonly photos  = signal<TaskPhoto[]>([]);
  readonly loading = signal(true);

  readonly uploadsBase = environment.uploadsBaseUrl;

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    forkJoin({
      task:    this.tasksApi.getById(id),
      history: this.tasksApi.getHistory(id),
      photos:  this.tasksApi.getPhotos(id),
    }).subscribe({
      next: ({ task, history, photos }) => {
        this.task.set(task);
        this.history.set(history);
        this.photos.set(photos);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
