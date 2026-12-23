/* Sample data for the admin console. Same people, orders and amounts as the mobile app prototype
   (design/app-prototype). Fictional; nothing is saved. */

export type AccountType = 'Farmer' | 'Buyer' | 'Business buyer' | 'Transporter' | 'Farm supplier' | 'Farm owner' | 'Job seeker' | 'Consultant';
export interface User { id: string; name: string; type: AccountType; roles: string[]; place: string; phone: string; email: string; status: string; joined: string; plan?: string; orders: number; flags?: number }
export const USERS: User[] = [
  { id: 'U-1001', name: 'Emeka Okafor', type: 'Farmer', roles: ['Farmer', 'Buyer'], place: 'Issele-Uku, Delta', phone: '+234 803 123 4567', email: 'emeka.okafor@example.com', status: 'Verified', joined: '12 Mar 2026', plan: 'Annual · to 23 Nov 2027', orders: 41 },
  { id: 'U-1002', name: 'Ngozi Eze', type: 'Buyer', roles: ['Buyer', 'Group organiser'], place: 'Asaba, Delta', phone: '+234 806 555 0142', email: 'ngozi.eze@example.com', status: 'Active', joined: '2 Apr 2026', orders: 18 },
  { id: 'U-1003', name: 'Sunday Ike', type: 'Transporter', roles: ['Transporter'], place: 'Issele-Uku, Delta', phone: '+234 802 441 9087', email: 'sunday.ike@example.com', status: 'Verified', joined: '20 Apr 2026', orders: 58 },
  { id: 'U-1004', name: 'GreenGrow Agro Inputs', type: 'Farm supplier', roles: ['Farm supplier'], place: 'Agbor, Delta', phone: '+234 809 220 1188', email: 'sales@greengrow.example.com', status: 'Verified', joined: '5 May 2026', plan: 'Supplier annual', orders: 27 },
  { id: 'U-1005', name: 'FreshMart Foods', type: 'Business buyer', roles: ['Business buyer'], place: 'Asaba, Delta', phone: '+234 812 400 7781', email: 'buying@freshmart.example.com', status: 'Active', joined: '9 May 2026', orders: 33 },
  { id: 'U-1006', name: 'Grace Ufuoma', type: 'Farmer', roles: ['Farmer'], place: 'Agbor, Delta', phone: '+234 805 771 2290', email: 'grace@deltapoultry.example.com', status: 'Pending review', joined: '28 Nov 2026', plan: 'Half-yearly', orders: 0 },
  { id: 'U-1007', name: 'Chuka Obi', type: 'Buyer', roles: ['Buyer'], place: 'Onitsha, Anambra', phone: '+234 701 900 3344', email: 'chuka.obi@example.com', status: 'Restricted', joined: '14 Oct 2026', orders: 3, flags: 2 },
  { id: 'U-1008', name: 'Bayo Agrochem', type: 'Farm supplier', roles: ['Farm supplier'], place: 'Warri, Delta', phone: '+234 816 330 4410', email: 'bayo.agrochem@example.com', status: 'Suspended', joined: '2 Sep 2026', plan: 'Supplier quarterly', orders: 12, flags: 4 },
  { id: 'U-1009', name: 'Okonjo Palm Estate', type: 'Farm owner', roles: ['Farm owner'], place: 'Ogwashi-Uku, Delta', phone: '+234 803 662 0019', email: 'estate@okonjo.example.com', status: 'Verified', joined: '7 Jul 2026', plan: 'Annual', orders: 0 },
  { id: 'U-1010', name: 'Dr. Adaeze Nwankwo', type: 'Consultant', roles: ['Consultant'], place: 'Asaba, Delta', phone: '+234 808 115 7720', email: 'adaeze.n@example.com', status: 'Pending review', joined: '28 Nov 2026', orders: 0 },
  { id: 'U-1011', name: 'Musa Danjuma', type: 'Job seeker', roles: ['Job seeker'], place: 'Ibusa, Delta', phone: '+234 902 551 0087', email: 'musa.d@example.com', status: 'Active', joined: '19 Nov 2026', orders: 0 },
  { id: 'U-1012', name: 'Tega Omoru', type: 'Transporter', roles: ['Transporter'], place: 'Asaba, Delta', phone: '+234 803 111 0000', email: 'tega.express@example.com', status: 'Verified', joined: '3 Jun 2026', orders: 27 }
];

/* ---------- verification ---------- */
export interface VerifyCase { id: string; who: string; kind: string; place: string; submitted: string; waited: string; status: string; docs: string[]; checks: [string, boolean | null][]; note?: string; plan?: string }
export const VERIFY: VerifyCase[] = [
  { id: 'VER-3311', who: 'Delta Poultry (Grace Ufuoma)', kind: 'Farmer', place: 'Agbor, Delta', submitted: 'Today, 7:40 am', waited: '3 h', status: 'Pending review', plan: 'Half-yearly · paid', docs: ['National ID (NIN slip)', 'Utility bill · Oct 2026', 'Farm photos (6)', 'Farm location pin'],
    checks: [['Name on ID matches the account', true], ['ID is clear and not expired', true], ['Utility bill is under 3 months old', true], ['Address matches the farm pin', null], ['Photos show a real, working farm', null]] },
  { id: 'VER-3308', who: 'Dr. Adaeze Nwankwo', kind: 'Consultant', place: 'Asaba, Delta', submitted: 'Today, 6:15 am', waited: '4 h', status: 'Pending review', docs: ['National ID', 'Vet council licence VCN-2291', 'Degree certificate', 'Two references'],
    checks: [['Name on ID matches the account', true], ['Licence number is on the council register', null], ['References answered', false]] },
  { id: 'VER-3302', who: 'Tega Express (Tega Omoru)', kind: 'Transporter · vehicle change', place: 'Asaba, Delta', submitted: 'Yesterday', waited: '26 h', status: 'Pending review', docs: ['Driver’s licence', 'Vehicle papers ASB 117 QA', 'Vehicle photo (front, plate)'],
    checks: [['Licence valid', true], ['Plate on papers matches the photo', true], ['Vehicle can carry the stated load', null]] },
  { id: 'VER-3297', who: 'Asaba Grain Hub (Ibrahim Musa)', kind: 'Farmer', place: 'Asaba, Delta', submitted: '28 Nov', waited: '3 days', status: 'More info needed', note: 'Asked for a clearer utility bill on 29 Nov.', docs: ['National ID', 'Utility bill (blurry)', 'Farm photos (3)'],
    checks: [['Name on ID matches the account', true], ['Utility bill readable', false]] },
  { id: 'VER-3290', who: 'GreenGrow Agro Inputs', kind: 'Farm supplier · NAFDAC renewal', place: 'Agbor, Delta', submitted: '27 Nov', waited: '4 days', status: 'Pending review', docs: ['CAC certificate RC-1882041', 'NAFDAC product list', 'Shop photo'],
    checks: [['CAC number valid', true], ['NAFDAC numbers checked on the register', null]] },
  { id: 'VER-3287', who: 'Niger Bridge Logistics (Kelechi Umeh)', kind: 'Transporter · company', place: 'Asaba, Delta', submitted: '27 Nov', waited: '4 days', status: 'Pending review', docs: ['CAC certificate RC-2047716', 'Contact person’s National ID', 'Company logo'],
    checks: [['CAC number valid', true], ['Company name matches the CAC certificate', true], ['Contact’s name matches the ID', null]] },
  { id: 'VER-3281', who: 'Ughelli Fish Farm (Ese Oghene)', kind: 'Farmer', place: 'Ughelli, Delta', submitted: '21 Nov', waited: '—', status: 'Approved', docs: ['National ID', 'Utility bill', 'Farm photos (5)'], checks: [['All checks passed', true]] }
];

/* ---------- listings and reports ---------- */
export interface Report { id: string; listing: string; seller: string; reason: string; reports: number; when: string; status: string; detail: string; nafdac?: string }
export const REPORTS: Report[] = [
  { id: 'REP-882', listing: 'Weed killer, 1 litre', seller: 'Bayo Agrochem', reason: 'Counterfeit or unregistered', reports: 4, when: '30 Nov, 3:50 pm', status: 'Hidden', detail: 'Label shows no NAFDAC number. Two buyers say the seal was broken.', nafdac: 'Missing' },
  { id: 'REP-879', listing: 'Live catfish', seller: 'Ughelli Fish Farm', reason: 'Not as described', reports: 1, when: 'Today, 9:12 am', status: 'Reported', detail: 'Buyer says the fish were smaller than the photos.' },
  { id: 'REP-876', listing: 'Yellow garri, 50 kg bag', seller: 'Asaba Grain Hub', reason: 'Unsafe or spoiled', reports: 2, when: 'Yesterday', status: 'Reported', detail: 'Two buyers report a sour smell and damp bags.', nafdac: '01-8840 (valid)' },
  { id: 'REP-870', listing: 'Bush meat (antelope)', seller: 'Oghara Greens', reason: 'Prohibited item', reports: 1, when: '29 Nov', status: 'Removed', detail: 'Wildlife is on the prohibited list.' },
  { id: 'REP-866', listing: 'Fresh tomatoes (Roma)', seller: 'Okafor Family Farm', reason: 'Scam or off-platform payment', reports: 1, when: '28 Nov', status: 'Kept', detail: 'Report not supported: seller only shared farm-gate hours.' },
  { id: 'REP-861', listing: 'Day-old broiler chicks', seller: 'Amo Hatchery', reason: 'Not as described', reports: 1, when: '27 Nov', status: 'Under review', detail: 'Buyer says 4 of 50 chicks died on day one.' }
];
export const STALE = [
  { listing: 'Yellow maize, 100 kg bag', seller: 'Okafor Family Farm', last: '6 days ago' },
  { listing: 'Glyphosate herbicide', seller: 'GreenGrow Agro Inputs', last: '8 days ago' },
  { listing: 'Smoked fish', seller: 'Ughelli Fish Farm', last: '9 days ago' }
];

/* ---------- reviews ---------- */
export const REVIEWS = [
  { id: 'RV-410', who: 'Chuka Obi', about: 'Okafor Family Farm', stars: 1, text: 'Terrible farm, never buy from them. They are thieves.', redact: 'They are thieves.', when: '17 Nov', status: 'Under review', appeal: 'Farmer asked us to check: the buyer never ordered from this farm.', order: 'None found' },
  { id: 'RV-407', who: 'Mama Put Kitchen', about: 'Ike Haulage', stars: 2, text: 'Driver came 2 hours late and was rude. His number is 0803 111 0000, call him and complain.', redact: 'His number is 0803 111 0000, call him and complain.', when: '25 Nov', status: 'Under review', appeal: 'Transporter says traffic on the Niger Bridge; asks to remove "rude".', order: 'OGF-10409' },
  { id: 'RV-402', who: 'Ngozi Eze', about: 'Okafor Family Farm', stars: 5, text: 'Very fresh tomatoes, well packed.', when: '24 Nov', status: 'Published', order: 'OGF-10421' }
];

/* ---------- orders and deliveries ---------- */
export interface Order { id: string; buyer: string; seller: string; item: string; total: number; fee: number; delivery: number; how: 'Pickup' | 'Delivery'; status: string; when: string; transporter?: string; code: string; codeTries?: number }
export const ORDERS: Order[] = [
  { id: 'OGF-10461', buyer: 'Ngozi Eze', seller: 'GreenGrow Agro Inputs', item: 'NPK 15-15-15 · 20 bags', total: 750000, delivery: 15000, fee: 2000, how: 'Delivery', status: 'Preparing', when: 'Today, 11:02 am', code: '3054' },
  { id: 'OGF-10452', buyer: 'Ngozi Eze', seller: 'Okafor Family Farm', item: 'Fresh tomatoes · 60 kg', total: 21000, delivery: 6500, fee: 513, how: 'Delivery', status: 'In transit', when: 'Today, 11:52 am', transporter: 'Ike Haulage', code: '7316' },
  { id: 'OGF-10448', buyer: 'FreshMart Foods', seller: 'Delta Poultry', item: 'Layer eggs · 40 crates', total: 208000, delivery: 12000, fee: 2000, how: 'Delivery', status: 'Code help', when: 'Today, 9:30 am', transporter: 'Agbor Cold Van', code: '5521', codeTries: 3 },
  { id: 'OGF-10421', buyer: 'Ngozi Eze', seller: 'Okafor Family Farm', item: 'Fresh tomatoes · 20 kg', total: 7000, delivery: 0, fee: 205, how: 'Pickup', status: 'Preparing', when: 'Today, 9:00 am', code: '4821' },
  { id: 'OGF-10418', buyer: 'FreshMart Foods', seller: 'Okafor Family Farm', item: 'Sweet peppers · 40 Derica', total: 72000, delivery: 0, fee: 1180, how: 'Pickup', status: 'Preparing', when: '2 h ago', code: '1907' },
  { id: 'OGF-10409', buyer: 'Mama Put Kitchen', seller: 'Okafor Family Farm', item: 'Ugu · 30 bunches', total: 18000, delivery: 0, fee: 370, how: 'Pickup', status: 'Collected', when: 'Today, 8:30 am', code: '5530' },
  { id: 'OGF-10402', buyer: 'Okafor Family Farm', seller: 'GreenGrow Agro Inputs', item: 'Knapsack sprayer · 2 units', total: 64000, delivery: 0, fee: 1060, how: 'Pickup', status: 'Ready for pickup', when: 'Yesterday', code: '2650' },
  { id: 'OGF-10288', buyer: 'Ngozi Eze', seller: 'Ughelli Fish Farm', item: 'Live catfish · 8 kg', total: 22400, delivery: 9000, fee: 571, how: 'Delivery', status: 'Delivered', when: '20 Nov', transporter: 'Agbor Cold Van', code: '' }
];

/* ---------- disputes ---------- */
export interface Dispute { id: string; order: string; buyer: string; against: string; issue: string; amount: number; opened: string; status: string; hold: number; steps: number; messages: [string, string][] }
export const DISPUTES: Dispute[] = [
  { id: 'DSP-2031', order: 'OGF-10452', buyer: 'Ngozi Eze', against: 'Okafor Family Farm · Ike Haulage', issue: '8 kg short (52 of 60 kg)', amount: 2800, opened: 'Today, 3:20 pm', status: 'Under review', hold: 2800, steps: 2,
    messages: [['Ngozi Eze, buyer', 'Received 52 kg instead of 60 kg. Third basket was half full. Photos attached.'], ['Emeka Okafor, farmer', 'We loaded 3 full baskets, 60 kg. Scale photo attached.'], ['Sunday Ike, transporter', 'I confirmed 60 kg at pickup. One basket tipped on the Ibusa road. I am sorry.']] },
  { id: 'DSP-2029', order: 'OGF-10448', buyer: 'FreshMart Foods', against: 'Delta Poultry', issue: '6 crates cracked', amount: 31200, opened: 'Today, 10:05 am', status: 'Waiting for reply', hold: 31200, steps: 1,
    messages: [['FreshMart Foods, buyer', 'Six crates arrived with many cracked eggs. Photos attached.']] },
  { id: 'DSP-2024', order: 'OGF-10288', buyer: 'Ngozi Eze', against: 'Ughelli Fish Farm', issue: 'Fish smaller than listed', amount: 4200, opened: '22 Nov', status: 'Under review', hold: 22400, steps: 2,
    messages: [['Ngozi Eze, buyer', 'Fish were about 600 g each, the listing said 1 kg.'], ['Ese Oghene, farmer', 'We sell by total weight. 8 kg was weighed in front of the driver.']] },
  { id: 'DSP-2017', order: 'OGF-10377', buyer: 'Tunde Bakare', against: 'Okafor Family Farm', issue: 'Plantain overripe', amount: 4500, opened: '18 Nov', status: 'Resolved', hold: 0, steps: 4, messages: [['OgaFarm support', 'Partial refund of ₦4,500 approved. Case closed.']] }
];

/* ---------- refunds ---------- */
export interface Refund { id: string; what: string; who: string; kind: 'Full' | 'Partial'; amount: number; of: number; to: string; reason: string; asked: string; status: string; by?: string }
export const REFUNDS: Refund[] = [
  { id: 'RF-1101', what: 'Subscription OGF-SUB-88213', who: 'Emeka Okafor', kind: 'Full', amount: 700, of: 41400, to: 'Card ending 4417', reason: 'Charged twice: gateway fee duplicated', asked: 'Today, 10:40 am', status: 'Requested' },
  { id: 'RF-1098', what: 'Group G-163 · catfish (did not fill)', who: '3 members', kind: 'Full', amount: 42600, of: 42600, to: 'Original cards', reason: 'Group missed its target by the deadline', asked: '18 Nov', status: 'Refund started', by: 'Automatic · approved by Kelechi Obi' },
  { id: 'RF-1095', what: 'Order OGF-10452 · dispute DSP-2031', who: 'Ngozi Eze', kind: 'Partial', amount: 2800, of: 28013, to: 'Card ending 4417', reason: '8 kg short, loss in transit', asked: 'Today, 4:10 pm', status: 'Requested' },
  { id: 'RF-1090', what: 'Order OGF-10377 · dispute DSP-2017', who: 'Tunde Bakare', kind: 'Partial', amount: 4500, of: 18370, to: 'Bank transfer (original)', reason: 'Plantain overripe', asked: '18 Nov', status: 'Refunded', by: 'Kelechi Obi, 19 Nov' },
  { id: 'RF-1087', what: 'Order OGF-10399 · farm could not supply', who: 'Mama Put Kitchen', kind: 'Full', amount: 12240, of: 12240, to: 'Card ending 0091', reason: 'Seller cancelled', asked: '17 Nov', status: 'Refund started', by: 'Automatic' }
];

/* ---------- payouts ---------- */
export interface Payout { id: string; payee: string; type: string; order: string; amount: number; status: string; when: string; account: string; note?: string }
export const PAYOUTS: Payout[] = [
  { id: 'PO-7741', payee: 'Okafor Family Farm', type: 'Farmer', order: 'OGF-10409', amount: 18000, status: '48 h hold', when: 'Eligible Thu 8:30 am', account: 'GTBank ••4471' },
  { id: 'PO-7738', payee: 'GreenGrow Agro Inputs', type: 'Supplier', order: 'SUP-2218', amount: 196000, status: 'Eligible', when: 'In today’s 4 pm run', account: 'Access ••0932' },
  { id: 'PO-7735', payee: 'Ughelli Fish Farm', type: 'Farmer', order: 'OGF-10288', amount: 22400, status: 'On hold', when: 'Dispute DSP-2024', account: 'Zenith ••7720', note: 'Held while the dispute is open' },
  { id: 'PO-7734', payee: 'Agbor Cold Van', type: 'Transporter', order: 'OGF-10288', amount: 9000, status: 'On hold', when: 'Dispute DSP-2024', account: 'Opay ••5501', note: 'Held while the dispute is open' },
  { id: 'PO-7729', payee: 'GreenGrow Agro Inputs', type: 'Supplier', order: 'SUP-2231', amount: 245000, status: '48 h hold', when: 'Eligible tomorrow 4 pm', account: 'Access ••0932' },
  { id: 'PO-7720', payee: 'Bayo Agrochem', type: 'Supplier', order: 'SUP-2170', amount: 88000, status: 'On hold', when: 'Fraud check FRD-12', account: 'UBA ••3310', note: 'Account suspended: safety case SAF-0217' },
  { id: 'PO-7712', payee: 'Okafor Family Farm', type: 'Farmer', order: 'OGF-10377', amount: 18000, status: 'Paid out', when: '22 Nov', account: 'GTBank ••4471' },
  { id: 'PO-7706', payee: 'Tega Express', type: 'Transporter', order: 'OGF-10301', amount: 7500, status: 'Paid out', when: '21 Nov', account: 'Opay ••2210' }
];

/* ---------- payout account changes (client reply 4) ---------- */
export interface PayoutChange { id: string; who: string; type: string; from: string; to: string; nameMatch: string; match: boolean; at: string; pauseEnds: string; hoursLeft: number; status: string; review?: string; trail: [string, string][] }
export const PAYOUT_CHANGES: PayoutChange[] = [
  { id: 'PAC-0219', who: 'Okafor Family Farm', type: 'Farmer', from: 'Zenith ••1180', to: 'GTBank ••4471', nameMatch: 'EMEKA OKAFOR · matches verified ID', match: true, at: 'Fri 5 Dec, 2:40 pm', pauseEnds: 'Sun 7 Dec, 2:40 pm', hoursLeft: 46, status: '48 h pause',
    trail: [['5 Dec, 2:38 pm', 'Password re-entered'], ['5 Dec, 2:39 pm', 'Email code confirmed'], ['5 Dec, 2:39 pm', 'Gateway name lookup: EMEKA OKAFOR, matches verified ID'], ['5 Dec, 2:40 pm', 'Change saved · payouts paused 48 h · alert sent by email and app']] },
  { id: 'PAC-0217', who: 'Tega Express', type: 'Transporter', from: 'Opay ••2210', to: 'Kuda ••9034', nameMatch: 'TEGA OMORU · matches verified ID', match: true, at: 'Thu 4 Dec, 9:15 pm', pauseEnds: 'Frozen', hoursLeft: 0, status: 'Frozen by user',
    trail: [['4 Dec, 9:15 pm', 'Change saved from a new device in Lagos'], ['4 Dec, 9:15 pm', 'Alert sent by email and app'], ['4 Dec, 9:42 pm', 'User tapped “This wasn’t me” · change and payouts frozen · case SUP-3310 opened']] },
  { id: 'PAC-0214', who: 'Delta Fresh Growers', type: 'Farmer', from: 'None (new account)', to: 'Moniepoint ••6612', nameMatch: 'DELTA FRESH GROWERS · matches business name', match: true, at: 'Wed 3 Dec, 10:05 am', pauseEnds: 'Passed', hoursLeft: 0, status: 'Review first payout', review: 'Changed 2 days after sign-up, with a payout of ₦96,000 waiting',
    trail: [['1 Dec', 'Account created and verified'], ['3 Dec, 10:05 am', 'Payout account added'], ['5 Dec, 10:05 am', '48 h pause passed · first payout held for review']] },
  { id: 'PAC-0211', who: 'Bayo Agrochem', type: 'Supplier', from: 'UBA ••3310', to: 'Access ••7781', nameMatch: 'K. ADEBAYO · does not match BAYO AGROCHEM LTD', match: false, at: 'Tue 2 Dec, 6:50 pm', pauseEnds: '—', hoursLeft: 0, status: 'Blocked: name mismatch',
    trail: [['2 Dec, 6:49 pm', 'Email code confirmed'], ['2 Dec, 6:50 pm', 'Gateway name lookup: K. ADEBAYO, does not match the verified business name · change refused']] }
];

/* ---------- payments ---------- */
export const PAYMENTS = [
  { id: 'PAY-55102', ref: 'OGF-10461', who: 'Ngozi Eze', what: 'Order · NPK 20 bags', amount: 767000, fee: 2000, status: 'Matched', when: 'Today, 11:02 am', split: 'GreenGrow ₦765,000 · gateway ₦2,000' },
  { id: 'PAY-55098', ref: 'OGF-SUB-88190', who: 'Grace Ufuoma', what: 'Subscription · Half-yearly', amount: 45000, fee: 0, status: 'Mismatch', when: 'Today, 7:12 am', split: 'Expected ₦25,475 (₦25,000 + ₦475 fee)' },
  { id: 'PAY-55091', ref: 'OGF-10452', who: 'Ngozi Eze', what: 'Order · tomatoes + delivery', amount: 28013, fee: 513, status: 'Matched', when: 'Today, 11:52 am', split: 'Okafor ₦21,000 · Ike Haulage ₦6,500 · gateway ₦513' },
  { id: 'PAY-55087', ref: 'G-208', who: 'Amaka Obi', what: 'Group share · 2 shares', amount: 15325, fee: 325, status: 'Matched', when: 'Today, 8:40 am', split: 'Okafor ₦15,000 · gateway ₦325' },
  { id: 'PAY-55080', ref: 'OGF-10399', who: 'Mama Put Kitchen', what: 'Order · peppers', amount: 12240, fee: 240, status: 'Failed', when: 'Yesterday', split: 'Bank declined. No money taken.' }
];

/* ---------- subscriptions ---------- */
export const PLANS = [
  { name: 'Monthly', length: '1 month', price: 5000, active: 41 },
  { name: 'Half-yearly', length: '6 months', price: 25000, active: 63 },
  { name: 'Annual', length: '12 months', price: 40000, active: 44 }
];
/** What admin controls per account type: is a plan needed, which plans, prices and the free trial. */
export interface PlanSetup { paid: boolean; plans: { name: string; length: string; price: number; on: boolean }[]; trial: boolean; months: number; trialOn: string[] }
const setup = (paid: boolean): PlanSetup => ({ paid, plans: PLANS.map(({ name, length, price }) => ({ name, length, price, on: true })), trial: paid, months: 3, trialOn: ['Monthly'] });
export const PLAN_SETUP: Record<string, PlanSetup> = {
  'Farmer': setup(true), 'Farm supplier': setup(true), 'Farm owner': setup(true),
  'Business buyer': setup(false), 'Transporter': setup(false), 'Consultant': setup(false)
};
export const SUBS = [
  { who: 'Emeka Okafor', type: 'Farmer', plan: 'Annual', until: '23 Nov 2027', renew: 'Auto-renew on', status: 'Active' },
  { who: 'Grace Ufuoma', type: 'Farmer', plan: 'Half-yearly', until: 'Not started', renew: 'Manual', status: 'Payment pending' },
  { who: 'Chika Nwosu', type: 'Farmer', plan: 'Monthly', until: '2 Mar 2027', renew: 'First payment 2 Mar 2027 · ₦5,175', status: 'Free trial' },
  { who: 'Ese Oghene', type: 'Farmer', plan: 'Monthly', until: '7 Dec 2026', renew: 'Reminder sent (7 days)', status: 'Expiring' },
  { who: 'Asaba Grain Hub', type: 'Farmer', plan: 'Annual', until: '2 Dec 2026', renew: 'Renewal failed · retry 5 Dec', status: 'Grace period' },
  { who: 'GreenGrow Agro Inputs', type: 'Supplier', plan: 'Supplier annual', until: '5 May 2027', renew: 'Auto-renew on', status: 'Active' },
  { who: 'Oghara Greens', type: 'Farmer', plan: 'Monthly', until: '20 Nov 2026', renew: 'Renewal off', status: 'Expired' }
];

/* ---------- groups and rescue ---------- */
export const GROUPS = [
  { id: 'G-208', title: 'Tomatoes for Okpanam Road families', farm: 'Okafor Family Farm', organiser: 'Ngozi Eze', paid: 7, target: 12, deadline: 'Wed 3 Dec, 6 pm', status: 'Filling' },
  { id: 'G-221', title: 'Ugu for Asaba Mums Co-op', farm: 'Okafor Family Farm', organiser: 'Blessing Ikem', paid: 14, target: 14, deadline: 'Collected Sat 6 Dec', status: 'Fulfilment' },
  { id: 'G-214', title: 'Plantain for Cable Point shops', farm: 'Okafor Family Farm', organiser: 'Amaka Obi', paid: 5, target: 8, deadline: 'Fri 5 Dec', status: 'Waiting for farmer' },
  { id: 'G-163', title: 'Catfish for Christmas', farm: 'Ughelli Fish Farm', organiser: 'Chidi Nwosu', paid: 3, target: 8, deadline: 'Refunded 18 Nov', status: 'Cancelled' }
];
export const RESCUE = [
  { id: 'RS-55', item: 'Ripe plantain · 22 bunches left', farm: 'Okafor Family Farm', price: '₦3,000 (usually ₦4,500)', sellBy: 'Wed 3 Dec', status: 'Live' },
  { id: 'RS-52', item: 'Tomatoes, soft · 80 kg', farm: 'Delta Fresh Growers', price: '₦200 / kg (usually ₦350)', sellBy: 'Tue 2 Dec', status: 'Flagged' },
  { id: 'RS-49', item: 'Ugu · 40 bunches', farm: 'Okafor Family Farm', price: '₦400 (usually ₦600)', sellBy: '28 Nov', status: 'Sold out' }
];

/* ---------- jobs, consultants, markets ---------- */
export const JOBS = [
  { id: 'J-5012', title: 'Tomato harvesters · 6 workers', who: 'Okafor Family Farm', pay: '₦4,000 per day', status: 'Live', flag: '' },
  { id: 'J-5009', title: 'Farm hands · 20 workers', who: 'Quick Agro Jobs', pay: '₦2,000 per day', status: 'Flagged', flag: '3 reports: asks applicants for a ₦5,000 “form fee”' },
  { id: 'J-4998', title: 'Tractor operator', who: 'Okonjo Palm Estate', pay: '₦9,000 per day', status: 'Live', flag: '' }
];
export const CONSULTANTS = [
  { name: 'Dr. Adaeze Nwankwo', field: 'Veterinary (poultry)', place: 'Asaba', status: 'Pending review' },
  { name: 'Mr. Femi Bello', field: 'Agronomy (soil, crops)', place: 'Agbor', status: 'Live' },
  { name: 'Mrs. Joy Okeke', field: 'Fish farming', place: 'Ughelli', status: 'Needs info' }
];
export const MARKETS = [
  { name: 'Ibusa Cassava Collection Point', town: 'Ibusa', by: 'Suggested by Emeka Okafor', status: 'Under review' },
  { name: 'Ogbeogonogo Market', town: 'Asaba', by: 'OgaFarm team', status: 'Live' },
  { name: 'Agbor Main Market', town: 'Agbor', by: 'Suggested by Grace Ufuoma', status: 'Under review' }
];

/* ---------- appeals ---------- */
export const APPEALS = [
  { id: 'APL-0041', who: 'Bayo Agrochem', what: 'Account suspended', reason: 'Unregistered weed killer (Product safety §5) · case SAF-0217', sent: 'Today, 8:20 am', status: 'Appeal sent', text: 'The product is registered. The number is A4-1027L, photo attached. The old stock had a missing label.' },
  { id: 'APL-0039', who: 'Chuka Obi', what: 'Reviews restricted', reason: 'Abusive review RV-410 (Acceptable use §5)', sent: 'Yesterday', status: 'Appeal sent', text: 'I was angry. I will not write like that again.' },
  { id: 'APL-0036', who: 'Quick Agro Jobs', what: 'Job posting blocked', reason: 'Asked applicants for a fee (BR-JOB-05)', sent: '28 Nov', status: 'Upheld', text: 'The fee was for transport.' }
];

/* ---------- privacy and deletion ---------- */
export interface PrivacyCase { id: string; who: string; kind: string; asked: string; due: string; status: string; identity: string; blockers?: string; off?: string; cancelUntil?: string; anonymiseOn?: string; daysLeft?: number; hold?: string; trail?: [string, string][] }
export const PRIVACY: PrivacyCase[] = [
  { id: 'PRV-0412', who: 'Ngozi Eze', kind: 'Download my data', asked: 'Today, 9:00 am', due: 'Reply by 8 Dec · complete by 31 Dec', status: 'New', identity: 'Not checked' },
  { id: 'DEL-0091', who: 'Musa Danjuma', kind: 'Delete account', asked: 'Today, 8:15 am', due: 'Anonymise on 1 Jan 2027', status: 'Switched off', identity: 'Confirmed by email code', blockers: 'None',
    off: '2 Dec 2026, 8:15 am', cancelUntil: '31 Dec 2026', anonymiseOn: '1 Jan 2027', daysLeft: 30,
    trail: [['2 Dec, 8:15 am', 'User asked to delete the account in the app'], ['2 Dec, 8:16 am', 'Identity confirmed by email code'], ['2 Dec, 8:16 am', 'Account switched off · listings hidden · renewals cancelled'], ['2 Dec, 8:16 am', 'Email sent: 30 days to cancel, what is kept and why']] },
  { id: 'DEL-0087', who: 'Emeka Okafor', kind: 'Delete account', asked: '29 Nov', due: 'Paused by a legal hold', status: 'On legal hold', identity: 'Confirmed', blockers: '2 open orders (OGF-10452, OGF-10288 dispute)',
    off: '29 Nov 2026', cancelUntil: '29 Dec 2026', anonymiseOn: 'After the hold ends', daysLeft: 27, hold: 'Open dispute DSP-2024 and order OGF-10452 · added by Zainab Musa, 29 Nov',
    trail: [['29 Nov, 4:02 pm', 'User asked to delete the account'], ['29 Nov, 4:03 pm', 'Account switched off'], ['29 Nov, 4:20 pm', 'Legal hold added by Zainab Musa: open dispute and order']] },
  { id: 'PRV-0405', who: 'FreshMart Foods', kind: 'Fix my details', asked: '27 Nov', due: 'Reply by 4 Dec', status: 'New', identity: 'Confirmed' },
  { id: 'DEL-0084', who: 'Kemi Ojo', kind: 'Delete account', asked: '22 Nov', due: 'Cancelled by the user on 25 Nov', status: 'Cancelled by user', identity: 'Confirmed', blockers: 'None',
    trail: [['22 Nov', 'Account switched off'], ['25 Nov', 'User cancelled the deletion · account back on']] },
  { id: 'DEL-0071', who: 'Oghara Greens', kind: 'Delete account', asked: '20 Oct', due: 'Anonymised 19 Nov', status: 'Anonymised', identity: 'Confirmed', blockers: 'None',
    trail: [['20 Oct', 'Account switched off'], ['19 Nov', 'Personal details anonymised automatically after 30 days · ID A-7F3K21'], ['19 Nov', 'Completion email sent: orders, payments and invoices kept 6 years under the anonymous ID']] }
];

/* ---------- notifications ---------- */
export const BROADCASTS = [
  { title: 'Renewal reminder · 7 days', audience: 'Plans ending 8 Dec', channel: 'App, email', when: 'Daily, 8 am', status: 'Scheduled', kind: 'Service' },
  { title: 'Harmattan tips for poultry', audience: 'Poultry farmers who opted in (412)', channel: 'Email', when: 'Sent 28 Nov', status: 'Sent', kind: 'Marketing' },
  { title: 'Safety recall: Weed killer A4-1027L batch 22', audience: 'Buyers of the batch (9)', channel: 'App, email', when: 'Sent 30 Nov', status: 'Sent', kind: 'Safety' },
  { title: 'Christmas group deals', audience: 'Buyers who opted in (2,140)', channel: 'App, email', when: 'Draft', status: 'Draft', kind: 'Marketing' }
];

/* ---------- audit ---------- */
export const AUDIT: [string, string, string, string, string][] = [
  ['Today, 11:20 am', 'Aisha Bello', 'Verification', 'Approved VER-3281 Ughelli Fish Farm', '102.89.14.7'],
  ['Today, 10:58 am', 'Kelechi Obi', 'Payouts', 'Released PO-7738 to GreenGrow (₦196,000)', '102.89.14.9'],
  ['Today, 10:31 am', 'Zainab Musa', 'Deliveries', 'Resent delivery code for OGF-10448 to the buyer’s email and app', '102.89.14.3'],
  ['Today, 9:47 am', 'Ifeoma Nnaji', 'Listings', 'Hid REP-882 Weed killer, 1 litre (Bayo Agrochem)', '102.89.14.5'],
  ['Today, 9:02 am', 'Tunde Adeyemi', 'Settings', 'Changed Half-yearly price for farmers ₦45,000 → ₦25,000', '102.89.14.1'],
  ['Yesterday, 5:10 pm', 'Kelechi Obi', 'Refunds', 'Approved RF-1090 partial refund ₦4,500', '102.89.14.9'],
  ['Yesterday, 4:12 pm', 'Ifeoma Nnaji', 'Users', 'Suspended Bayo Agrochem · reason sent to user', '102.89.14.5'],
  ['Yesterday, 2:30 pm', 'Zainab Musa', 'Privacy', 'Confirmed identity for DEL-0091', '102.89.14.3']
];
