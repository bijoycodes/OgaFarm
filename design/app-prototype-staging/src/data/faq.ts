/* Help and FAQ (client reply 7, 10 Dec 2026). The client's wording, adjusted to what we agreed:
   30-minute free cancellation; support@farmoga.com (not a Gmail address); transporters need ID and a utility bill;
   the app is for buying and selling and farmoga.com has information; AI questions left out (not in scope).
   Reply 8 (Dec 2026): new plan prices, free trial, waiting list, WhatsApp number. */

export const SUPPORT_EMAIL = 'support@farmoga.com';
/** Text messages only, no calls (client, 18 Dec 2026). */
export const SUPPORT_WHATSAPP = { label: '+234 810 358 9159', url: 'https://wa.me/2348103589159' };
export const WEBSITE = 'farmoga.com';

export const SOCIAL = [
  { name: 'Facebook', handle: '@theogaFarm', url: 'https://www.facebook.com/theogaFarm/' },
  { name: 'Instagram', handle: '@ogafaam', url: 'https://www.instagram.com/ogafaam' },
  { name: 'TikTok', handle: '@ogafarm0', url: 'https://www.tiktok.com/@ogafarm0' },
];

export type Faq = { q: string; a: string };
export const FAQ: { title: string; items: Faq[] }[] = [
  { title: 'About OgaFarm', items: [
    { q: 'What is OgaFarm?', a: 'OgaFarm is a digital agricultural marketplace that connects farmers, farm input suppliers, business buyers, transporters and local markets to simplify agricultural trade.' },
    { q: 'Who owns OgaFarm?', a: 'OgaFarm is owned and operated by Chatpliance Inc., a Canadian company.' },
    { q: 'Who can use OgaFarm?', a: 'Farmers, livestock and poultry farmers, agricultural suppliers, restaurants, hotels, bakeries, wholesalers, food processors, market traders, transporters and individuals buying agricultural products.' },
    { q: 'Does OgaFarm own farms or sell products directly?', a: 'No. OgaFarm is a technology marketplace. Products and transport are provided by independent sellers and service providers.' },
    { q: 'Is OgaFarm available throughout Nigeria?', a: 'OgaFarm is designed to serve users across Nigeria. Product availability, pickup and delivery depend on the sellers and transporters in each location.' },
    { q: 'Can I use OgaFarm outside Nigeria?', a: 'People living abroad can order agricultural products for recipients and loved ones in Nigeria, subject to payment and delivery availability.' },
    { q: 'Do I need to download the app?', a: 'Yes. Buying and selling happen in the OgaFarm app (Android at launch). The website farmoga.com has information about OgaFarm and its policies.' },
    { q: 'Does OgaFarm guarantee sales or income?', a: 'No. OgaFarm gives access to marketplace opportunities but does not guarantee sales, customers, profits or business income.' },
  ] },
  { title: 'Accounts and pricing', items: [
    { q: 'Who can register on OgaFarm?', a: 'People aged 18 or older and authorised representatives of eligible businesses, subject to the Terms of Use and verification.' },
    { q: 'How much does it cost?', a: 'Farmers and farm input suppliers need a paid plan: ₦5,000 for 1 month, ₦25,000 for 6 months or ₦40,000 for 12 months (introductory prices, plus the gateway fee). Prices can differ by account type and are always shown before you pay. Business buyers and transporters register free under the current model. Chatpliance Inc. may change plan prices with at least 30 days’ notice.' },
    { q: 'Do business buyers pay a registration fee?', a: 'No. Business buyer registration is free. Products, transport and the payment gateway fee are shown separately before you pay.' },
    { q: 'Do transporters pay a registration fee?', a: 'Transporter registration is free today, after verification. If fees are introduced, we give at least 30 days’ written notice by email and in the app.' },
    { q: 'Do you charge commission or deposits?', a: 'OgaFarm charges no commission or deposit under the current model. Delivery is quoted by the transporter, and the gateway fee is shown before you pay. Any new OgaFarm charge will be announced first.' },
    { q: 'Can I register as both a farmer and a farm supplier?', a: 'Yes, by adding each role to your account. Each role needs its own verification and, where it applies, its own plan.' },
    { q: 'Can OgaFarm suspend my account?', a: 'Yes. Accounts may be restricted, suspended or closed for fraud, security concerns or policy violations, under the Terms of Use. You can appeal from the app.' },
  ] },
  { title: 'Plans for sellers', items: [
    { q: 'Why should a farmer pay for a plan?', a: 'A plan gives you a storefront, product listings, buyer requests and orders. We show exactly what each plan includes before you pay, so you can judge whether the buyers you can reach are worth it.' },
    { q: 'What does my plan cover?', a: 'Product listings, buyer opportunities, buying requests, business visibility, farm jobs and account tools.' },
    { q: 'Does my plan cover transport costs?', a: 'No. Transport is separate from your plan.' },
    { q: 'Is there a free trial?', a: 'Yes, where it is offered. The Monthly plan starts with 3 free months, once per account. You add a card at the start and nothing is taken that day. The first payment is taken automatically when the trial ends. Cancel before that date and you pay nothing.' },
    { q: 'Will my plan renew automatically?', a: 'The Monthly plan renews every month until you turn off auto-renew. On longer plans, auto-renew is your choice. We remind you 7 days and 1 day before any payment.' },
    { q: 'What happens if the price of my plan changes?', a: 'The period you already paid for does not change. We tell you at least 30 days before a new price applies to your renewal.' },
    { q: 'Can I cancel my plan?', a: 'Yes. Cancel future renewals in your account. You keep access until the end of the period you paid for.' },
    { q: 'Can I ask for a plan refund?', a: 'You can ask within 7 calendar days of a successful payment. Requests are assessed under the Billing and Refund Policy and are not guaranteed. Duplicate or unauthorised payments are always reviewed.' },
    { q: 'Does a plan guarantee customers?', a: 'No. Sales depend on price, quality, availability, demand and buyers’ choices.' },
  ] },
  { title: 'Selling', items: [
    { q: 'Can I sell lower-grade products?', a: 'Yes, if their condition is described accurately and they are safe and lawful for their use. Unsafe, contaminated, spoiled or prohibited products must not be listed.' },
    { q: 'How will I know when a buyer needs my products?', a: 'OgaFarm matches buying requests to your listings, location, quantity and availability. Matches show on your dashboard and in notifications.' },
    { q: 'Can I reply to a buying request with a quote?', a: 'Yes. Give your available quantity, price and the date you can supply.' },
    { q: 'Can I decline an order?', a: 'Yes, if you cannot fulfil it. Once you accept an order, you are expected to keep to the agreed terms.' },
    { q: 'Can customers join a waiting list when my products are unavailable?', a: 'Yes. Buyers can join the waiting list of a product that is sold out, seasonal or expected soon, with the quantity and the date they need. You see the list under Listings and tell them when stock is ready. Joining does not reserve stock and is not an order.' },
    { q: 'Can customers collect from my farm?', a: 'Yes, if you offer farm pickup. Give an accurate pickup location, days and hours.' },
    { q: 'Can I hire farm workers?', a: 'Yes, farmers and farm suppliers with an active plan can post farm jobs. A job seeker’s name and phone are shared only after they agree.' },
  ] },
  { title: 'Orders, cancellations and refunds', items: [
    { q: 'Can I cancel my order after payment?', a: 'Yes. Cancel free of charge within 30 minutes of successful payment. After that, once preparation begins, cancellation requests are reviewed.' },
    { q: 'Can the seller start preparing during the 30 minutes?', a: 'No. Sellers start preparing only after the free cancellation window ends. The order status changes and you are notified when preparation begins.' },
    { q: 'What if my products arrive damaged or spoiled?', a: 'Report it from the order within 48 hours of delivery or pickup, with photos if you can. This does not remove your consumer rights.' },
    { q: 'How long does a refund take?', a: 'Approved refunds start within 5 business days, back to the way you paid. Your bank may take a few more days.' },
    { q: 'Is every refund request approved?', a: 'No. Requests are assessed on the facts, the evidence, our policies and consumer protection law.' },
    { q: 'Can a seller ask me to pay outside OgaFarm?', a: 'Never pay outside OgaFarm. Report any such request to support.' },
  ] },
  { title: 'Transport', items: [
    { q: 'Who can register as a transporter?', a: 'Independent drivers, vehicle owners and logistics companies. Each driver and vehicle is verified separately.' },
    { q: 'What documents do transporters need?', a: 'Your National ID or driver’s licence, and a utility bill from the last 3 months. Names must match. Motor vehicles also need a plate number. A company registers with its CAC certificate and the contact person’s ID instead. We may ask for more vehicle, insurance or business documents.' },
    { q: 'Which vehicles can join?', a: 'Motorcycle, keke (tricycle), pickup truck, van, small, medium and large trucks, refrigerated vans and air cargo.' },
    { q: 'Who sets the transport price?', a: 'Transporters send quotes based on distance, load, product and delivery needs. You compare the quotes and choose one.' },
    { q: 'Why do you ask for the weight of my load?', a: 'Transporters use it to price the trip and to check that their vehicle can carry it. An estimate in kilograms is fine. The driver checks the load at pickup.' },
    { q: 'Can I track my order?', a: 'Yes. Pickup and delivery times are recorded when the codes are entered, and your order updates automatically if the delivery is running late.' },
  ] },
  { title: 'Safety and support', items: [
    { q: 'How do I report a scam or impersonation?', a: `Email ${SUPPORT_EMAIL} with a screenshot and the account or number involved. Our only official accounts are Instagram @ogafaam, Facebook @theogaFarm, TikTok @ogafarm0, WhatsApp ${SUPPORT_WHATSAPP.label} and the website farmoga.com. We never ask for your password, codes or bank PIN.` },
    { q: 'How do I contact OgaFarm?', a: `From Help in the app, by email at ${SUPPORT_EMAIL}, or on WhatsApp at ${SUPPORT_WHATSAPP.label} (text messages only).` },
    { q: 'What should I include when I report an issue?', a: 'Your order number, what happened, the dates and any photos. Never share your banking password or card security code.' },
    { q: 'Can I track my complaint?', a: 'Yes. Each complaint gets a reference number you can use to follow up.' },
    { q: 'Where can I find OgaFarm’s policies?', a: 'In the app under Account › Legal and policies, and on farmoga.com.' },
  ] },
];
