/* Every app screen, for the floating "Screens" helper. `batch` = when it is designed:
   Batches not yet in BUILT are shown greyed out. */
export type Batch = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
export interface ScreenEntry { href: string; title: string; version: 'V1' | 'V2' | 'V3' | 'V4' | 'V5' | 'Policy'; batch: Batch }
export interface ScreenGroup { title: string; screens: ScreenEntry[] }

export const BUILT: Batch[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

export const REGISTRY: ScreenGroup[] = [
  { title: 'Account and sign-in', screens: [
    { href: '/auth/welcome', title: 'Welcome', version: 'V1', batch: 'A' },
    { href: '/auth/signup', title: 'Sign up', version: 'V1', batch: 'A' },
    { href: '/auth/confirm-email', title: 'Confirm email (one time)', version: 'V1', batch: 'A' },
    { href: '/auth/signin', title: 'Sign in', version: 'V1', batch: 'A' },
    { href: '/auth/forgot-password', title: 'Forgot password', version: 'V1', batch: 'A' },
    { href: '/account', title: 'Account and settings (all roles)', version: 'V1', batch: 'A' },
    { href: '/messages', title: 'Messages (all roles)', version: 'V5', batch: 'G' },
    { href: '/message-thread', title: 'Conversation', version: 'V5', batch: 'G' },
    { href: '/notifications', title: 'Notification settings', version: 'V5', batch: 'G' },
    { href: '/help', title: 'Help and FAQ', version: 'V5', batch: 'H' },
    { href: '/legal', title: 'Legal and policies', version: 'Policy', batch: 'H' },
    { href: '/privacy', title: 'Privacy and data', version: 'Policy', batch: 'H' },
    { href: '/refunds', title: 'Refunds', version: 'Policy', batch: 'H' },
    { href: '/delete-account', title: 'Delete account', version: 'Policy', batch: 'H' },
    { href: '/suspended', title: 'Account restricted and appeal', version: 'Policy', batch: 'H' }
  ] },
  { title: 'Buyer', screens: [
    { href: '/buyer/browse', title: 'Browse produce', version: 'V1', batch: 'B' },
    { href: '/buyer/product', title: 'Product', version: 'V1', batch: 'B' },
    { href: '/buyer/storefront', title: 'Farm storefront', version: 'V1', batch: 'B' },
    { href: '/buyer/checkout', title: 'Checkout (pickup or delivery)', version: 'V2', batch: 'B' },
    { href: '/buyer/quotes', title: 'Delivery quotes', version: 'V2', batch: 'B' },
    { href: '/buyer/order', title: 'Order status and tracking', version: 'V2', batch: 'B' },
    { href: '/buyer/receive', title: 'Check your order at delivery', version: 'V2', batch: 'B' },
    { href: '/buyer/dispute', title: 'Dispute case', version: 'V2', batch: 'B' },
    { href: '/buyer/review', title: 'Leave a review', version: 'V2', batch: 'B' },
    { href: '/buyer/orders', title: 'My orders', version: 'V1', batch: 'B' },
    { href: '/buyer/alerts', title: 'Notifications', version: 'V1', batch: 'B' },
    { href: '/buyer/add-role', title: 'Add another role', version: 'V1', batch: 'B' },
    { href: '/buyer/supplier', title: 'Supplier storefront', version: 'V3', batch: 'E' },
    { href: '/buyer/enquiry', title: 'Ask a supplier for a quote', version: 'V3', batch: 'E' },
    { href: '/buyer/supplier-quote', title: 'Supplier quote: accept and pay', version: 'Policy', batch: 'H' },
    { href: '/buyer/business-profile', title: 'Business buying profile', version: 'V3', batch: 'E' },
    { href: '/buyer/requests', title: 'My buying requests', version: 'V3', batch: 'E' },
    { href: '/buyer/rfq-new', title: 'Post a buying request', version: 'V3', batch: 'E' },
    { href: '/buyer/rfq', title: 'Request and quote comparison', version: 'V3', batch: 'E' },
    { href: '/goods-advisory', title: 'Goods advisory (shipping rules)', version: 'V5', batch: 'H' },
    { href: '/buyer/groups', title: 'Group orders', version: 'V4', batch: 'F' },
    { href: '/buyer/group-new', title: 'Start a group order', version: 'V4', batch: 'F' },
    { href: '/buyer/group', title: 'Group page (shared link)', version: 'V4', batch: 'F' },
    { href: '/buyer/group-join', title: 'Join and pay your share', version: 'V4', batch: 'F' },
    { href: '/buyer/rescue-deals', title: 'Rescue deals', version: 'V4', batch: 'F' },
    { href: '/buyer/rescue', title: 'Rescue listing', version: 'V4', batch: 'F' },
    { href: '/buyer/rescue-checkout', title: 'Rescue checkout', version: 'V4', batch: 'F' }
  ] },
  { title: 'Farmer', screens: [
    { href: '/farmer/home', title: 'Dashboard', version: 'V1', batch: 'C' },
    { href: '/farmer/plan', title: 'Choose a plan', version: 'V1', batch: 'C' },
    { href: '/farmer/payment', title: 'Payment status', version: 'V1', batch: 'C' },
    { href: '/farmer/verification', title: 'Verify your farm', version: 'V1', batch: 'C' },
    { href: '/farmer/farm', title: 'My farm', version: 'V1', batch: 'C' },
    { href: '/farmer/storefront-editor', title: 'Storefront editor', version: 'V1', batch: 'C' },
    { href: '/farmer/listings', title: 'Listings', version: 'V1', batch: 'C' },
    { href: '/farmer/product-form', title: 'Add or edit product', version: 'V1', batch: 'C' },
    { href: '/farmer/stock', title: 'Update stock (sheet)', version: 'V1', batch: 'C' },
    { href: '/farmer/waiting-list', title: 'Waiting list', version: 'V1', batch: 'C' },
    { href: '/farmer/orders', title: 'Orders', version: 'V1', batch: 'C' },
    { href: '/farmer/order', title: 'Order detail (pickup and delivery)', version: 'V2', batch: 'C' },
    { href: '/farmer/subscription', title: 'Subscription', version: 'V1', batch: 'C' },
    { href: '/farmer/reviews', title: 'Reviews', version: 'V2', batch: 'C' },
    { href: '/farmer/review-appeal', title: 'Ask us to check a review', version: 'V2', batch: 'C' },
    { href: '/farmer/alerts', title: 'Notifications', version: 'V1', batch: 'C' },
    { href: '/farmer/demand', title: 'Buyer demand (matching requests)', version: 'V3', batch: 'E' },
    { href: '/farmer/demand-respond', title: 'Send a quote to a buyer', version: 'V3', batch: 'E' },
    { href: '/farmer/group-request', title: 'Group order request', version: 'V4', batch: 'F' },
    { href: '/farmer/rescue-form', title: 'Post a rescue deal', version: 'V4', batch: 'F' },
    { href: '/farmer/jobs', title: 'Farm jobs (hiring)', version: 'V5', batch: 'G' },
    { href: '/farmer/job-form', title: 'Post a farm job', version: 'V5', batch: 'G' },
    { href: '/farmer/applicants', title: 'Applicants and private matches', version: 'V5', batch: 'G' },
    { href: '/farmer/consultants', title: 'Consultant directory', version: 'V5', batch: 'G' },
    { href: '/farmer/consultant', title: 'Consultant profile', version: 'V5', batch: 'G' },
    { href: '/farmer/markets', title: 'Local markets', version: 'V5', batch: 'G' },
    { href: '/farmer/market', title: 'Market details', version: 'V5', batch: 'G' },
    { href: '/farmer/market-suggest', title: 'Suggest a market', version: 'V5', batch: 'G' },
    { href: '/farmer/payouts', title: 'Payouts', version: 'Policy', batch: 'H' },
    { href: '/farmer/payout-account', title: 'Payout account', version: 'Policy', batch: 'H' }
  ] },
  { title: 'Transporter', screens: [
    { href: '/transporter/signup', title: 'Sign-up: vehicle and documents', version: 'V2', batch: 'D' },
    { href: '/transporter/home', title: 'Dashboard', version: 'V2', batch: 'D' },
    { href: '/transporter/requests', title: 'Delivery requests', version: 'V2', batch: 'D' },
    { href: '/transporter/bid', title: 'Send a quote', version: 'V2', batch: 'D' },
    { href: '/transporter/jobs', title: 'My jobs', version: 'V2', batch: 'D' },
    { href: '/transporter/job', title: 'Job and proof of delivery', version: 'V2', batch: 'D' },
    { href: '/transporter/profile', title: 'Profile', version: 'V2', batch: 'D' },
    { href: '/transporter/alerts', title: 'Notifications', version: 'V2', batch: 'D' },
    { href: '/transporter/payouts', title: 'Payouts', version: 'Policy', batch: 'H' },
    { href: '/transporter/payout-account', title: 'Payout account', version: 'Policy', batch: 'H' }
  ] },
  { title: 'Farm supplier', screens: [
    { href: '/supplier/signup', title: 'Supplier setup and verification', version: 'V3', batch: 'E' },
    { href: '/supplier/home', title: 'Dashboard', version: 'V3', batch: 'E' },
    { href: '/supplier/catalogue', title: 'Catalogue', version: 'V3', batch: 'E' },
    { href: '/supplier/input-form', title: 'Add or edit a farm input', version: 'V3', batch: 'E' },
    { href: '/supplier/quotes', title: 'Enquiries and buying requests', version: 'V3', batch: 'E' },
    { href: '/supplier/respond', title: 'Reply with a quote', version: 'V3', batch: 'E' },
    { href: '/supplier/orders', title: 'Orders', version: 'V3', batch: 'E' },
    { href: '/supplier/alerts', title: 'Notifications', version: 'V3', batch: 'E' },
    { href: '/supplier/jobs', title: 'Farm jobs (hiring)', version: 'V5', batch: 'G' },
    { href: '/supplier/job-form', title: 'Post a farm job', version: 'V5', batch: 'G' },
    { href: '/supplier/applicants', title: 'Applicants and private matches', version: 'V5', batch: 'G' },
    { href: '/supplier/payouts', title: 'Payouts', version: 'Policy', batch: 'H' },
    { href: '/supplier/payout-account', title: 'Payout account', version: 'Policy', batch: 'H' }
  ] },
  { title: 'Job seeker', screens: [
    { href: '/jobseeker/jobs', title: 'Farm jobs', version: 'V5', batch: 'G' },
    { href: '/jobseeker/job', title: 'Job page (shared link)', version: 'V5', batch: 'G' },
    { href: '/jobseeker/apply', title: 'Apply for a job', version: 'V5', batch: 'G' },
    { href: '/jobseeker/applications', title: 'My applications', version: 'V5', batch: 'G' },
    { href: '/jobseeker/contact-request', title: 'Contact request', version: 'V5', batch: 'G' },
    { href: '/jobseeker/profile', title: 'Private work profile', version: 'V5', batch: 'G' },
    { href: '/jobseeker/alerts', title: 'Notifications', version: 'V5', batch: 'G' }
  ] },
  { title: 'Farm owner', screens: [
    { href: '/farmowner/home', title: 'Hiring', version: 'V5', batch: 'G' },
    { href: '/farmowner/alerts', title: 'Notifications', version: 'V5', batch: 'G' }
  ] },
  { title: 'Consultant', screens: [
    { href: '/consultant/apply', title: 'Consultant application', version: 'V5', batch: 'G' },
    { href: '/consultant/home', title: 'Dashboard', version: 'V5', batch: 'G' },
    { href: '/consultant/profile', title: 'Public profile', version: 'V5', batch: 'G' },
    { href: '/consultant/alerts', title: 'Notifications', version: 'V5', batch: 'G' }
  ] }
];
