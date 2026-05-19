export type UserRole     = 'Admin' | 'Technician';
export type TaskStatus   = 'Pending' | 'Assigned' | 'InProgress' | 'Completed' | 'Cancelled';
export type TaskType     = 'Installation' | 'Refurbishment' | 'Maintenance' | 'Repair' | 'Collection';
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface CurrentUser {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface Customer {
  id: number;
  name: string;
  contactPerson?: string;
  contactNumber?: string;
  email?: string;
  location?: string;
  address?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Machine {
  id: number;
  machineName: string;
  serialNumber: string;
  machineType: string;
  customerId?: number;
  customer?: Customer;
  location?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Technician {
  id: number;
  fullName: string;
  email: string;
  phoneNumber?: string;
  role: 'Technician';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TaskActor {
  id: number;
  fullName: string;
  role: UserRole;
  email?: string;
}

export interface TaskItem {
  id: number;
  title: string;
  description?: string;
  customerId?: number;
  customer?: Customer;
  machineId?: number;
  machine?: Machine;
  technicianId?: number;
  technician?: Technician;
  taskType: TaskType;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  completionNotes?: string;
  completedAt?: string;
  completedByUserId?: number;
  completedBy?: TaskActor;
  cancelledAt?: string;
  cancelledByUserId?: number;
  cancelledBy?: TaskActor;
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
}

export type TaskHistoryAction = 'TaskCreated' | 'StatusChanged';

export interface TaskHistory {
  id: string;
  taskItemId: number;
  changedBy?: TaskActor | null;
  action: TaskHistoryAction;
  oldStatus?: TaskStatus | null;
  newStatus?: TaskStatus | null;
  notes?: string | null;
  createdAt: string;
}

export interface DashboardSummary {
  tasksByStatus: Record<TaskStatus, number>;
  openTasks: number;
  completedTasks: number;
  overdueTasks: number;
  totalTechnicians: number;
  totalCustomers: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  role: UserRole;
  fullName: string;
  userId: number;
}
