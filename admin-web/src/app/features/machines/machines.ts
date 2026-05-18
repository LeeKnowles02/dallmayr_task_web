import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ConfirmDialog } from '../../shared/components/confirm-dialog/confirm-dialog';
import { ToastService } from '../../shared/components/toast/toast.service';
import { MOCK_MACHINES, MOCK_CUSTOMERS } from '../../shared/models/mock-data';
import { Machine, Customer } from '../../shared/models/models';

type ModalMode = 'add' | 'edit';

@Component({
  selector: 'app-machines',
  imports: [FormsModule, ConfirmDialog],
  templateUrl: './machines.html',
  styleUrl: './machines.scss',
})
export class Machines {
  private readonly toast = inject(ToastService);

  readonly machines     = signal<Machine[]>([...MOCK_MACHINES]);
  readonly showModal    = signal(false);
  readonly showConfirm  = signal(false);
  readonly modalMode    = signal<ModalMode>('add');
  readonly selectedId   = signal<number | null>(null);
  readonly openMenuId   = signal<number | null>(null);

  readonly customers: Customer[] = MOCK_CUSTOMERS;
  readonly machineTypes = [
    'Espresso Machine', 'Bean-to-Cup', 'Filter Coffee Unit',
    'Office Coffee System', 'Vending Machine',
  ];

  formData: Partial<Machine> = {};

  get activeMachineCount(): number {
    return this.machines().filter(m => m.isActive).length;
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
    const customer = this.customers.find(c => c.id === Number(this.formData.customerId));

    if (this.modalMode() === 'add') {
      const newMachine: Machine = {
        ...(this.formData as Machine),
        id: Date.now(),
        customer,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.machines.update(list => [newMachine, ...list]);
      this.toast.success('Machine added successfully.');
    } else {
      this.machines.update(list =>
        list.map(m =>
          m.id === this.selectedId()
            ? { ...m, ...this.formData, customer, updatedAt: new Date().toISOString() }
            : m
        )
      );
      this.toast.success('Machine updated successfully.');
    }
    this.showModal.set(false);
  }

  confirmDelete(): void {
    this.machines.update(list => list.filter(m => m.id !== this.selectedId()));
    this.toast.success('Machine deleted.');
    this.showConfirm.set(false);
  }

  toggleMenu(id: number): void {
    this.openMenuId.update(current => current === id ? null : id);
  }
}
