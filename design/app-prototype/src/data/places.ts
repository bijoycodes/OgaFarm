/* Nigeria's 36 states plus the Federal Capital Territory, for State → town or area search (client reply 3). */
export const NG_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu',
  'Abuja (FCT)', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo',
  'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara'
] as const;
export const ALL_STATES = 'All of Nigeria';
export const ANY_AREA = 'Any town or area';
/** Sample towns per state (the real app loads every LGA and town). */
const TOWNS: Record<string, string[]> = {
  Delta: ['Asaba', 'Agbor', 'Issele-Uku', 'Ughelli', 'Warri', 'Ogwashi-Uku', 'Ibusa', 'Okpanam'],
  Lagos: ['Ikeja', 'Epe', 'Ikorodu', 'Badagry', 'Lekki'], 'Abuja (FCT)': ['Garki', 'Gwagwalada', 'Kuje', 'Bwari'],
  Kano: ['Kano city', 'Wudil', 'Bichi'], Oyo: ['Ibadan', 'Ogbomoso', 'Oyo town'], Edo: ['Benin City', 'Auchi', 'Ekpoma'],
  Anambra: ['Onitsha', 'Awka', 'Nnewi'], Rivers: ['Port Harcourt', 'Bonny', 'Omoku'], Kaduna: ['Kaduna city', 'Zaria', 'Kafanchan'], Benue: ['Makurdi', 'Gboko', 'Otukpo']
};
export const townsFor = (state: string) => [ANY_AREA, ...(TOWNS[state] ?? [`${state} capital`, 'Other towns'])];
export const stateOptions = [ALL_STATES, ...NG_STATES];
