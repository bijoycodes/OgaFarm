/* Goods Advisory & Regulatory Compliance (F39, client reply 6). Phase 1: links to official sources only.
   OgaFarm never says an item is allowed; the logistics provider and the authorities decide. Links have no tracking parameters. */

export type Link = { name: string; url: string; sub: string };

export const ORIGIN = { value: 'Nigeria', label: '🇳🇬  Nigeria' };

export const DESTINATIONS = [
  { value: 'Canada', label: '🇨🇦  Canada' },
  { value: 'United Kingdom', label: '🇬🇧  United Kingdom' },
  { value: 'United States', label: '🇺🇸  United States' },
];

export const PURPOSES = [
  { value: 'personal', title: 'Personal consumption', sub: 'For you, your family or friends. Not for sale.' },
  { value: 'commercial', title: 'Commercial sale or distribution', sub: 'For a shop, restaurant, market or resale.' },
];

export const ADVISORY_PRODUCTS = ['Dried fish', 'Frozen soup', 'Dry snail', 'Pomo', 'Crayfish', 'Tinko meat', 'Herbs', 'Vegetables', 'Beef or goat meat', 'Dry products', 'Seasoning cubes (Knorr, Maggi)', 'Other (list the items)'];

export const NIGERIA_NOTE = 'Commercial exports usually need exporter registration and certificates. See the Nigerian Trade Information Portal for the steps.';

export const NIGERIA_EXPORT: Link[] = [
  { name: 'Nigerian Trade Information Portal', sub: 'Export procedure', url: 'https://tip.nsw.gov.ng/trading-with-nigeria/export-procedure' },
  { name: 'Nigeria Agricultural Quarantine Service (NAQS)', sub: 'Plant and animal health checks', url: 'https://naqs.gov.ng/faq/' },
  { name: 'Nigeria Customs Service', sub: 'Customs and export clearance', url: 'https://customs.gov.ng/' },
  { name: 'NAFDAC', sub: 'Categories of exports', url: 'https://nafdac.gov.ng/our-services/categories-of-exports/' },
  { name: 'Nigerian Export Promotion Council (NEPC)', sub: 'Export documents and procedures', url: 'https://nepc.gov.ng/get-started/export-documents-procedures/' },
];

/** gap: shown when the official page does not cover the chosen purpose (checked against the pages, 9 Dec 2026). */
export const IMPORT_RULES: Record<string, { who: string; notes: string[]; links: Link[]; gap?: { personal?: string; commercial?: string } }> = {
  Canada: {
    who: 'Food, plant and animal imports are regulated by the Canadian Food Inspection Agency (CFIA).',
    notes: ['Rules differ for personal use and for commercial imports.', 'Some foods need permits or certificates before they arrive.'],
    links: [
      { name: 'CFIA: Importing food, plants and animals', sub: 'Commercial imports', url: 'https://inspection.canada.ca/en/importing-food-plants-animals' },
      { name: 'CFIA: Bringing food for personal use', sub: 'Personal use', url: 'https://inspection.canada.ca/en/food-safety-consumers/bring-food-personal-use' },
    ],
  },
  'United Kingdom': {
    who: 'Relevant authorities include DEFRA, the Food Standards Agency, APHA and customs authorities.',
    notes: ['Restrictions on meat and dairy products.', 'Plant health certificates for many fresh agricultural products.', 'Additional requirements for commercial consignments.', 'Separate rules for Northern Ireland.'],
    links: [{ name: 'GOV.UK: Bringing food into Great Britain', sub: 'Personal use (food for your own use)', url: 'https://www.gov.uk/bringing-food-into-great-britain' }],
    gap: { commercial: 'This GOV.UK guide covers food for your own use. For a commercial shipment, confirm the requirements with the logistics provider.' },
  },
  'United States': {
    who: 'Regulated by the FDA, USDA and Customs and Border Protection (CBP).',
    notes: ['Prior Notice for many imported food shipments.'],
    links: [{ name: 'FDA: Importing food products into the United States', sub: 'Commercial imports', url: 'https://www.fda.gov/food/food-imports-exports/importing-food-products-united-states' }],
    gap: { personal: 'This FDA page covers commercial imports. For a personal shipment, confirm the requirements with the logistics provider.' },
  },
};
