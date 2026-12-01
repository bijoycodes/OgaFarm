/* Legal pages shown in the app: plain-language key points from the client's policies (docs/reference/policy).
   The full text is served from the website; placeholders like contact emails are still to be confirmed. */
import type { IconName } from '@/ui/Icon';

export interface LegalPage { key: string; title: string; icon: IconName; effective: string; points: string[] }

export const LEGAL: LegalPage[] = [
  { key: 'Terms', title: 'Terms and conditions', icon: 'doc', effective: 'April 2026', points: [
    'OgaFarm is owned and operated by Chatpliance Inc., Canada. Ontario law applies, subject to mandatory Nigerian law.',
    'You must be 18 or older to use OgaFarm.',
    'OgaFarm connects buyers, farmers, suppliers and transporters. It does not sell the products itself.',
    'Subscriptions buy access to tools, not guaranteed sales or profit.',
    'We may restrict or suspend accounts for documented violations. You are told why and can appeal.'
  ] },
  { key: 'Privacy', title: 'Privacy and data protection', icon: 'shield', effective: 'April 2026', points: [
    'We follow PIPEDA (Canada) and the Nigeria Data Protection Act and GAID 2025.',
    'We collect what we need to run your account, orders, payments, verification and support.',
    'You can access, correct, download or delete your data, and withdraw consent.',
    'We reply to privacy requests within 5 business days and complete them within 30 days.',
    'Card details are handled by our payment provider. OgaFarm never sees your full card number.'
  ] },
  { key: 'Billing', title: 'Subscription, billing and refunds', icon: 'receipt', effective: 'To be confirmed', points: [
    'Farmer plans: 3 months ₦30,000, 6 months ₦45,000, 12 months ₦95,000, in naira. The gateway fee is shown and paid by you.',
    'Before you pay we show the price, currency, tax, length, renewal, how to cancel and refund terms.',
    'Renewal reminders go out 7 days and 1 day before your plan ends.',
    'Cancel future renewals any time. You keep access until the end date. Cancelling alone gives no refund.',
    'Refund requests: answered in 2 business days, decided in 10, and approved refunds start within 5.'
  ] },
  { key: 'Marketplace payments', title: 'Marketplace payments and settlement', icon: 'coins', effective: 'April 2026', points: [
    'Buyers pay 100% up front through our payment provider’s marketplace feature. OgaFarm never holds marketplace money.',
    'The buyer pays the gateway fee on products and on delivery. There is no OgaFarm commission.',
    'Delivery is a separate line, paid by the buyer unless the seller offers free delivery.',
    'Sellers and transporters are paid 24 hours after delivery or pickup is confirmed with the buyer’s code, if no problem is reported.',
    'A dispute holds only the amount involved, for only as long as needed. Off-platform payments are not protected.'
  ] },
  { key: 'Product safety', title: 'Product safety and prohibited items', icon: 'seal', effective: 'April 2026', points: [
    'Listings must show condition, storage, known defects, shelf life or expiry, and a NAFDAC or registration number where needed.',
    'Prohibited: contaminated or unsafe food, counterfeit inputs, recalled or unregistered products, illegal wildlife, banned pesticides and chemicals, stolen goods, unlawfully expired products.',
    'Imperfect produce can be sold only if it is safe, with defects disclosed before purchase.',
    'Suppliers must give usage and safety instructions for regulated inputs.',
    'Verification checks the seller, not every product. Report anything unsafe from the listing.'
  ] },
  { key: 'Acceptable use', title: 'Acceptable use and security', icon: 'lock', effective: 'To be confirmed', points: [
    'No hacking, scraping, fake accounts, spam or attempts to bypass payments.',
    'No fraud, fake reviews, or asking users to pay outside OgaFarm.',
    'Report security issues to us. Do not test them on other users.',
    'We investigate and may remove content or suspend accounts. You can appeal a decision.'
  ] },
  { key: 'Cookies', title: 'Cookies and tracking', icon: 'eye', effective: 'April 2026', points: [
    'Essential storage keeps you signed in and the app working. It cannot be turned off.',
    'Analytics and marketing tracking are off until you turn them on in Privacy settings.',
    'You can change your choice any time.'
  ] },
  { key: 'Marketing', title: 'Marketing messages and consent', icon: 'mail', effective: 'To be confirmed', points: [
    'We send marketing only if you said yes. The box is never ticked for you.',
    'Every marketing message names OgaFarm and has a way to unsubscribe.',
    'Unsubscribe requests take effect within 10 business days.',
    'Order, payment, safety and security messages are not marketing and still reach you.'
  ] },
  { key: 'Data retention', title: 'Data retention and account deletion', icon: 'clock', effective: 'To be confirmed', points: [
    'Closed account profile: deleted or anonymised within 30 days of a verified request.',
    'ID documents: deleted within 90 days after verification.',
    'Financial records: kept for 6 years, as the law requires.',
    'Chatbot conversations and security logs: 12 months. Backups: up to 90 days.'
  ] }
];
