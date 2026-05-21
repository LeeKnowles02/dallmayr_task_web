import { Component, HostListener, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ConfirmDialog } from '../../shared/components/confirm-dialog/confirm-dialog';
import { ToastService } from '../../shared/components/toast/toast.service';
import { getApiErrorMessage } from '../../core/api/api-error';
import { MachinesApiService } from '../../core/api/machines-api.service';
import { CustomersApiService } from '../../core/api/customers-api.service';
import { Machine, Customer } from '../../shared/models/models';

type ModalMode = 'add' | 'edit';

@Component({
  selector: 'app-machines',
  imports: [FormsModule, ConfirmDialog],
  templateUrl: './machines.html',
  styleUrl: './machines.scss',
})
export class Machines {
  private readonly toast       = inject(ToastService);
  private readonly machinesApi = inject(MachinesApiService);
  private readonly customersApi = inject(CustomersApiService);

  readonly machines    = signal<Machine[]>([]);
  readonly customers   = signal<Customer[]>([]);
  readonly loading     = signal(true);
  readonly saving      = signal(false);
  readonly showModal   = signal(false);
  readonly showConfirm = signal(false);
  readonly modalMode   = signal<ModalMode>('add');
  readonly selectedId  = signal<number | null>(null);
  readonly openMenuId  = signal<number | null>(null);

  readonly machineTypes = [
    'Espresso Machine', 'Bean-to-Cup', 'Filter Coffee Unit',
    'Office Coffee System', 'Vending Machine',
  ];

  formData: Partial<Machine> = {};

  constructor() {
    this.loadAll();
    this.customersApi.getAll(1, 100).subscribe({
      next: res => this.customers.set(res.data),
      error: err => this.toast.error(getApiErrorMessage(err, 'Failed to load customer list.')),
    });
  }

  get activeMachineCount(): number {
    return this.machines().filter(m => m.isActive).length;
  }

  private loadAll(): void {
    this.loading.set(true);
    this.machinesApi.getAll(1, 100).subscribe({
      next: res => {
        this.machines.set(res.data);
        this.loading.set(false);
      },
      error: err => {
        this.toast.error(getApiErrorMessage(err, 'Failed to load machines.'));
        this.loading.set(false);
      },
    });
  }

  openAdd(): void {
    this.formData = { isActive: true };
    this.modalMode.set('add');
    this.showModal.set(true);
  }

  openEdit(machine: Machine): void {
    this.formData = { ...machine };
    this.modalMode.set('edit');
    this.selectedId.set(machine.id);
    this.showModal.set(true);
    this.openMenuId.set(null);
  }

  openDeleteConfirm(id: number): void {
    this.selectedId.set(id);
    this.showConfirm.set(true);
    this.openMenuId.set(null);
  }

  saveMachine(): void {
    const { machineName, serialNumber, machineType } = this.formData;
    if (!machineName?.trim() || !serialNumber?.trim() || !machineType?.trim()) {
      this.toast.error('Name, serial number, and type are required.');
      return;
    }

    const payload: Partial<Machine> = {
      machineName:  machineName.trim(),
      serialNumber: serialNumber.trim(),
      machineType:  machineType.trim(),
      customerId:   this.formData.customerId ? Number(this.formData.customerId) : undefined,
      location:     this.formData.location?.trim() || undefined,
      isActive:     this.formData.isActive ?? true,
    };

    this.saving.set(true);

    if (this.modalMode() === 'add') {
      this.machinesApi.create(payload).subscribe({
        next: () => {
          this.toast.success('Machine added successfully.');
          this.showModal.set(false);
          this.loadAll();
        },
        error: err => {
          this.toast.error(getApiErrorMessage(err, 'Failed to add machine.'));
          this.saving.set(false);
        },
        complete: () => this.saving.set(false),
      });
    } else {
      this.machinesApi.update(this.selectedId()!, payload).subscribe({
        next: () => {
          this.toast.success('Machine updated successfully.');
          this.showModal.set(false);
          this.loadAll();
        },
        error: err => {
          this.toast.error(getApiErrorMessage(err, 'Failed to update machine.'));
          this.saving.set(false);
        },
        complete: () => this.saving.set(false),
      });
    }
  }

  confirmDelete(): void {
    this.machinesApi.delete(this.selectedId()!).subscribe({
      next: () => {
        this.toast.success('Machine deleted.');
        this.showConfirm.set(false);
        this.loadAll();
      },
      error: err => {
        this.toast.error(getApiErrorMessage(err, 'Failed to delete machine.'));
        this.showConfirm.set(false);
      },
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
