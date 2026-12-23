import type { UserAccount } from '../types/transit';

export const DEMO_ACCOUNTS: UserAccount[] = [
  {
    id: 'acc-test',
    name: 'Karthik Rajan',
    email: 'commuter@routewise.in',
    password: 'pass123',
    role: 'commuter',
    roleLabel: 'Test Commuter',
    description: 'Standard rider account for journey planning, alerts, and complaint tracking.',
  },
  {
    id: 'acc-pass',
    name: 'Ananya Sundaram',
    email: 'pass@routewise.in',
    password: 'pass2026',
    role: 'pass',
    roleLabel: 'Bus Pass Account',
    description: 'Active Coimbatore City Monthly Pass — ₹0 fare shown on city routes.',
    passId: 'CBE-PASS-2026-4812',
    passType: 'Coimbatore Monthly City Pass',
    passValidThru: '31 Jan 2027',
  },
  {
    id: 'acc-admin',
    name: 'S. Muruganandam',
    email: 'admin@routewise.in',
    password: 'admin123',
    role: 'admin',
    roleLabel: 'Transit Admin',
    description: 'TNSTC Coimbatore operations console access for status updates & triage.',
  },
];
