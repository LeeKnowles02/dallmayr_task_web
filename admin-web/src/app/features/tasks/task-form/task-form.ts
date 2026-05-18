import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { MOCK_CUSTOMERS, MOCK_TECHNICIANS, MOCK_MACHINES } from '../../../shared/models/mock-data';
import { Machine, TaskPriority, TaskType } from '../../../shared/models/models';

@Component({
  selector: 'app-task-form',
  imports: [FormsModule],
  templateUrl: './task-form.html',
  styleUrl: './task-form.scss',
})
export class TaskForm {
  private readonly router = inject(Router);
  private readonly toast  = inject(ToastService);

  readonly customers   = MOCK_CUSTOMERS;
  readonly technicians = MOCK_TECHNICIANS;
  readonly machines    = MOCK_MACHINES;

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

  get uniqueModels(): string[] {
    return [...new Set(this.machines.map(m => m.machineName))].sort();
  }

  get serialsForModel(): Machine[] {
    const model  = this.machineModel();
    const search = this.serialSearch().toLowerCase();
    if (!model) return [];
    return this.machines.filter(m =>
      m.machineName === model &&
      (!search || m.serialNumber.toLowerCase().includes(search))
    );
  }

  setTechnicianId(value: string): void  { this.technicianId.set(value ? +value : null); }
  setCustomerId(value: string): void    { this.customerId.set(value ? +value : null); }
  setTaskType(value: string): void      { this.taskType.set(value as TaskType); }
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
    this.toast.success('Task assigned successfully.');
    this.router.navigate(['/dashboard']);
  }

  saveDraft(): void {
    this.toast.info('Task saved as draft.');
  }
}
