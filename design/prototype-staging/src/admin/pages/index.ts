/* Page id (as in the URL hash and nav.ts) → page component. */
import type { ComponentType } from 'react';
import { Overview } from './overview';
import { Appeals, Users, Verification } from './people';
import { Deliveries, Groups, Listings, Orders, Reviews } from './market';
import { Disputes, Payments, Payouts, Refunds, Subscriptions } from './money';
import { Audit, Directory, Messages, Privacy, Settings } from './compliance';

export const PAGES: Record<string, ComponentType> = {
  overview: Overview, users: Users, verification: Verification, appeals: Appeals,
  listings: Listings, reviews: Reviews, orders: Orders, deliveries: Deliveries, groups: Groups,
  disputes: Disputes, refunds: Refunds, payouts: Payouts, payments: Payments, subscriptions: Subscriptions,
  directory: Directory, privacy: Privacy, messages: Messages, audit: Audit, settings: Settings
};
