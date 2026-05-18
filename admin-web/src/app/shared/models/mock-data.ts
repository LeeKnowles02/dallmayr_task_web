import { Customer, Machine, Technician, TaskItem, TaskHistory, DashboardSummary } from './models';

export const MOCK_CUSTOMERS: Customer[] = [
  {
    id: 1, name: 'Bayerischer Hof', contactPerson: 'Lukas Schmidt',
    contactNumber: '+49 89 2100 0', email: 'l.schmidt@bayerischerhof.de',
    location: 'Munich City Center', address: '80333 Munich, DE',
    createdAt: '2024-01-10T08:00:00Z', updatedAt: '2024-03-15T10:30:00Z'
  },
  {
    id: 2, name: 'Lufthansa Lounge', contactPerson: 'Sarah Wagner',
    contactNumber: '+49 69 6960 0', email: 's.wagner@lufthansa.com',
    location: 'FRA Terminal 1', address: 'Frankfurt Airport, DE',
    createdAt: '2024-01-15T08:00:00Z', updatedAt: '2024-04-02T09:00:00Z'
  },
  {
    id: 3, name: 'Siemens Campus', contactPerson: 'David Hoffman',
    contactNumber: '+49 89 6360 0', email: 'd.hoffman@siemens.com',
    location: 'Berlin Mitte', address: '10117 Berlin, DE',
    createdAt: '2024-02-01T08:00:00Z', updatedAt: '2024-04-10T11:00:00Z'
  },
  {
    id: 4, name: 'Allianz HQ', contactPerson: 'Julia Becker',
    contactNumber: '+49 89 3800 0', email: 'j.becker@allianz.com',
    location: 'Munich Schwabing', address: '80802 Munich, DE',
    createdAt: '2024-02-14T08:00:00Z', updatedAt: '2024-04-18T14:00:00Z'
  },
  {
    id: 5, name: 'BMW Group HQ', contactPerson: 'Thomas Klein',
    contactNumber: '+49 89 3820 0', email: 't.klein@bmwgroup.com',
    location: 'Munich North', address: '80788 Munich, DE',
    createdAt: '2024-03-01T08:00:00Z', updatedAt: '2024-04-20T09:30:00Z'
  },
];

export const MOCK_TECHNICIANS: Technician[] = [
  {
    id: 1, fullName: 'Marcus Holloway', email: 'm.holloway@dallmayr.corp',
    phoneNumber: '+49 89 2135 440', role: 'Technician', isActive: true,
    createdAt: '2023-06-01T08:00:00Z', updatedAt: '2024-04-10T10:00:00Z'
  },
  {
    id: 2, fullName: 'Elena Rodriguez', email: 'e.rodriguez@dallmayr.corp',
    phoneNumber: '+49 89 2135 442', role: 'Technician', isActive: true,
    createdAt: '2023-07-15T08:00:00Z', updatedAt: '2024-04-10T10:00:00Z'
  },
  {
    id: 3, fullName: 'Tobias Wagner', email: 't.wagner@dallmayr.corp',
    phoneNumber: '+49 89 2135 445', role: 'Technician', isActive: false,
    createdAt: '2023-08-01T08:00:00Z', updatedAt: '2024-04-10T10:00:00Z'
  },
  {
    id: 4, fullName: 'Sophie Müller', email: 's.mueller@dallmayr.corp',
    phoneNumber: '+49 89 2135 448', role: 'Technician', isActive: true,
    createdAt: '2023-09-10T08:00:00Z', updatedAt: '2024-04-10T10:00:00Z'
  },
  {
    id: 5, fullName: 'Hans Lorenz', email: 'h.lorenz@dallmayr.corp',
    phoneNumber: '+49 89 2135 451', role: 'Technician', isActive: true,
    createdAt: '2023-10-01T08:00:00Z', updatedAt: '2024-04-10T10:00:00Z'
  },
];

export const MOCK_MACHINES: Machine[] = [
  {
    id: 1, machineName: 'Dallmayr Grand Espresso Pro', serialNumber: 'DGE-2023-0042',
    machineType: 'Espresso Machine', customerId: 1,
    customer: MOCK_CUSTOMERS[0], location: 'Lobby Level 1', isActive: true,
    createdAt: '2023-11-01T08:00:00Z', updatedAt: '2024-03-01T10:00:00Z'
  },
  {
    id: 2, machineName: 'Dallmayr Brew Master X500', serialNumber: 'DBM-2023-0118',
    machineType: 'Filter Coffee Unit', customerId: 2,
    customer: MOCK_CUSTOMERS[1], location: 'Gate B12 Lounge', isActive: true,
    createdAt: '2023-11-15T08:00:00Z', updatedAt: '2024-03-15T10:00:00Z'
  },
  {
    id: 3, machineName: 'Dallmayr Capresso 900', serialNumber: 'DC9-2024-0007',
    machineType: 'Bean-to-Cup', customerId: 3,
    customer: MOCK_CUSTOMERS[2], location: 'Floor 12 Kitchen', isActive: true,
    createdAt: '2024-01-05T08:00:00Z', updatedAt: '2024-04-01T10:00:00Z'
  },
  {
    id: 4, machineName: 'Dallmayr Office Line 200', serialNumber: 'DOL-2023-0331',
    machineType: 'Office Coffee System', customerId: 4,
    customer: MOCK_CUSTOMERS[3], location: 'Executive Floor', isActive: false,
    createdAt: '2023-09-20T08:00:00Z', updatedAt: '2024-02-10T10:00:00Z'
  },
  {
    id: 5, machineName: 'Dallmayr Grand Espresso Pro', serialNumber: 'DGE-2024-0091',
    machineType: 'Espresso Machine', customerId: 5,
    customer: MOCK_CUSTOMERS[4], location: 'Canteen B3', isActive: true,
    createdAt: '2024-02-20T08:00:00Z', updatedAt: '2024-04-20T10:00:00Z'
  },
];

export const MOCK_TASKS: TaskItem[] = [
  {
    id: 84920, title: 'Brew Unit Maintenance', description: 'Full service of brew unit — replace seals and clean group head.',
    customerId: 1, customer: MOCK_CUSTOMERS[0],
    machineId: 1, machine: MOCK_MACHINES[0],
    technicianId: 1, technician: MOCK_TECHNICIANS[0],
    taskType: 'Maintenance', status: 'InProgress', priority: 'High',
    dueDate: '2024-05-10T12:00:00Z',
    createdAt: '2024-04-20T08:00:00Z', updatedAt: '2024-04-22T09:00:00Z'
  },
  {
    id: 84925, title: 'Water Filter Replacement', description: 'Replace the inline water filter cartridge.',
    customerId: 2, customer: MOCK_CUSTOMERS[1],
    machineId: 2, machine: MOCK_MACHINES[1],
    technicianId: 2, technician: MOCK_TECHNICIANS[1],
    taskType: 'Maintenance', status: 'Assigned', priority: 'Medium',
    dueDate: '2024-05-15T12:00:00Z',
    createdAt: '2024-04-21T08:00:00Z', updatedAt: '2024-04-21T08:00:00Z'
  },
  {
    id: 84931, title: 'Sensor Calibration', description: 'Recalibrate temperature and pressure sensors.',
    customerId: 3, customer: MOCK_CUSTOMERS[2],
    machineId: 3, machine: MOCK_MACHINES[2],
    technicianId: 4, technician: MOCK_TECHNICIANS[3],
    taskType: 'Repair', status: 'Completed', priority: 'Low',
    dueDate: '2024-04-30T12:00:00Z', completedAt: '2024-04-28T15:00:00Z',
    createdAt: '2024-04-18T08:00:00Z', updatedAt: '2024-04-28T15:00:00Z'
  },
  {
    id: 84935, title: 'Grinder Adjustment', description: 'Adjust burr gap and recalibrate grind settings.',
    customerId: 4, customer: MOCK_CUSTOMERS[3],
    machineId: 4, machine: MOCK_MACHINES[3],
    technicianId: 5, technician: MOCK_TECHNICIANS[4],
    taskType: 'Maintenance', status: 'InProgress', priority: 'High',
    dueDate: '2024-05-08T12:00:00Z',
    createdAt: '2024-04-22T08:00:00Z', updatedAt: '2024-04-23T09:00:00Z'
  },
  {
    id: 84942, title: 'Steam Wand Cleaning', description: 'Deep clean the steam wand assembly.',
    customerId: 1, customer: MOCK_CUSTOMERS[0],
    machineId: 1, machine: MOCK_MACHINES[0],
    technicianId: 2, technician: MOCK_TECHNICIANS[1],
    taskType: 'Maintenance', status: 'Assigned', priority: 'Medium',
    dueDate: '2024-05-20T12:00:00Z',
    createdAt: '2024-04-23T08:00:00Z', updatedAt: '2024-04-23T08:00:00Z'
  },
  {
    id: 84948, title: 'Software Update', description: 'Apply firmware update v3.2.1.',
    customerId: 5, customer: MOCK_CUSTOMERS[4],
    machineId: 5, machine: MOCK_MACHINES[4],
    technicianId: 1, technician: MOCK_TECHNICIANS[0],
    taskType: 'Maintenance', status: 'Completed', priority: 'Low',
    dueDate: '2024-04-25T12:00:00Z', completedAt: '2024-04-24T14:00:00Z',
    createdAt: '2024-04-20T08:00:00Z', updatedAt: '2024-04-24T14:00:00Z'
  },
  {
    id: 84855, title: 'Annual Full Service', description: 'Complete annual preventive maintenance service.',
    customerId: 2, customer: MOCK_CUSTOMERS[1],
    machineId: 2, machine: MOCK_MACHINES[1],
    technicianId: 3, technician: MOCK_TECHNICIANS[2],
    taskType: 'Maintenance', status: 'Cancelled', priority: 'Medium',
    dueDate: '2024-04-15T12:00:00Z',
    createdAt: '2024-04-01T08:00:00Z', updatedAt: '2024-04-12T10:00:00Z'
  },
  {
    id: 84810, title: 'New Machine Installation', description: 'Install and commission new Grand Espresso Pro unit.',
    customerId: 3, customer: MOCK_CUSTOMERS[2],
    machineId: 3, machine: MOCK_MACHINES[2],
    technicianId: 1, technician: MOCK_TECHNICIANS[0],
    taskType: 'Installation', status: 'Completed', priority: 'Urgent',
    dueDate: '2024-04-10T12:00:00Z', completedAt: '2024-04-09T16:00:00Z',
    createdAt: '2024-04-03T08:00:00Z', updatedAt: '2024-04-09T16:00:00Z'
  },
];

export const MOCK_TASK_HISTORY: TaskHistory[] = [
  {
    id: 1, taskItemId: 84920, changedByUserId: 10,
    changedBy: { id: 10, fullName: 'Alexander von Dallmayr', role: 'Admin' },
    action: 'TaskCreated', newStatus: 'Assigned', notes: 'Task created and assigned.',
    createdAt: '2024-04-20T08:00:00Z'
  },
  {
    id: 2, taskItemId: 84920, changedByUserId: 1,
    changedBy: { id: 1, fullName: 'Marcus Holloway', role: 'Technician' },
    action: 'StatusUpdated', oldStatus: 'Assigned', newStatus: 'InProgress',
    notes: 'Started on site.',
    createdAt: '2024-04-22T09:00:00Z'
  },
];

export const MOCK_DASHBOARD: DashboardSummary = {
  tasksByStatus: { Pending: 8, Assigned: 15, InProgress: 22, Completed: 128, Cancelled: 5 },
  openTasks: 45,
  completedTasks: 128,
  overdueTasks: 6,
  totalTechnicians: 12,
  totalCustomers: 47,
};
