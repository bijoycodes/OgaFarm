/* V5 sample data: farm jobs and private worker matching (F13, BR-JOB-01…05), consultants (F14, BR-JOB-06),
   local markets (F15, BR-MKT-01…03), messages and notification settings (F16). */
import type { IconName } from '@/ui/Icon';

type Note = { icon: IconName; title: string; body: string; when: string; unread: boolean; href?: string; state?: string };

/* ---------- Jobs ---------- */
export const SKILLS: [string, IconName][] = [['Harvesting', 'basket'], ['Planting and weeding', 'plant'], ['Poultry care', 'egg'], ['Fish pond work', 'fish'], ['Tractor and machinery', 'gear'], ['Driving', 'truck'], ['Farm supervisor', 'users'], ['Packing and sorting', 'box']];
export const EMPLOYMENT = ['Daily (casual)', 'Seasonal', 'Contract', 'Full time', 'Part time'];
export const PAY_PERIODS = ['per day', 'per week', 'per month', 'per task'];

export interface Job {
  id: string; title: string; employer: string; initials: string; verified: boolean; place: string; km: string; skill: string; type: string;
  workers: number; pay: number; per: string; start: string; deadline: string; posted: string; details: string[]; provides: string[]; applicants: number; status: 'Open' | 'Closed' | 'Expired';
}
export const JOBS: Job[] = [
  { id: 'J-5012', title: 'Tomato harvesters', employer: 'Okafor Family Farm', initials: 'OF', verified: true, place: 'Issele-Uku, Delta', km: '6 km', skill: 'Harvesting', type: 'Seasonal',
    workers: 6, pay: 4000, per: 'per day', start: 'Mon 8 Dec', deadline: 'Fri 5 Dec', posted: '2 days ago', applicants: 9, status: 'Open',
    details: ['Pick and sort ripe Roma tomatoes into crates', '7 am to 3 pm, Monday to Saturday', 'About 4 weeks of work'], provides: ['Lunch every day', 'Gloves and crates', 'Paid every Saturday'] },
  { id: 'J-5018', title: 'Poultry attendant', employer: 'Delta Poultry', initials: 'DP', verified: true, place: 'Agbor, Delta', km: '31 km', skill: 'Poultry care', type: 'Full time',
    workers: 2, pay: 65000, per: 'per month', start: 'Mon 15 Dec', deadline: 'Wed 10 Dec', posted: 'Yesterday', applicants: 14, status: 'Open',
    details: ['Feed and water 4,000 layers', 'Collect, clean and crate eggs', 'Keep the pen records'], provides: ['Accommodation on site', 'Training in week one'] },
  { id: 'J-5021', title: 'Fish pond helper', employer: 'Ughelli Fish Farm', initials: 'UF', verified: true, place: 'Ughelli, Delta', km: '96 km', skill: 'Fish pond work', type: 'Contract',
    workers: 1, pay: 18000, per: 'per week', start: 'Mon 8 Dec', deadline: 'Sat 6 Dec', posted: '4 days ago', applicants: 5, status: 'Open',
    details: ['Feeding, water checks and harvest days', '3 months, can extend'], provides: ['Transport from Ughelli town'] },
  { id: 'J-4987', title: 'Tractor operator', employer: 'Okonjo Palm Estate', initials: 'OP', verified: true, place: 'Ogwashi-Uku, Delta', km: '22 km', skill: 'Tractor and machinery', type: 'Contract',
    workers: 1, pay: 9000, per: 'per day', start: 'Tue 2 Dec', deadline: 'Sun 30 Nov', posted: '1 week ago', applicants: 11, status: 'Open',
    details: ['Clear and harrow 40 hectares', 'Must have 2 years of experience'], provides: ['Fuel and machine provided'] }
];

export const APP_STATES = ['Submitted', 'Reviewed', 'Shortlisted', 'Hired', 'Not selected'] as const;
export const MY_APPLICATIONS: { job: string; status: (typeof APP_STATES)[number]; when: string; note: string }[] = [
  { job: 'J-5012', status: 'Shortlisted', when: 'Applied 27 Nov', note: 'Okafor Family Farm wants to talk. Approve contact to share your phone.' },
  { job: 'J-5018', status: 'Submitted', when: 'Applied today', note: 'Waiting for Delta Poultry to review.' },
  { job: 'J-4987', status: 'Not selected', when: 'Applied 21 Nov', note: 'The role was filled. Similar jobs are below.' }
];

/** The job seeker's private availability profile. */
export const WORKER = { name: 'Tunde Bakare', preferred: 'Tunde', initials: 'TB', place: 'Okpanam, Asaba', skills: ['Harvesting', 'Packing and sorting', 'Driving'], from: 'Mon 8 Dec', pay: '₦4,000 per day', radius: '30 km', type: 'Seasonal', notes: 'Three seasons of tomato and pepper harvest. Have a motorcycle.' };

/** Applicants and anonymous matches, as the employer sees them (BR-JOB-03). */
export const APPLICANTS = [
  { id: 'A1', name: 'Tunde B.', initials: 'TB', area: 'Okpanam · 9 km', skill: 'Harvesting · 3 seasons', from: 'Mon 8 Dec', status: 'Shortlisted', note: 'Have my own motorcycle. Can start early.' },
  { id: 'A2', name: 'Grace O.', initials: 'GO', area: 'Issele-Uku · 2 km', skill: 'Harvesting, sorting · 2 seasons', from: 'Now', status: 'Submitted', note: 'Worked at two tomato farms nearby.' },
  { id: 'A3', name: 'Musa I.', initials: 'MI', area: 'Ibusa · 14 km', skill: 'Harvesting · 1 season', from: 'Mon 8 Dec', status: 'Reviewed', note: '' }
];
export const MATCHES = [
  { id: 'M1', label: 'Worker 1', area: 'Within 5 km of your farm', skill: 'Harvesting, packing · 4 seasons', from: 'Available now', pay: '₦3,500–4,000 / day' },
  { id: 'M2', label: 'Worker 2', area: 'Within 15 km', skill: 'Harvesting · 2 seasons', from: 'From Mon 8 Dec', pay: '₦4,000 / day' },
  { id: 'M3', label: 'Worker 3', area: 'Within 25 km', skill: 'Planting and weeding, harvesting', from: 'From Mon 15 Dec', pay: '₦4,500 / day' }
];

/* ---------- Consultants ---------- */
export const SPECIALITIES: [string, IconName][] = [
  ['Crop agronomy and plant health', 'plant'], ['Livestock and animal nutrition', 'egg'], ['Veterinary', 'shield'], ['Soil, irrigation and water', 'leaf'],
  ['Farm business and economics', 'chart'], ['Post-harvest, storage and export', 'box'], ['Extension and training', 'users']
];
export const REGULATED_SPEC = ['Veterinary'];
export const CONSULTANTS = [
  { id: 'c1', name: 'Dr. Adaeze Nwankwo', initials: 'AN', spec: 'Crop agronomy and plant health', place: 'Asaba', years: 11, rating: 4.9, reviews: 18, fee: 'From ₦15,000 per farm visit', langs: 'English, Igbo', remote: true,
    about: 'Agronomist. I help vegetable and cassava farms fix pests, disease and low yields, on site or by video call.', services: ['Farm visit and written plan', 'Pest and disease check', 'Video call advice'] },
  { id: 'c2', name: 'Dr. Ibrahim Sule', initials: 'IS', spec: 'Veterinary', place: 'Agbor', years: 8, rating: 4.8, reviews: 26, fee: 'From ₦10,000 per visit', langs: 'English, Hausa', remote: false,
    about: 'Licensed veterinarian for poultry, goats and cattle. Vaccination programmes and disease outbreaks.', services: ['Flock health check', 'Vaccination plan', 'Emergency visits'] },
  { id: 'c3', name: 'Funke Alabi', initials: 'FA', spec: 'Farm business and economics', place: 'Remote', years: 6, rating: 4.7, reviews: 9, fee: 'From ₦8,000 per session', langs: 'English, Yoruba', remote: true,
    about: 'Costing, record keeping and getting your farm loan-ready.', services: ['Cost and price review', 'Loan application help'] },
  { id: 'c4', name: 'Chinedu Eze', initials: 'CE', spec: 'Soil, irrigation and water', place: 'Ogwashi-Uku', years: 9, rating: 4.6, reviews: 12, fee: 'From ₦20,000 per soil test', langs: 'English, Igbo', remote: false,
    about: 'Soil testing, drip irrigation design and borehole planning.', services: ['Soil test and report', 'Irrigation design'] }
];

/* ---------- Markets ---------- */
export const MARKET_TYPES: [string, IconName][] = [['Produce or wholesale', 'basket'], ['Retail or community', 'store'], ['Livestock', 'egg'], ['Collection centre', 'box'], ['Processing or storage', 'gear'], ['Farm inputs', 'plant']];
export const MARKET_STATES = ['Submitted', 'Under review', 'Verified', 'Needs updating', 'Inactive'];
export const MARKETS = [
  { id: 'm1', name: 'Ogbeogonogo Market', town: 'Asaba', type: 'Produce or wholesale', days: 'Daily · busiest Thursday', km: '3 km', status: 'Verified', products: ['Tomatoes', 'Peppers', 'Yam', 'Plantain', 'Fish'],
    address: 'Nnebisi Road, by the main roundabout', contact: 'Mrs. Ifeoma (traders’ union)', phone: '803 555 0110', updated: 'Checked 12 Nov' },
  { id: 'm2', name: 'Issele-Uku Eke Market', town: 'Issele-Uku', type: 'Retail or community', days: 'Every 4 days (Eke)', km: '5 km', status: 'Verified', products: ['Vegetables', 'Garri', 'Palm oil'],
    address: 'Town centre, near the king’s palace', contact: '', phone: '', updated: 'Checked 3 Nov' },
  { id: 'm3', name: 'Agbor Cattle Market', town: 'Agbor', type: 'Livestock', days: 'Tuesday and Saturday', km: '31 km', status: 'Needs updating', products: ['Cattle', 'Goats', 'Poultry'],
    address: 'Agbor–Benin road, after the toll gate', contact: '', phone: '', updated: 'Reported 20 Nov: days may have changed' },
  { id: 'm4', name: 'Ibusa Cassava Collection Point', town: 'Ibusa', type: 'Collection centre', days: 'Monday to Friday', km: '14 km', status: 'Under review', products: ['Cassava', 'Garri'],
    address: 'Behind St. Mary’s school', contact: '', phone: '', updated: 'Suggested 26 Nov' }
];

/* ---------- Messages ---------- */
export const THREADS = [
  { id: 't1', who: 'Okafor Family Farm', initials: 'OF', about: 'Fresh tomatoes (Roma)', last: 'Yes, we can pack them in 20 kg crates for you.', when: '10:42 am', unread: 2, kind: 'Order OGF-10421' },
  { id: 't2', who: 'Ike Haulage', initials: 'IH', about: 'Delivery OGF-10452', last: 'I am at the farm gate now.', when: 'Yesterday', unread: 0, kind: 'Delivery' },
  { id: 't3', who: 'GreenGrow Agro Inputs', initials: 'GG', about: 'NPK 15-15-15 fertiliser', last: 'Quote sent: ₦37,500 per bag for 20 bags.', when: 'Mon', unread: 0, kind: 'Enquiry' },
  { id: 't4', who: 'Dr. Adaeze Nwankwo', initials: 'AN', about: 'Consultant', last: 'Send me photos of the leaves, please.', when: '24 Nov', unread: 0, kind: 'Consultant' }
];
export const CHAT: { me: boolean; text: string; when: string }[] = [
  { me: true, text: 'Good morning. Can you pack the 20 kg of tomatoes in one crate?', when: '10:31 am' },
  { me: false, text: 'Good morning Ngozi. Yes, we can pack them in 20 kg crates for you.', when: '10:40 am' },
  { me: false, text: 'Pickup is open from 7 am tomorrow. Bring your code 4821.', when: '10:42 am' }
];

/* ---------- Notifications ---------- */
export const WORKER_NOTES: Note[] = [
  { icon: 'users', title: 'Okafor Family Farm wants to contact you', body: 'You were shortlisted for Tomato harvesters. Approve to share your phone number.', when: '20 min ago', unread: true, href: '/jobseeker/contact-request', state: 'request' },
  { icon: 'briefcase', title: '2 new jobs match your profile', body: 'Harvesting near Asaba, from ₦4,000 per day.', when: '2 h ago', unread: true, href: '/jobseeker/jobs', state: 'default' },
  { icon: 'check', title: 'Application sent', body: 'Delta Poultry received your application for Poultry attendant.', when: 'Today, 8:12 am', unread: false, href: '/jobseeker/applications', state: 'default' },
  { icon: 'shield', title: 'Stay safe', body: 'Real employers never ask you to pay a fee to get a job. Report anyone who does.', when: '25 Nov', unread: false }
];
export const CONSULTANT_NOTES: Note[] = [
  { icon: 'chat', title: 'New message from Emeka Okafor', body: 'Okafor Family Farm asks about yellow leaves on tomato plants.', when: '35 min ago', unread: true, href: '/message-thread', state: 'default' },
  { icon: 'seal', title: 'You are verified', body: 'Your profile now shows in the consultant directory.', when: 'Yesterday', unread: false, href: '/consultant/home', state: 'verified' },
  { icon: 'star', title: 'New review', body: '“Clear advice, our yield came back.” — Ughelli Fish Farm', when: '22 Nov', unread: false }
];
export const OWNER_NOTES: Note[] = [
  { icon: 'users', title: '3 new applicants', body: 'Tractor operator (J-4987) has 11 applicants. Review before Sun 30 Nov.', when: '1 h ago', unread: true, href: '/farmowner/applicants', state: 'default' },
  { icon: 'sparkle', title: '5 private matches near your estate', body: 'Workers with machinery skills within 25 km. Ask to contact them.', when: 'Today', unread: true, href: '/farmowner/applicants', state: 'default' },
  { icon: 'card', title: 'Half-yearly plan active', body: 'Paid until 28 May 2027. You can post jobs and get worker matches.', when: '28 Nov', unread: false }
];
