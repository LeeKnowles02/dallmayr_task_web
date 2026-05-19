import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { getApiErrorMessage } from '../../../core/api/api-error';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { CustomersApiService } from '../../../core/api/customers-api.service';
import { TechniciansApiService } from '../../../core/api/technicians-api.service';
import { MachinesApiService } from '../../../core/api/machines-api.service';
import { TasksApiService } from '../../../core/api/tasks-api.service';
import { Customer, Machine, Technician, TaskPriority, TaskType } from '../../../shared/models/models';

@Component({
  selector: 'app-task-form',
  imports: [FormsModule],
  templateUrl: './task-form.html',
  styleUrl: './task-form.scss',
})
export class TaskForm {
  private readonly router       = inject(Router);
  private readonly toast        = inject(ToastService);
  private readonly customersApi = inject(CustomersApiService);
  private readonly techsApi     = inject(TechniciansApiService);
  private readonly machinesApi  = inject(MachinesApiService);
  private readonly tasksApi     = inject(TasksApiService);

  readonly customers   = signal<Customer[]>([]);
  readonly technicians = signal<Technician[]>([]);
  readonly machines    = signal<Machine[]>([]);
  readonly loading     = signal(true);
  readonly saving      = signal(false);

  readonly taskTypes:  TaskType[]     = ['Installation', 'Refurbishment', 'Maintenance', 'Repair', 'Collection'];
  readonly priorities: TaskPriority[] = ['Low', 'Medium', 'High', 'Urgent'];

  title       = '';
  description = '';
  dueDate     = '';

  readonly technicianId    = signal<number | null>(null);
  readonly customerId      = signal<number | null>(null);
  readonly machineId       = signal<number | null>(null);
  readonly taskType        = signal<TaskType>('Maintenance');
  readonly priority        = signal<TaskPriority>('Medium');
  readonly machineModel    = signal('');
  readonly serialSearch    = signal('');
  readonly showSerialList  = signal(false);
  readonly selectedMachine = signal<Machine | null>(null);

  constructor() {
    forkJoin({
      customers: this.customersApi.getAll(1, 100),
      technicians: this.techsApi.getAll(1, 100),
      machines: this.machinesApi.getAll(1, 100),
    }).subscribe({
      next: ({ customers, technicians, machines }) => {
        this.customers.set(customers.data);
        this.technicians.set(technicians.data);
        this.machines.set(machines.data);
        this.loading.set(false);
      },
      error: err => {
        this.toast.error(getApiErrorMessage(err, 'Failed to load form data.'));
        this.loading.set(false);
      },
    });
  }

  get uniqueModels(): string[] {
    return [...new Set(this.machines().map(m => m.machineName))].sort();
  }

  get serialsForModel(): Machine[] {
    const model  = this.machineModel();
    const search = this.serialSearch().toLowerCase();
    if (!model) return [];
    return this.machines().filter(m =>
      m.machineName === model &&
      (!search || m.serialNumber.toLowerCase().includes(search))
    );
  }

  setTechnicianId(value: string): void   { this.technicianId.set(value ? +value : null); }
  setCustomerId(value: string): void     { this.customerId.set(value ? +value : null); }
  setTaskType(value: string): void       { this.taskType.set(value as TaskType); }
  setPriority(value: TaskPriority): void { this.priority.set(value); }

  selectModel(model: string): void {
    this.machineModel.set(model);
    this.serialSearch.set('');
    this.selectedMachine.set(null);
    this.machineId.set(null);
    this.showSerialList.set(false);
  }

  onSerialInput(value: string): void {
    this.serialSearch.set(value);
    this.selectedMachine.set(null);
    this.machineId.set(null);
    this.showSerialList.set(true);
  }

  selectSerial(machine: Machine): void {
    this.selectedMachine.set(machine);
    this.serialSearch.set(machine.serialNumber);
    this.machineId.set(machine.id);
    this.showSerialList.set(false);
  }

  closeSerialList(): void {
    setTimeout(() => this.showSerialList.set(false), 150);
  }

  assignTask(): void {
    if (!this.title.trim()) {
      this.toast.error('Task title is required.');
      return;
    }
    this.submit('Assigned');
  }

  saveDraft(): void {
    if (!this.title.trim()) {
      this.toast.error('Task title is required.');
      return;
    }
    this.submit('Pending');
  }

  private submit(status: 'Assigned' | 'Pending'): void {
    this.saving.set(true);
    this.tasksApi.create({
      title:       this.title.trim(),
      description: this.description.trim() || undefined,
      taskType:    this.taskType(),
      priority:    this.priority(),
      status,
      technicianId: this.technicianId() ?? undefined,
      customerId:   this.customerId()   ?? undefined,
      machineId:    this.machineId()    ?? undefined,
      dueDate:      this.dueDate ? new Date(this.dueDate).toISOString() : undefined,
    }).subscribe({
      next: task => {
        this.toast.success(status === 'Assigned' ? 'Task assigned successfully.' : 'Task saved as draft.');
        this.router.navigate(['/tasks', task.id]);
      },
      error: err => {
        this.toast.error(getApiErrorMessage(err, 'Failed to save task.'));
        this.saving.set(false);
      },
    });
  }
}
