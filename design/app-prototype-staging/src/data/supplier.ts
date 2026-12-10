/* V3 sample data: farm-input supplier (GreenGrow Agro Inputs), business buying requests (RFQs) and quotes.
   Rules: an enquiry or RFQ is not an order (BR-ORD-04); RFQ states draft → open → quoted → accepted → ordered → closed (BR-ORD-05);
   only active, verified, matching sellers can answer (BR-ORD-06); buyer contact stays hidden until a quote is accepted. */
import type { IconName } from '@/ui/Icon';

export const SUPPLIER = {
  slug: 'greengrow-agro-inputs', name: 'GreenGrow Agro Inputs', owner: 'Bola Adeyemi', initials: 'GG', place: 'Agbor, Delta State',
  verified: true, rating: 4.7, reviews: 31, since: 'April 2026', hours: 'Mon–Sat · 8:00 am – 6:00 pm',
  about: 'Certified seed, feed, fertiliser and day-old chicks for farms across Delta State. We deliver to Agbor, Asaba and Issele-Uku.'
};
export const SUPPLIER_URL = 'farmoga.com/supplier/greengrow-agro-inputs';

/** Farm-input categories (PRD F06 R2). */
export const INPUT_CATS: [string, IconName][] = [
  ['Seeds and seedlings', 'plant'], ['Fertiliser', 'leaf'], ['Crop protection', 'shield'], ['Feed and livestock supplies', 'basket'],
  ['Day-old chicks', 'egg'], ['Equipment and tools', 'gear'], ['Packaging', 'box']
];
export const catIcon = (cat: string): IconName => INPUT_CATS.find(c => c[0] === cat)?.[1] ?? 'box';
/** Categories that need batch, expiry, registration or hatchery notes (extra checks). */
export const REGULATED = ['Seeds and seedlings', 'Crop protection', 'Day-old chicks'];
/** The extra document each regulated category asks for (client reply 7: a fertiliser supplier should not see hatchery records). */
export const CAT_DOCS: Record<string, string> = {
  'Seeds and seedlings': 'Seed certificate or batch and germination test',
  'Crop protection': 'Product registration for agro-chemicals',
  'Day-old chicks': 'Hatchery and vaccination records',
};
export const INPUT_AVAIL = ['Available now', 'Low stock', 'Expected on date', 'Seasonal', 'Out of stock'];
export const INPUT_UNITS = ['bag', 'litre', 'box', 'unit', 'bundle', 'kg', 'carton', 'dozen', 'tray', 'gallon', 'jerrycan', 'metric tonne', 'pack', 'whole', 'bottle'];

export interface Input {
  id: string; name: string; brand: string; cat: string; pack: string; price: number; unit: string; qty: string; min: number;
  status: string; next?: string; note?: string; confirmed: string; stale?: boolean;
}
export const INPUTS: Input[] = [
  { id: 'i1', name: 'NPK 15-15-15 fertiliser', brand: 'Indorama', cat: 'Fertiliser', pack: '50 kg bag', price: 38500, unit: 'bag', qty: '240 bags', min: 2, status: 'Available now', confirmed: 'Today, 8:10 am' },
  { id: 'i2', name: 'Hybrid maize seed (SAMMAZ 52)', brand: 'Premier Seed', cat: 'Seeds and seedlings', pack: '10 kg bag', price: 21000, unit: 'bag', qty: '12 bags', min: 1, status: 'Low stock', note: 'Batch PS-2611 · germination tested Oct 2026', confirmed: 'Today, 8:10 am' },
  { id: 'i3', name: 'Broiler starter feed', brand: 'Vital Feed', cat: 'Feed and livestock supplies', pack: '25 kg bag', price: 16800, unit: 'bag', qty: '150 bags', min: 5, status: 'Available now', confirmed: 'Yesterday' },
  { id: 'i4', name: 'Day-old broiler chicks (Arbor Acres)', brand: 'Amo Hatchery', cat: 'Day-old chicks', pack: 'Box of 50', price: 47500, unit: 'box', qty: 'Next hatch: 40 boxes', min: 1, status: 'Expected on date', next: 'Thu 4 Dec', note: "Marek's vaccine at hatch · hatchery cert. AH-0931", confirmed: '2 days ago' },
  { id: 'i5', name: 'Knapsack sprayer, 16 litre', brand: 'Matabi', cat: 'Equipment and tools', pack: '1 unit', price: 32000, unit: 'unit', qty: '18 units', min: 1, status: 'Available now', confirmed: '3 days ago' },
  { id: 'i6', name: 'Glyphosate herbicide', brand: 'Force Up', cat: 'Crop protection', pack: '1 litre', price: 6500, unit: 'litre', qty: '0 litres', min: 4, status: 'Out of stock', note: 'NAFDAC reg. A5-0412 · expires 08/2028', confirmed: '8 days ago', stale: true },
  { id: 'i7', name: 'Egg crates (paper, 30 holes)', brand: 'PackRite', cat: 'Packaging', pack: 'Bundle of 140', price: 9800, unit: 'bundle', qty: '45 bundles', min: 1, status: 'Seasonal', confirmed: '4 days ago' }
];

/* ---------- Buying requests (RFQ) and quotes ---------- */
export const BUSINESS_TYPES = ['Wholesaler', 'Market trader', 'Restaurant or caterer', 'Hotel', 'Processor', 'Bakery', 'Retailer', 'School or institution', 'Hospital', 'Other'];
export const SPEEDS = ['Same day', 'Within 24 hours', 'Within 72 hours', 'Within 1 week', 'Flexible'];
export const METHODS = ['Road', 'Refrigerated', 'Air cargo / international'];
export const FREQUENCIES = ['One time', 'Daily', 'Weekly', 'Monthly', 'Seasonal'];
export const STOCK_STATES: { value: string; sub: string }[] = [
  { value: 'Confirmed', sub: 'I have all of it now' }, { value: 'Partial', sub: 'I can supply part of it' },
  { value: 'Expected later', sub: 'Ready by a later date' }, { value: 'Unavailable', sub: 'I cannot supply this' }
];

export interface BuyerRequest { id: string; item: string; qty: string; freq: string; dest: string; deadline: string; status: string; quotes: number; state: string; urgent?: boolean }
export const BUYER_REQUESTS: BuyerRequest[] = [
  { id: 'RFQ-3120', item: 'Fresh tomatoes (Roma), grade A', qty: '500 kg', freq: 'Weekly', dest: 'Asaba', deadline: 'Fri 5 Dec', status: 'Quoted', quotes: 3, state: 'quoted' },
  { id: 'RFQ-3125', item: 'Layer eggs, large', qty: '60 crates', freq: 'One time', dest: 'Asaba', deadline: 'Mon 8 Dec', status: 'Open', quotes: 0, state: 'open', urgent: true },
  { id: 'RFQ-3131', item: 'Sweet peppers (tatashe)', qty: '100 Derica', freq: 'Weekly', dest: 'Asaba', deadline: '—', status: 'Draft', quotes: 0, state: 'draft' },
  { id: 'RFQ-3098', item: 'Yellow garri', qty: '20 × 50 kg bags', freq: 'Monthly', dest: 'Asaba', deadline: '21 Nov', status: 'Ordered', quotes: 4, state: 'ordered' }
];

export interface Quote {
  seller: string; initials: string; place: string; rating: number; unitPrice: number; total: number; stock: string; ready: string;
  transport: string; transportFee: number; expires: string; note?: string; tag?: string;
}
/** Quotes on RFQ-3120 (500 kg tomatoes, weekly, to Asaba). */
export const QUOTES_3120: Quote[] = [
  { seller: 'Okafor Family Farm', initials: 'OF', place: 'Issele-Uku · 32 km', rating: 4.8, unitPrice: 330, total: 165000, stock: 'Confirmed', ready: 'Thu 4 Dec', transport: 'Road · Ike Haulage', transportFee: 12000, expires: 'Expires in 2 days', note: 'Grade A, sorted and packed in 25 kg crates.', tag: 'Best match' },
  { seller: 'Delta Fresh Growers', initials: 'DF', place: 'Ogwashi-Uku · 18 km', rating: 4.5, unitPrice: 310, total: 108500, stock: 'Partial · 350 kg', ready: 'Wed 3 Dec', transport: 'Road · own van', transportFee: 9500, expires: 'Expires tomorrow', tag: 'Lowest price' },
  { seller: 'Ughelli Fresh Farms', initials: 'UF', place: 'Ughelli · 96 km', rating: 4.9, unitPrice: 345, total: 172500, stock: 'Confirmed', ready: 'Fri 5 Dec', transport: 'Refrigerated · Cold Chain NG', transportFee: 26000, expires: 'Expires in 3 days', note: 'Cold-chain delivery keeps them fresh for longer.' }
];

/** Buying requests that match this farmer's listings (seller demand alerts, F09 R3–R6). */
export interface Demand { id: string; buyer: string; item: string; qty: string; freq: string; dest: string; deadline: string; match: string; status: string; when: string; urgent?: boolean; state: string }
export const FARMER_DEMAND: Demand[] = [
  { id: 'RFQ-3127', buyer: 'Hotel · Agbor', item: 'Ugu (pumpkin leaves)', qty: '80 bunches', freq: 'Twice a week', dest: 'Agbor · 41 km', deadline: 'Tomorrow, 10 am', match: 'Ugu (pumpkin leaves) · 150 bunches in stock', status: 'New', when: '15 min ago', urgent: true, state: 'default' },
  { id: 'RFQ-3120', buyer: 'Restaurant · Asaba', item: 'Fresh tomatoes (Roma), grade A', qty: '500 kg', freq: 'Weekly', dest: 'Asaba · 32 km', deadline: 'Fri 5 Dec', match: 'Fresh tomatoes (Roma) · 2,000 kg in stock', status: 'Quote sent', when: 'Yesterday', state: 'sent' },
  { id: 'RFQ-3109', buyer: 'Wholesaler · Onitsha', item: 'Ripe plantain', qty: '50 bunches', freq: 'One time', dest: 'Onitsha · 54 km', deadline: '28 Nov', match: 'Ripe plantain · expected soon', status: 'Closed', when: '26 Nov', state: 'sent' }
];

/** GreenGrow's reply to the buyer's NPK enquiry (buyer/supplier-quote). */
export const SUPPLIER_QUOTE = { id: 'QT-5108', enquiry: 'ENQ-2201', qty: 20, unitPrice: 37500, delivery: 15000, ready: 'Thu 4 Dec', expires: 'Thu 4 Dec, 6 pm', order: 'OGF-10461', code: '3054' };

/* ---------- Supplier inbox, orders, notifications ---------- */
export interface InboxItem { id: string; kind: 'Enquiry' | 'Buying request'; who: string; whoSub: string; item: string; qty: string; when: string; status: string; state: string; urgent?: boolean; paid?: boolean }
export const SUPPLIER_INBOX: InboxItem[] = [
  { id: 'ENQ-2207', kind: 'Enquiry', who: 'Emeka Okafor', whoSub: 'Farmer · Issele-Uku', item: 'NPK 15-15-15 fertiliser', qty: '20 bags', when: '25 min ago', status: 'New', state: 'enquiry' },
  { id: 'RFQ-3133', kind: 'Buying request', who: 'Poultry farm · Agbor', whoSub: 'Contact shown after you are chosen', item: 'Broiler starter feed', qty: '80 bags · weekly', when: '1 h ago', status: 'New', state: 'request', urgent: true },
  { id: 'ENQ-2199', kind: 'Enquiry', who: 'Grace Ufuoma', whoSub: 'Delta Poultry · Agbor', item: 'Day-old broiler chicks', qty: '6 boxes', when: 'Yesterday', status: 'Quote sent', state: 'sent' },
  { id: 'ENQ-2185', kind: 'Enquiry', who: 'Ibrahim Musa', whoSub: 'Asaba Grain Hub', item: 'Hybrid maize seed (SAMMAZ 52)', qty: '15 bags', when: '20 Nov', status: 'Accepted', state: 'accepted', paid: true },
  { id: 'ENQ-2201', kind: 'Enquiry', who: 'Ngozi Eze', whoSub: 'Buyer · Asaba', item: 'NPK 15-15-15 fertiliser', qty: '20 bags', when: 'Today', status: 'Accepted', state: 'accepted', paid: false },
  { id: 'ENQ-2170', kind: 'Enquiry', who: 'Tunde Bakare', whoSub: 'Farmer · Asaba', item: 'Knapsack sprayer, 16 litre', qty: '1 unit', when: '15 Nov', status: 'Not chosen', state: 'sent' }
];

export const SUPPLIER_ORDERS: { id: string; buyer: string; item: string; qty: string; total: number; status: string; when: string; how: 'Pickup' | 'Delivery' }[] = [
  { id: 'OGF-10433', buyer: 'Asaba Grain Hub', item: 'Hybrid maize seed (SAMMAZ 52)', qty: '15 bags', total: 315000, status: 'Preparing', when: 'Today, 9:05 am', how: 'Delivery' },
  { id: 'OGF-10402', buyer: 'Okafor Family Farm', item: 'Knapsack sprayer, 16 litre', qty: '2 units', total: 64000, status: 'Ready for pickup', when: 'Yesterday', how: 'Pickup' },
  { id: 'OGF-10360', buyer: 'Delta Poultry', item: 'Broiler starter feed', qty: '40 bags', total: 672000, status: 'Delivered', when: '18 Nov', how: 'Delivery' }
];

export const SUPPLIER_NOTES: { icon: IconName; title: string; body: string; when: string; unread: boolean; href?: string; state?: string }[] = [
  { icon: 'lock', title: 'Payout account changed', body: 'Changed to Access Bank ••0932 on Fri 5 Dec, 2:40 pm. Payouts pause until Sun 7 Dec, 2:40 pm. Not you? Open this and tap “This wasn’t me”.', when: 'Just now', unread: true, href: '/supplier/payouts', state: 'paused' },
  { icon: 'doc', title: 'New enquiry from Emeka Okafor', body: '20 bags of NPK 15-15-15. Reply with a quote.', when: '25 min ago', unread: true, href: '/supplier/respond', state: 'enquiry' },
  { icon: 'sparkle', title: 'Urgent buying request matches your feed', body: 'A poultry farm in Agbor needs 80 bags of broiler starter weekly. You are one of the first 3 sellers asked.', when: '1 h ago', unread: true, href: '/supplier/respond', state: 'request' },
  { icon: 'check', title: 'Quote accepted', body: 'Asaba Grain Hub accepted and paid for 15 bags of maize seed. Prepare the order.', when: '20 Nov', unread: false, href: '/supplier/orders' },
  { icon: 'clock', title: 'Confirm stock: Glyphosate herbicide', body: 'Last confirmed 8 days ago. Fresh stock ranks higher in matching.', when: '19 Nov', unread: false, href: '/supplier/catalogue' }
];
