/* Legal pages shown in the app: plain-language key points from the client's policies (docs/reference/policy).
   The full text is served from the website. Contact mailboxes and address confirmed by the client (reply 5). */
import type { IconName } from '@/ui/Icon';

export interface LegalPage { key: string; title: string; icon: IconName; effective: string; points: string[] }

export const LEGAL: LegalPage[] = [
  { key: 'Terms', title: 'Terms and conditions', icon: 'doc', effective: 'April 2027', points: [
    'OgaFarm is owned and operated by Chatpliance Inc., 1025 King Street East, Unit 107, Cambridge, Ontario N3H 3P5, Canada. Ontario law applies, subject to mandatory Nigerian law.',
    'You must be 18 or older to use OgaFarm.',
    'OgaFarm connects buyers, farmers, suppliers and transporters. It does not sell the products itself.',
    'Subscriptions buy access to tools, not guaranteed sales or profit.',
    'We may restrict or suspend accounts for documented violations. You are told why and can appeal.'
  ] },
  { key: 'Privacy', title: 'Privacy and data protection', icon: 'shield', effective: 'April 2027', points: [
    'We follow PIPEDA (Canada) and the Nigeria Data Protection Act and GAID 2025.',
    'We collect what we need to run your account, orders, payments, verification and support.',
    'You can access, correct, download or delete your data, and withdraw consent.',
    'We reply to privacy requests within 5 business days and complete them within 30 days.',
    'Payment card information is processed by independent third-party payment service providers. Neither OgaFarm nor Chatpliance Inc. stores full payment card details. OgaFarm never sees your full card number.',
    'Privacy questions and requests: privacy@farmoga.com.'
  ] },
  { key: 'Billing', title: 'Subscription, billing and refunds', icon: 'receipt', effective: 'April 2027', points: [
    'Introductory plans: 1 month ₦5,000, 6 months ₦25,000, 12 months ₦40,000, in naira. Prices can differ by account type; yours is shown before you pay. The gateway fee is shown and paid by you.',
    'Where a free trial is offered, we show the first payment date and amount before you start. The first payment is taken automatically when the trial ends, unless you cancel before then.',
    'A price change never affects a period you already paid for. We tell you at least 30 days before a new price applies to your renewal.',
    'Before you pay we show the price, currency, tax, length, renewal, how to cancel and refund terms.',
    'Renewal reminders go out 7 days and 1 day before your plan ends.',
    'Cancel future renewals any time. You keep access until the end date. Cancelling alone gives no refund.',
    'Refund requests made within seven (7) calendar days of a successful subscription payment are assessed and need approval. Requests after that do not qualify for a discretionary refund, unless the law or a contract requires one.',
    'Exceptions, at any time: a duplicate payment, an unauthorised or incorrect charge, or a payment collected without giving the subscription access you paid for.',
    'Cancelling stops future renewals but does not refund the current subscription period.',
    'Billing and refund questions: billing@farmoga.com.'
  ] },
  { key: 'Marketplace payments', title: 'Marketplace payments and settlement', icon: 'coins', effective: 'April 2027', points: [
    'Buyers pay 100% up front through Flutterwave, our payment provider. Flutterwave holds the money and releases it. OgaFarm never holds marketplace money and is not responsible for holding payouts.',
    'The buyer pays the gateway fee on products and on delivery. There is no OgaFarm commission.',
    'Delivery is a separate line, paid by the buyer unless the seller offers free delivery.',
    'Flutterwave pays sellers and transporters 24 to 48 hours after delivery or pickup is confirmed with the buyer’s code, if no problem is reported.',
    'A dispute holds only the amount involved, for only as long as needed. Off-platform payments are not protected.'
  ] },
  { key: 'Product safety', title: 'Product safety and prohibited items', icon: 'seal', effective: 'April 2027', points: [
    'Listings must show condition, storage, known defects, shelf life or expiry, and a NAFDAC or registration number where needed.',
    'Prohibited: contaminated or unsafe food, counterfeit inputs, recalled or unregistered products, illegal wildlife, banned pesticides and chemicals, stolen goods, unlawfully expired products.',
    'Imperfect produce can be sold only if it is safe, with defects disclosed before purchase.',
    'Suppliers must give usage and safety instructions for regulated inputs.',
    'Verification checks the seller, not every product. Report anything unsafe from the listing.'
  ] },
  { key: 'Acceptable use', title: 'Acceptable use and security', icon: 'lock', effective: 'April 2027', points: [
    'No hacking, scraping, fake accounts, spam or attempts to bypass payments.',
    'No fraud, fake reviews, or asking users to pay outside OgaFarm.',
    'Report suspected fraud, scams, security incidents and policy violations to support@farmoga.com. You can always report suspected crime directly to law enforcement or regulators.',
    'We investigate and may remove content or suspend accounts. You can appeal a decision.'
  ] },
  { key: 'Cookies', title: 'Cookies and tracking', icon: 'eye', effective: 'April 2027', points: [
    'Essential storage keeps you signed in and the app working. It cannot be turned off.',
    'Analytics and marketing tracking are off until you turn them on in Privacy settings.',
    'You can change your choice any time.'
  ] },
  { key: 'Marketing', title: 'Marketing messages and consent', icon: 'mail', effective: 'April 2027', points: [
    'We send marketing only if you said yes. The box is never ticked for you.',
    'Every marketing message names OgaFarm and has a way to unsubscribe.',
    'Unsubscribe requests take effect within 10 business days.',
    'Order, payment, safety and security messages are not marketing and still reach you.'
  ] },
  { key: 'Data retention', title: 'Data retention and account deletion', icon: 'clock', effective: 'April 2027', points: [
    'Chatpliance Inc. (OgaFarm) keeps personal information only for defined business purposes and for legal, regulatory, contractual and security requirements.',
    'You can ask to delete your account in the app (Privacy and data) or by email to privacy@farmoga.com.',
    'Verified deletion requests are processed within 30 calendar days, subject to lawful retention exceptions and statutory deadlines. Your account is switched off at once and you can cancel within those 30 days.',
    'Nothing is deleted instantly. After 30 days your personal details are removed or anonymised. Orders, payments and invoices are kept for 6 years under an anonymous ID, as the law requires.',
    'Identity documents are securely deleted within 90 calendar days after verification, unless a documented lawful purpose needs them longer.',
    'Chatbot conversations and security logs: 12 months. Backups: up to 90 days.'
  ] }
];
