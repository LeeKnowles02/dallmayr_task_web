import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PaginatedResponse, TaskItem, TaskHistory, TaskStatus, TaskPriority } from '../../shared/models/models';

export interface TaskFilters {
  status?:      TaskStatus | '';
  priority?:    TaskPriority | '';
  search?:      string;
  dateFrom?:    string;
  dateTo?:      string;
  technicianId?: number;
  customerId?:  number;
  page?:        number;
  limit?:       number;
}

@Injectable({ providedIn: 'root' })
export class TasksApiService {
  private readonly http = inject(HttpClient);

  getAll(filters: TaskFilters = {}): Observable<PaginatedResponse<TaskItem>> {
    let params = new HttpParams()
      .set('page',  String(filters.page  ?? 1))
      .set('limit', String(filters.limit ?? 50));

    if (filters.status)       params = params.set('status',      filters.status);
    if (filters.priority)     params = params.set('priority',    filters.priority);
    if (filters.search)       params = params.set('search',      filters.search);
    if (filters.dateFrom)     params = params.set('dateFrom',    filters.dateFrom);
    if (filters.dateTo)       params = params.set('dateTo',      filters.dateTo);
    if (filters.technicianId) params = params.set('technicianId', String(filters.technicianId));
    if (filters.customerId)   params = params.set('customerId',  String(filters.customerId));

    return this.http.get<PaginatedResponse<TaskItem>>(`${environment.apiBaseUrl}/tasks`, { params });
  }

  getById(id: number): Observable<TaskItem> {
    return this.http.get<TaskItem>(`${environment.apiBaseUrl}/tasks/${id}`);
  }

  create(payload: Partial<TaskItem>): Observable<TaskItem> {
    return this.http.post<TaskItem>(`${environment.apiBaseUrl}/tasks`, payload);
  }

  update(id: number, payload: Partial<TaskItem>): Observable<TaskItem> {
    return this.http.put<TaskItem>(`${environment.apiBaseUrl}/tasks/${id}`, payload);
  }

  getHistory(
    id: number,
    page = 1,
    limit = 20,
  ): Observable<PaginatedResponse<TaskHistory>> {
    const params = new HttpParams()
      .set('page', String(page))
      .set('limit', String(limit));

    return this.http.get<PaginatedResponse<TaskHistory>>(
      `${environment.apiBaseUrl}/tasks/${id}/history`,
      { params },
    );
  }
}
