import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Avatar } from '../../shared/components/avatar/avatar';
import { ConfirmDialog } from '../../shared/components/confirm-dialog/confirm-dialog';
import { ToastService } from '../../shared/components/toast/toast.service';
import { MOCK_TECHNICIANS, MOCK_TASKS } from '../../shared/models/mock-data';
import { Technician } from '../../shared/models/models';

type ModalMode = 'add' | 'edit' | 'reset-password';

@Component({
  selector: 'app-technicians',
  imports: [FormsModule, Avatar, ConfirmDialog],
  templateUrl: './technicians.html',
  styleUrl: './technicians.scss',
})
export class Technicians {
  private readonly toast = inject(ToastService);

  readonly technicians = signal<Technician[]>([...MOCK_TECHNICIANS]);
  readonly showModal   = signal(false);
  readonly showConfirm = signal(false);
  readonly modalMode   = signal<ModalMode>('add');
  readonly selectedId  = signal<number | null>(null);

  formData: Partial<Technician> = {};
  newPassword = '';

  get activeTasks(): number {
    return MOCK_TASKS.filter(t =>
      t.status === 'Pending' || t.status === 'Assigned' || t.status === 'InProgress'
    ).length;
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

  openDeleteConfirm(id: number): void {
    this.selectedId.set(id);
    this.showConfirm.set(true);
  }

  saveTechnician(): void {
    if (this.modalMode() === 'add') {
      const newTech: Technician = {
        ...(this.formData as Technician),
        id: Date.now(),
        role: 'Technician',
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.technicians.update(list => [newTech, ...list]);
      this.toast.success('Technician added successfully.');
    } else if (this.modalMode() === 'edit') {
      this.technicians.update(list =>
        list.map(t =>
          t.id === this.selectedId()
            ? { ...t, ...this.formData, updatedAt: new Date().toISOString() }
            : t
        )
      );
      this.toast.success('Technician updated successfully.');
    } else {
      this.toast.success('Password reset successfully.');
    }
    this.showModal.set(false);
  }

  confirmDelete(): void {
    this.technicians.update(list => list.filter(t => t.id !== this.selectedId()));
    this.toast.success('Technician removed.');
    this.showConfirm.set(false);
  }
}
