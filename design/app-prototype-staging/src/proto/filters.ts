/* Marketplace filters, shared by Browse and the Filters sheet. Results are really filtered (sample data). */
import { useSyncExternalStore } from 'react';
import { FARMS, PRODUCTS, type Product } from '@/data/sample';
import { AVAIL, RADIUS, SORTS } from '@/data/delivery';
import { INPUTS, SUPPLIER, type Input } from '@/data/supplier';
import { ALL_STATES, ANY_AREA } from '@/data/places';

export const SECTIONS = ['Produce', 'Farm inputs'] as const;
export interface Filters {
  /** Produce and livestock from farms, or farm inputs from suppliers (V3). */
  section: (typeof SECTIONS)[number];
  q: string; cats: string[]; avail: string[]; radius: (typeof RADIUS)[number]; min: number; max: number;
  /** State (36 + FCT, or all of Nigeria), then town or area within it. */
  state: string; area: string;
  verified: boolean; fresh: boolean; sort: (typeof SORTS)[number];
}
export const DEFAULT_FILTERS: Filters = { section: 'Produce', q: '', cats: [], avail: [], radius: '50 km', state: 'Delta', area: 'Asaba', min: 0, max: 0, verified: false, fresh: false, sort: 'Nearest first' };

let state = DEFAULT_FILTERS;
const subs = new Set<() => void>();
export const setFilters = (patch: Partial<Filters> | ((f: Filters) => Partial<Filters>)) => {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
  subs.forEach(s => s());
};
export const useFilters = () => useSyncExternalStore(cb => { subs.add(cb); return () => { subs.delete(cb); }; }, () => state, () => state);

const FRESH = (p: Product) => p.confirmed.startsWith('Today');
/** Place match: the state is in the farm's place text ("Agbor, Delta State"); a town widens to its distance radius. */
const inPlace = (f: Filters, place: string) => (f.state === ALL_STATES || place.includes(f.state)) && (f.area === ANY_AREA || f.radius !== '10 km' || place.startsWith(f.area));

export function applyFilters(f: Filters, list: Product[] = PRODUCTS) {
  const q = f.q.trim().toLowerCase();
  const statuses = f.avail.map(a => AVAIL.find(([k]) => k === a)?.[1]);
  const out = list.filter(p =>
    (!q || p.name.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q) || FARMS[p.farm].name.toLowerCase().includes(q)) &&
    (!f.cats.length || f.cats.includes(p.cat)) &&
    (!statuses.length || statuses.includes(p.status)) &&
    inPlace(f, FARMS[p.farm].place) &&
    (!f.verified || FARMS[p.farm].verified) &&
    (!f.fresh || FRESH(p)) &&
    (!f.min || p.price >= f.min) && (!f.max || p.price <= f.max));
  if (f.sort === 'Lowest price') out.sort((a, b) => a.price - b.price);
  if (f.sort === 'Recently confirmed') out.sort((a, b) => Number(FRESH(b)) - Number(FRESH(a)));
  return out;
}

/** Farm inputs (supplier catalogues) with the same filters. Availability uses the input states. */
export function applyInputs(f: Filters, list: Input[] = INPUTS) {
  const q = f.q.trim().toLowerCase();
  const out = list.filter(p =>
    (!q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q) || SUPPLIER.name.toLowerCase().includes(q)) &&
    inPlace(f, SUPPLIER.place) &&
    (!f.cats.length || f.cats.includes(p.cat)) &&
    (!f.avail.length || f.avail.includes(p.status)) &&
    (!f.fresh || p.confirmed.startsWith('Today')) &&
    (!f.min || p.price >= f.min) && (!f.max || p.price <= f.max));
  if (f.sort === 'Lowest price') out.sort((a, b) => a.price - b.price);
  return out;
}
export const countFor = (f: Filters) => f.section === 'Farm inputs' ? applyInputs(f).length : applyFilters(f).length;

/** Removable chips shown above the results. */
export function activeChips(f: Filters): { label: string; clear: Partial<Filters> }[] {
  const chips: { label: string; clear: Partial<Filters> }[] = [];
  f.cats.forEach(c => chips.push({ label: c, clear: { cats: f.cats.filter(x => x !== c) } }));
  f.avail.forEach(a => chips.push({ label: a, clear: { avail: f.avail.filter(x => x !== a) } }));
  if (f.state !== DEFAULT_FILTERS.state || f.area !== DEFAULT_FILTERS.area) chips.push({ label: f.state === ALL_STATES ? ALL_STATES : f.area === ANY_AREA ? `${f.state} State` : `${f.area}, ${f.state}`, clear: { state: DEFAULT_FILTERS.state, area: DEFAULT_FILTERS.area } });
  if (f.radius !== DEFAULT_FILTERS.radius) chips.push({ label: f.radius === 'State' ? `All of ${f.state === ALL_STATES ? 'Nigeria' : f.state}` : `Within ${f.radius}`, clear: { radius: DEFAULT_FILTERS.radius } });
  if (f.min || f.max) chips.push({ label: `₦${(f.min || 0).toLocaleString('en-NG')} – ${f.max ? '₦' + f.max.toLocaleString('en-NG') : 'any'}`, clear: { min: 0, max: 0 } });
  if (f.verified) chips.push({ label: f.section === 'Farm inputs' ? 'Verified sellers' : 'Verified farms', clear: { verified: false } });
  if (f.fresh) chips.push({ label: 'Fresh stock', clear: { fresh: false } });
  return chips;
}
