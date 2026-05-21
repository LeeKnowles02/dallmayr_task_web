import { Component, HostListener, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Avatar } from '../../shared/components/avatar/avatar';
import { ConfirmDialog } from '../../shared/components/confirm-dialog/confirm-dialog';
import { ToastService } from '../../shared/components/toast/toast.service';
import { getApiErrorMessage } from '../../core/api/api-error';
import { CustomersApiService } from '../../core/api/customers-api.service';
import { Customer } from '../../shared/models/models';

type ModalMode = 'add' | 'edit';

@Component({
  selector: 'app-customers',
  imports: [FormsModule, Avatar, ConfirmDialog],
  templateUrl: './customers.html',
  styleUrl: './customers.scss',
})
export class Customers {
  private readonly api   = inject(CustomersApiService);
  private readonly toast = inject(ToastService);

  readonly customers   = signal<Customer[]>([]);
  readonly total       = signal(0);
  readonly loading     = signal(true);
  readonly saving      = signal(false);
  readonly showModal   = signal(false);
  readonly showConfirm = signal(false);
  readonly modalMode   = signal<ModalMode>('add');
  readonly selectedId  = signal<number | null>(null);
  readonly openMenuId  = signal<number | null>(null);

  formData: Partial<Customer> = {};

  constructor() {
    this.load();
  }

  private load(): void {
    this.loading.set(true);
    this.api.getAll(1, 100).subscribe({
      next: res => { this.customers.set(res.data); this.total.set(res.total); this.loading.set(false); },
      error: err => { this.toast.error(getApiErrorMessage(err, 'Failed to load customers.')); this.loading.set(false); },
    });
  }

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

  private buildPayload(): Partial<Customer> {
    const optional = (value?: string) => {
      const trimmed = value?.trim();
      return trimmed ? trimmed : undefined;
    };

    return {
      name: this.formData.name?.trim(),
      contactPerson: optional(this.formData.contactPerson),
      contactNumber: optional(this.formData.contactNumber),
      email: optional(this.formData.email),
      location: optional(this.formData.location),
      address: optional(this.formData.address),
      notes: optional(this.formData.notes),
    };
  }

  saveCustomer(): void {
    const payload = this.buildPayload();

    if (!payload.name) {
      this.toast.error('Customer name is required.');
      return;
    }

    this.saving.set(true);

    if (this.modalMode() === 'add') {
      this.api.create(payload).subscribe({
        next: customer => {
          this.customers.update(list => [customer, ...list]);
          this.toast.success('Customer added successfully.');
          this.showModal.set(false);
          this.saving.set(false);
        },
        error: err => {
          this.toast.error(getApiErrorMessage(err, 'Failed to add customer.'));
          this.saving.set(false);
        },
      });
    } else {
      this.api.update(this.selectedId()!, payload).subscribe({
        next: updated => {
          this.customers.update(list => list.map(c => c.id === updated.id ? updated : c));
          this.toast.success('Customer updated successfully.');
          this.showModal.set(false);
          this.saving.set(false);
        },
        error: err => {
          this.toast.error(getApiErrorMessage(err, 'Failed to update customer.'));
          this.saving.set(false);
        },
      });
    }
  }

  confirmDelete(): void {
    this.api.delete(this.selectedId()!).subscribe({
      next: () => {
        this.customers.update(list => list.filter(c => c.id !== this.selectedId()));
        this.toast.success('Customer deleted.');
        this.showConfirm.set(false);
      },
      error: err => this.toast.error(getApiErrorMessage(err, 'Failed to delete customer.')),
    });
  }

  toggleMenu(id: number, event: MouseEvent): void {
    event.stopPropagation();
    this.openMenuId.update(current => current === id ? null : id);
  }

  @HostListener('document:click')
  closeMenu(): void {
    this.openMenuId.set(null);
  }
}
