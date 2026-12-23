export type ServiceStatus = 'on_time' | 'delayed' | 'cancelled' | 'diverted';

export type ComplaintStatus =
  | 'submitted'
  | 'under_review'
  | 'in_progress'
  | 'resolved'
  | 'dismissed';

export type ComplaintCategory =
  | 'delay_no_show'
  | 'cancelled_without_notice'
  | 'overcrowding'
  | 'safety_cleanliness'
  | 'driver_behavior'
  | 'stop_infrastructure'
  | 'timetable_info';

export type Severity = 'low' | 'medium' | 'high';

export type AppMode = 'passenger' | 'admin';

export type PassengerTab = 'planner' | 'routes' | 'report' | 'track';

export type AdminTab = 'overview' | 'routes' | 'complaints';

export type ThemeMode = 'light' | 'dark';

export type Language = 'en' | 'ta' | 'hi';

export type AccountRole = 'commuter' | 'pass' | 'admin';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  role: AccountRole;
  roleLabel: string;
  description: string;
  passId?: string;
  passType?: string;
  passValidThru?: string;
}

export interface Stop {
  id: string;
  name: string;
  code: string;
  zone: string;
  isHub: boolean;
  /** Schematic coordinate in SVG viewBox (0..820 x 0..460) */
  x: number;
  y: number;
  facilities: string[];
}

export interface RouteStop {
  stopId: string;
  /** Minutes elapsed from route start */
  offsetMinutes: number;
  platform: string;
}

export interface BusRoute {
  id: string;
  code: string;
  name: string;
  color: string;
  description: string;
  directionLabel: string;
  operatingHours: {
    firstDeparture: string; // "05:30"
    lastDeparture: string;  // "23:15"
  };
  frequencyMinutes: {
    peak: number;
    offPeak: number;
  };
  stops: RouteStop[];
  status: ServiceStatus;
  delayMinutes: number;
  advisoryMessage: string;
  affectedTrips: string;
  lastUpdated: string; // ISO string
  /** Baseline 7-day reliability percentage */
  reliabilityPct: number;
  /** Average daily ridership */
  dailyRidership: number;
  depot: string;
  fare: number;
}

export interface ComplaintTimelineEntry {
  id: string;
  timestamp: string; // ISO string
  author: string;
  authorRole: 'passenger' | 'system' | 'authority';
  status?: ComplaintStatus;
  message: string;
}

export interface Complaint {
  id: string; // e.g. RW-2026-1042
  category: ComplaintCategory;
  routeId: string;
  stopId: string;
  incidentDate: string; // YYYY-MM-DD
  incidentTime: string; // HH:mm
  tripRef?: string;
  severity: Severity;
  description: string;
  contactInfo?: string;
  attachmentName?: string;
  status: ComplaintStatus;
  assignedTeam: string;
  slaTargetHours: number;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
  timeline: ComplaintTimelineEntry[];
}

export interface JourneySegment {
  route: BusRoute;
  fromStop: Stop;
  toStop: Stop;
  stopsInBetween: Stop[];
  scheduledDeparture: string; // HH:mm
  expectedDeparture: string;  // HH:mm
  scheduledArrival: string;   // HH:mm
  expectedArrival: string;    // HH:mm
  durationMinutes: number;
  platform: string;
  nextDepartures: string[];
  status: ServiceStatus;
  delayMinutes: number;
}

export interface JourneyOption {
  id: string;
  type: 'direct' | 'transfer';
  segments: JourneySegment[];
  transferStop?: Stop;
  transferWaitMinutes?: number;
  totalDurationMinutes: number;
  scheduledDeparture: string;
  expectedDeparture: string;
  expectedArrival: string;
  totalFare: number;
  hasDisruption: boolean;
  worstStatus: ServiceStatus;
  reliabilityScore: number;
}

export interface TrendPoint {
  day: string;
  onTimePct: number;
  delays: number;
  complaints: number;
  cancellations: number;
}

export interface CategoryMeta {
  value: ComplaintCategory;
  label: string;
  shortLabel: string;
  defaultTeam: string;
  defaultSlaHours: number;
  description: string;
}

export const COMPLAINT_CATEGORIES: CategoryMeta[] = [
  {
    value: 'delay_no_show',
    label: 'Bus Delayed / No-Show',
    shortLabel: 'Delay / No-Show',
    defaultTeam: 'Fleet Operations',
    defaultSlaHours: 24,
    description: 'Scheduled bus arrived significantly late or never showed up.',
  },
  {
    value: 'cancelled_without_notice',
    label: 'Cancelled Without Notice',
    shortLabel: 'Unannounced Cancel',
    defaultTeam: 'Dispatch Control',
    defaultSlaHours: 12,
    description: 'Trip was cancelled without an alert at the stop or app.',
  },
  {
    value: 'overcrowding',
    label: 'Overcrowding / Capacity',
    shortLabel: 'Overcrowding',
    defaultTeam: 'Service Planning',
    defaultSlaHours: 48,
    description: 'Vehicle was full and passed waiting commuters.',
  },
  {
    value: 'safety_cleanliness',
    label: 'Cleanliness / Safety',
    shortLabel: 'Safety / Clean',
    defaultTeam: 'Passenger Safety',
    defaultSlaHours: 12,
    description: 'Maintenance defect, broken door/AC, or cleanliness hazard.',
  },
  {
    value: 'driver_behavior',
    label: 'Driver / Crew Conduct',
    shortLabel: 'Crew Conduct',
    defaultTeam: 'Customer Relations',
    defaultSlaHours: 36,
    description: 'Harsh braking, skipping a flagged stop, or unprofessional behavior.',
  },
  {
    value: 'stop_infrastructure',
    label: 'Stop / Shelter Issue',
    shortLabel: 'Stop / Shelter',
    defaultTeam: 'Stop Infrastructure',
    defaultSlaHours: 72,
    description: 'Damaged shelter, poor lighting, missing signage, or accessibility issue.',
  },
  {
    value: 'timetable_info',
    label: 'Wrong Display / Timetable',
    shortLabel: 'Info / Signage',
    defaultTeam: 'Passenger Info',
    defaultSlaHours: 24,
    description: 'Printed timetable or digital board disagreed with actual service.',
  },
];

export const ASSIGNED_TEAMS = [
  'Fleet Operations',
  'Dispatch Control',
  'Service Planning',
  'Passenger Safety',
  'Customer Relations',
  'Stop Infrastructure',
  'Passenger Info',
  'Ukkadam Depot Team',
  'Gandhipuram Depot Team',
  'Singanallur Depot Team',
  'Peelamedu Depot Team',
  'Thudiyalur Depot Team',
];
