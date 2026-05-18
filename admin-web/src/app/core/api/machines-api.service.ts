import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Machine, PaginatedResponse } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class MachinesApiService {
  private readonly http = inject(HttpClient);

  getAll(page = 1, limit = 100): Observable<PaginatedResponse<Machine>> {
    const params = new HttpParams().set('page', page).set('limit', limit);
    return this.http.get<PaginatedResponse<Machine>>(`${environment.apiBaseUrl}/machines`, { params });
  }

  create(payload: Partial<Machine>): Observable<Machine> {
    return this.http.post<Machine>(`${environment.apiBaseUrl}/machines`, payload);
  }

  update(id: number, payload: Partial<Machine>): Observable<Machine> {
    return this.http.patch<Machine>(`${environment.apiBaseUrl}/machines/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiBaseUrl}/machines/${id}`);
  }
}
