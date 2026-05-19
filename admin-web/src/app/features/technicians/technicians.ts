import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Avatar } from '../../shared/components/avatar/avatar';
import { ToastService } from '../../shared/components/toast/toast.service';
import { getApiErrorMessage } from '../../core/api/api-error';
import { TechniciansApiService } from '../../core/api/technicians-api.service';
import { TasksApiService } from '../../core/api/tasks-api.service';
import { Technician } from '../../shared/models/models';

type ModalMode = 'add' | 'edit' | 'reset-password';

@Component({
  selector: 'app-technicians',
  imports: [FormsModule, Avatar],
  templateUrl: './technicians.html',
  styleUrl: './technicians.scss',
})
export class Technicians {
  private readonly api      = inject(TechniciansApiService);
  private readonly tasksApi = inject(TasksApiService);
  private readonly toast    = inject(ToastService);

  readonly technicians  = signal<Technician[]>([]);
  readonly activeTasks  = signal(0);
  readonly loading      = signal(true);
  readonly saving       = signal(false);
  readonly showModal    = signal(false);
  readonly modalMode    = signal<ModalMode>('add');
  readonly selectedId   = signal<number | null>(null);

  formData: Partial<Technician & { password: string }> = {};
  newPassword = '';

  constructor() {
    this.load();
    this.loadActiveTaskCount();
  }

  private loadActiveTaskCount(): void {
    forkJoin({
      assigned:   this.tasksApi.getAll({ status: 'Assigned',   limit: 1 }),
      inProgress: this.tasksApi.getAll({ status: 'InProgress', limit: 1 }),
    }).subscribe({
      next: ({ assigned, inProgress }) =>
        this.activeTasks.set(assigned.total + inProgress.total),
    });
  }

  private load(): void {
    this.loading.set(true);
    this.api.getAll(1, 100).subscribe({
      next: res => { this.technicians.set(res.data); this.loading.set(false); },
      error: err => { this.toast.error(getApiErrorMessage(err, 'Failed to load technicians.')); this.loading.set(false); },
    });
  }

  openAdd(): void {
    this.formData = {};
    this.modalMode.set('add');
    this.showModal.set(true);
  }

  openEdit(tech: Technician): void {
    this.formData = { ...tech };
    this.modalMode.set('edit');
    this.selectedId.set(tech.id);
    this.showModal.set(true);
  }

  openResetPassword(tech: Technician): void {
    this.newPassword = '';
    this.selectedId.set(tech.id);
    this.modalMode.set('reset-password');
    this.showModal.set(true);
  }

  saveTechnician(): void {
    this.saving.set(true);

    if (this.modalMode() === 'add') {
      this.api.create({
        fullName:    this.formData.fullName!,
        email:       this.formData.email!,
        password:    this.formData.password!,
        phoneNumber: this.formData.phoneNumber,
      }).subscribe({
        next: tech => {
          this.technicians.update(list => [tech, ...list]);
          this.toast.success('Technician added successfully.');
          this.showModal.set(false);
          this.saving.set(false);
        },
        error: err => { this.toast.error(getApiErrorMessage(err, 'Failed to add technician.')); this.saving.set(false); },
      });

    } else if (this.modalMode() === 'edit') {
      this.api.update(this.selectedId()!, {
        fullName:    this.formData.fullName,
        phoneNumber: this.formData.phoneNumber,
        isActive:    this.formData.isActive,
      }).subscribe({
        next: updated => {
          this.technicians.update(list => list.map(t => t.id === updated.id ? updated : t));
          this.toast.success('Technician updated successfully.');
          this.showModal.set(false);
          this.saving.set(false);
        },
        error: err => { this.toast.error(getApiErrorMessage(err, 'Failed to update technician.')); this.saving.set(false); },
      });

    } else {
      this.api.resetPassword(this.selectedId()!, this.newPassword).subscribe({
        next: () => {
          this.toast.success('Password reset successfully.');
          this.showModal.set(false);
          this.saving.set(false);
        },
        error: err => { this.toast.error(getApiErrorMessage(err, 'Failed to reset password.')); this.saving.set(false); },
      });
    }
  }

}
