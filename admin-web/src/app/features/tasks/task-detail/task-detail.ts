import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Avatar } from '../../../shared/components/avatar/avatar';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge';
import { EnumLabelPipe } from '../../../shared/pipes/enum-label.pipe';
import { MOCK_TASKS, MOCK_TASK_HISTORY } from '../../../shared/models/mock-data';
import { TaskItem, TaskHistory } from '../../../shared/models/models';

@Component({
  selector: 'app-task-detail',
  imports: [RouterLink, DatePipe, Avatar, StatusBadge, EnumLabelPipe],
  templateUrl: './task-detail.html',
  styleUrl: './task-detail.scss',
})
export class TaskDetail {
  private readonly route = inject(ActivatedRoute);

  readonly task: TaskItem;
  readonly history: TaskHistory[] = MOCK_TASK_HISTORY;

  constructor() {
    const id  = Number(this.route.snapshot.paramMap.get('id'));
    this.task = MOCK_TASKS.find(t => t.id === id) ?? MOCK_TASKS[0];
  }
}
