import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Customer, PaginatedResponse } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class CustomersApiService {
  private readonly http = inject(HttpClient);

  getAll(page = 1, limit = 50): Observable<PaginatedResponse<Customer>> {
    const params = new HttpParams().set('page', page).set('limit', limit);
    return this.http.get<PaginatedResponse<Customer>>(`${environment.apiBaseUrl}/customers`, { params });
  }

  create(payload: Partial<Customer>): Observable<Customer> {
    return this.http.post<Customer>(`${environment.apiBaseUrl}/customers`, payload);
  }

  update(id: number, payload: Partial<Customer>): Observable<Customer> {
    return this.http.patch<Customer>(`${environment.apiBaseUrl}/customers/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiBaseUrl}/customers/${id}`);
  }
}
