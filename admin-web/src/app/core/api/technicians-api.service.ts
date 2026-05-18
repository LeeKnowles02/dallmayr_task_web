import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Technician, PaginatedResponse } from '../../shared/models/models';

export interface CreateTechnicianPayload {
  fullName:    string;
  email:       string;
  password:    string;
  phoneNumber?: string;
}

export interface UpdateTechnicianPayload {
  fullName?:    string;
  phoneNumber?: string;
  isActive?:    boolean;
}

@Injectable({ providedIn: 'root' })
export class TechniciansApiService {
  private readonly http = inject(HttpClient);

  getAll(page = 1, limit = 50): Observable<PaginatedResponse<Technician>> {
    const params = new HttpParams().set('page', page).set('limit', limit);
    return this.http.get<PaginatedResponse<Technician>>(
      `${environment.apiBaseUrl}/users/technicians`, { params }
    );
  }

  create(payload: CreateTechnicianPayload): Observable<Technician> {
    return this.http.post<Technician>(`${environment.apiBaseUrl}/users/technicians`, payload);
  }

  update(id: number, payload: UpdateTechnicianPayload): Observable<Technician> {
    return this.http.put<Technician>(`${environment.apiBaseUrl}/users/technicians/${id}`, payload);
  }

  resetPassword(id: number, newPassword: string): Observable<void> {
    return this.http.patch<void>(
      `${environment.apiBaseUrl}/users/technicians/${id}/password`,
      { newPassword }
    );
  }
}
