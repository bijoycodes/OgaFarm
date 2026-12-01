/* Console modules and which staff roles can open them (docs/product/roles-and-permissions.md §2). */
import type { Role } from './state';

export interface Module { id: string; label: string; icon: string; group: string; roles: Role[]; count?: string; urgent?: boolean }
const ALL: Role[] = ['super', 'verification', 'moderation', 'finance', 'support'];

export const MODULES: Module[] = [
  { id: 'overview', label: 'Overview', icon: 'grid', group: 'Home', roles: ALL },
  { id: 'users', label: 'Users', icon: 'users', group: 'People', roles: ['super', 'support', 'verification'] },
  { id: 'verification', label: 'Verification', icon: 'shield', group: 'People', roles: ['super', 'verification'], count: '5' },
  { id: 'appeals', label: 'Suspensions and appeals', icon: 'gavel', group: 'People', roles: ['super', 'support', 'moderation'], count: '2' },
  { id: 'listings', label: 'Listings and reports', icon: 'flag', group: 'Marketplace', roles: ['super', 'moderation', 'support'], count: '4', urgent: true },
  { id: 'reviews', label: 'Reviews', icon: 'star', group: 'Marketplace', roles: ['super', 'moderation'], count: '2' },
  { id: 'orders', label: 'Orders', icon: 'receipt', group: 'Marketplace', roles: ['super', 'support', 'finance'] },
  { id: 'deliveries', label: 'Deliveries and codes', icon: 'truck', group: 'Marketplace', roles: ['super', 'support'], count: '2', urgent: true },
  { id: 'groups', label: 'Groups and rescue', icon: 'users', group: 'Marketplace', roles: ['super', 'moderation', 'support'] },
  { id: 'disputes', label: 'Disputes', icon: 'scales', group: 'Money', roles: ['super', 'support', 'finance'], count: '3' },
  { id: 'refunds', label: 'Refunds', icon: 'undo', group: 'Money', roles: ['super', 'finance', 'support'], count: '2' },
  { id: 'payouts', label: 'Payouts', icon: 'wallet', group: 'Money', roles: ['super', 'finance'] },
  { id: 'payments', label: 'Payments', icon: 'card', group: 'Money', roles: ['super', 'finance'], count: '1', urgent: true },
  { id: 'subscriptions', label: 'Subscriptions', icon: 'calendar', group: 'Money', roles: ['super', 'finance'] },
  { id: 'directory', label: 'Jobs, consultants, markets', icon: 'briefcase', group: 'Community', roles: ['super', 'moderation'], count: '5' },
  { id: 'privacy', label: 'Privacy and deletion', icon: 'fingerprint', group: 'Compliance', roles: ['super', 'support'], count: '4' },
  { id: 'messages', label: 'Notifications', icon: 'megaphone', group: 'Compliance', roles: ['super', 'support'] },
  { id: 'audit', label: 'Audit log', icon: 'list', group: 'Compliance', roles: ALL },
  { id: 'settings', label: 'Settings', icon: 'gear', group: 'Compliance', roles: ['super'] }
];
export const canOpen = (role: Role, page: string) => MODULES.find(m => m.id === page)?.roles.includes(role) ?? false;
