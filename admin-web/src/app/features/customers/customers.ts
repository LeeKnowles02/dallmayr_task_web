import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Avatar } from '../../shared/components/avatar/avatar';
import { ConfirmDialog } from '../../shared/components/confirm-dialog/confirm-dialog';
import { ToastService } from '../../shared/components/toast/toast.service';
import { MOCK_CUSTOMERS } from '../../shared/models/mock-data';
import { Customer } from '../../shared/models/models';

type ModalMode = 'add' | 'edit';

@Component({
  selector: 'app-customers',
  imports: [FormsModule, Avatar, ConfirmDialog],
  templateUrl: './customers.html',
  styleUrl: './customers.scss',
})
export class Customers {
  private readonly toast = inject(ToastService);

  readonly customers  = signal<Customer[]>([...MOCK_CUSTOMERS]);
  readonly showModal  = signal(false);
  readonly showConfirm = signal(false);
  readonly modalMode  = signal<ModalMode>('add');
  readonly selectedId = signal<number | null>(null);
  readonly openMenuId = signal<number | null>(null);

  formData: Partial<Customer> = {};

  openAdd(): void {
    this.formData = {};
    this.modalMode.set('add');
    this.showModal.set(true);
  }

  openEdit(customer: Customer): void {
    this.formData = { ...customer };
    this.modalMode.set('edit');
    this.selectedId.set(customer.id);
    this.showModal.set(true);
    this.openMenuId.set(null);
  }

  openDeleteConfirm(id: number): void {
    this.selectedId.set(id);
    this.showConfirm.set(true);
    this.openMenuId.set(null);
  }

  saveCustomer(): void {
    if (this.modalMode() === 'add') {
      const newCustomer: Customer = {
        ...(this.formData as Customer),
        id: Date.now(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.customers.update(list => [newCustomer, ...list]);
      this.toast.success('Customer added successfully.');
    } else {
      this.customers.update(list =>
        list.map(c =>
          c.id === this.selectedId()
            ? { ...c, ...this.formData, updatedAt: new Date().toISOString() }
            : c
        )
      );
      this.toast.success('Customer updated successfully.');
    }
    this.showModal.set(false);
  }

  confirmDelete(): void {
    this.customers.update(list => list.filter(c => c.id !== this.selectedId()));
    this.toast.success('Customer deleted.');
    this.showConfirm.set(false);
  }

  toggleMenu(id: number): void {
    this.openMenuId.update(current => current === id ? null : id);
  }
}
