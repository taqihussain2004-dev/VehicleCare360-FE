export interface MaintenanceItem {
  id: string;
  type: string;
  description: string;
  dueDate: string;
  dueMileage: number;
  priority: 'high' | 'medium' | 'low';
  status: 'upcoming' | 'due' | 'overdue';
  cost?: number;
}

export interface ServiceRecord {
  id: string;
  date: string;
  mileage: number;
  type: string;
  description: string;
  cost: number;
  provider: string;
  notes?: string;
}

export const maintenanceItems: MaintenanceItem[] = [
  {
    id: '1',
    type: 'Oil Change',
    description: 'Replace engine oil and oil filter',
    dueDate: '2026-03-15',
    dueMileage: 48000,
    priority: 'high',
    status: 'upcoming',
    cost: 65,
  },
  {
    id: '2',
    type: 'Tire Rotation',
    description: 'Rotate tires for even wear',
    dueDate: '2026-03-22',
    dueMileage: 50000,
    priority: 'medium',
    status: 'upcoming',
    cost: 45,
  },
  {
    id: '3',
    type: 'Brake Inspection',
    description: 'Inspect brake pads and rotors',
    dueDate: '2026-04-10',
    dueMileage: 52000,
    priority: 'medium',
    status: 'upcoming',
    cost: 0,
  },
  {
    id: '4',
    type: 'Air Filter',
    description: 'Replace cabin and engine air filters',
    dueDate: '2026-05-01',
    dueMileage: 55000,
    priority: 'low',
    status: 'upcoming',
    cost: 55,
  },
  {
    id: '5',
    type: 'Battery Check',
    description: 'Test battery health and connections',
    dueDate: '2026-06-15',
    dueMileage: 60000,
    priority: 'low',
    status: 'upcoming',
    cost: 0,
  },
];

export const serviceHistory: ServiceRecord[] = [
  {
    id: '1',
    date: '2026-01-15',
    mileage: 43500,
    type: 'Oil Change',
    description: 'Synthetic oil change and filter replacement',
    cost: 68,
    provider: 'Quick Lube Center',
    notes: 'Used 5W-30 synthetic oil',
  },
  {
    id: '2',
    date: '2025-11-20',
    mileage: 41200,
    type: 'Tire Rotation',
    description: 'All four tires rotated',
    cost: 45,
    provider: 'Tire World',
  },
  {
    id: '3',
    date: '2025-10-05',
    mileage: 39800,
    type: 'State Inspection',
    description: 'Annual safety and emissions inspection',
    cost: 35,
    provider: 'State Inspection Station',
    notes: 'Passed all tests',
  },
  {
    id: '4',
    date: '2025-08-12',
    mileage: 37500,
    type: 'Oil Change',
    description: 'Synthetic oil change and filter replacement',
    cost: 65,
    provider: 'Quick Lube Center',
  },
  {
    id: '5',
    date: '2025-07-18',
    mileage: 36200,
    type: 'Brake Service',
    description: 'Replaced front brake pads and resurfaced rotors',
    cost: 320,
    provider: 'AutoTech Specialists',
    notes: 'Rear brakes still at 60%',
  },
  {
    id: '6',
    date: '2025-05-22',
    mileage: 33800,
    type: 'Air Filter',
    description: 'Replaced engine and cabin air filters',
    cost: 58,
    provider: 'Quick Lube Center',
  },
];
