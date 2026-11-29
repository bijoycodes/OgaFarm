/* V4 sample data: group buying (F10, BR-GRP-01…05, BR-PAY-07) and rescue produce (F11, BR-RSC-01…03). */
import type { ImageSourcePropType } from 'react-native';
import type { IconName } from '@/ui/Icon';
import { PHOTOS } from './sample';

export const GROUP_MIN = 4; // BR-GRP-01

/** Group states (BR-GRP-03). */
export const GROUP_STEPS = ['Open', 'Funded', 'Sourcing', 'Fulfilment', 'Completed'] as const;

export interface Member { name: string; initials: string; share: number; paid: boolean; me?: boolean; organiser?: boolean }

/** The main sample group: G-208, organised by Ngozi Eze. */
export const GROUP = {
  id: 'G-208', url: 'farmoga.com/group/G-208', title: 'Tomatoes for Okpanam Road families',
  item: 'Fresh tomatoes (Roma)', farm: 'Okafor Family Farm', farmInitials: 'OF', img: PHOTOS.tomatoes as ImageSourcePropType,
  usual: 350, price: 300, unit: 'kg', perMember: 25, target: 12, cap: 15, // farmer's stock caps the group at 15 shares (BR-GRP-04)
  deadline: 'Wed 3 Dec, 6 pm', date: 'Sat 6 Dec', point: 'St. Patrick’s Church gate, Okpanam Road, Asaba', pointSub: 'Approved by the farmer · 9–11 am'
};

export const MEMBERS: Member[] = [
  { name: 'Ngozi Eze', initials: 'NE', share: 1, paid: true, me: true, organiser: true },
  { name: 'Amaka Obi', initials: 'AO', share: 2, paid: true },
  { name: 'Chidi Nwosu', initials: 'CN', share: 1, paid: true },
  { name: 'Halima Bello', initials: 'HB', share: 1, paid: true },
  { name: 'Uche Okeke', initials: 'UO', share: 1, paid: true },
  { name: 'Funmi Adebayo', initials: 'FA', share: 1, paid: false },
  { name: 'Ifeoma Chukwu', initials: 'IC', share: 1, paid: true }
];

/** Groups on the buyer's Groups tab. `state` = which state of /buyer/group opens. */
export const MY_GROUPS: { id: string; title: string; item: string; img: ImageSourcePropType; status: string; state: string; joined: number; target: number; deadline: string; role: 'Organiser' | 'Member' }[] = [
  { id: 'G-208', title: 'Tomatoes for Okpanam Road families', item: 'Fresh tomatoes · 25 kg each', img: PHOTOS.tomatoes, status: 'Open', state: 'open', joined: 7, target: 12, deadline: 'Closes Wed 3 Dec', role: 'Organiser' },
  { id: 'G-196', title: 'Staff canteen egg run', item: 'Layer eggs · 2 crates each', img: PHOTOS.eggs, status: 'Funded', state: 'funded', joined: 10, target: 10, deadline: 'Pickup Fri 5 Dec', role: 'Member' },
  { id: 'G-171', title: 'Garri for the cooperative', item: 'Yellow garri · 1 bag each', img: PHOTOS.garri, status: 'Completed', state: 'completed', joined: 6, target: 6, deadline: 'Collected 22 Nov', role: 'Member' },
  { id: 'G-163', title: 'Catfish for Christmas', item: 'Live catfish · 5 kg each', img: PHOTOS.catfish, status: 'Cancelled', state: 'cancelled', joined: 3, target: 8, deadline: 'Refunded 18 Nov', role: 'Member' }
];

/** Open groups near the buyer that anyone can join. */
export const NEAR_GROUPS = [
  { id: 'G-214', title: 'Plantain for Cable Point shops', item: 'Ripe plantain · 3 bunches each', img: PHOTOS.plantain, price: 4000, usual: 4500, unit: 'bunch', joined: 5, target: 8, deadline: 'Closes Fri 5 Dec', where: 'Cable Point, Asaba · 2.1 km' },
  { id: 'G-219', title: 'Pepper for Nnebisi Road caterers', item: 'Sweet peppers · 10 Derica each', img: PHOTOS.peppers, price: 1600, usual: 1800, unit: 'Derica', joined: 3, target: 6, deadline: 'Closes Sat 6 Dec', where: 'Nnebisi Road, Asaba · 3.4 km' }
];

/** The farmer's incoming group request (organiser proposes, farmer sets price and approves the pickup point, BR-GRP-02). */
export const GROUP_REQUEST = {
  id: 'G-221', organiser: 'Asaba Mums Co-op', organiserSub: 'Organised by Blessing Ikem · verified buyer', item: 'Ugu (pumpkin leaves)', img: PHOTOS.ugu,
  perMember: 10, unit: 'bunch', units: 'bunches', members: 20, usual: 600, deadline: 'Thu 4 Dec, 6 pm', date: 'Sat 6 Dec',
  proposed: 'Ogbeogonogo Market, gate 2, Asaba', stock: 150
};

/** Rescue listing types (F11 R1). */
export const RESCUE_TYPES: [string, IconName, string][] = [
  ['Sell soon', 'clock', 'Ripe or perishable. Best used within a few days.'],
  ['Bruised or marked', 'alert', 'Skin marks or small bruises. Fine inside.'],
  ['Odd size or shape', 'leaf', 'Smaller, bigger or irregular. Same taste.']
];

export interface Rescue {
  id: string; name: string; farm: string; farmInitials: string; place: string; img: ImageSourcePropType; type: string; condition: string;
  usual: number; price: number; unit: string; units: string; left: number; min: number; sellBy: string; hoursLeft: number; window: string; handling: string; km: string;
}

export const RESCUE: Rescue[] = [
  { id: 'r1', name: 'Very ripe tomatoes', farm: 'Okafor Family Farm', farmInitials: 'OF', place: 'Issele-Uku', img: PHOTOS.tomatoes, type: 'Sell soon',
    condition: 'Fully ripe and soft. Good for stew, sauce and paste within 2 days. About 1 in 10 has a small split.',
    usual: 350, price: 200, unit: 'kg', units: 'kg', left: 140, min: 10, sellBy: 'Mon 1 Dec, 6 pm', hoursLeft: 30, window: 'Today 2–6 pm or tomorrow 7–11 am',
    handling: 'Keep cool and out of the sun. Do not stack crates more than 3 high.', km: '18 km' },
  { id: 'r2', name: 'Marked plantain', farm: 'Okafor Family Farm', farmInitials: 'OF', place: 'Issele-Uku', img: PHOTOS.plantain, type: 'Bruised or marked',
    condition: 'Dark marks on the skin from handling. Firm and sweet inside. Ripe in 1 to 2 days.',
    usual: 4500, price: 3000, unit: 'bunch', units: 'bunches', left: 22, min: 1, sellBy: 'Wed 3 Dec', hoursLeft: 76, window: 'Mon–Sat, 7 am – 5 pm',
    handling: 'Hang or lay flat. Do not refrigerate.', km: '18 km' },
  { id: 'r3', name: 'Small catfish', farm: 'Ughelli Fish Farm', farmInitials: 'UF', place: 'Ughelli', img: PHOTOS.catfish, type: 'Odd size or shape',
    condition: 'Under 500 g each, smaller than our usual size. Healthy and sold live.',
    usual: 2800, price: 2100, unit: 'kg', units: 'kg', left: 60, min: 5, sellBy: 'Thu 4 Dec', hoursLeft: 100, window: 'Today 3–6 pm',
    handling: 'Bring a container with water. Collect within the pickup window.', km: '96 km' },
  { id: 'r4', name: 'Wilting ugu', farm: 'Okafor Family Farm', farmInitials: 'OF', place: 'Issele-Uku', img: PHOTOS.ugu, type: 'Sell soon',
    condition: 'Picked yesterday. Leaves are slightly soft. Clean and fine to cook today.',
    usual: 600, price: 350, unit: 'bunch', units: 'bunches', left: 35, min: 5, sellBy: 'Today, 7 pm', hoursLeft: 6, window: 'Today until 6 pm',
    handling: 'Sprinkle with water and keep in shade.', km: '18 km' }
];

export const saving = (r: { usual: number; price: number }) => Math.round((1 - r.price / r.usual) * 100);
