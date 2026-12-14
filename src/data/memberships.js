/**
 * MEMBERSHIPS — suggested structure, not confirmed products.
 *
 * No prices were supplied. `price` is null on every plan, and the cards show
 * "Rate on request" until a number is set here. Example once confirmed:
 *   price: 89, currency: 'EUR', billing: 'per month'
 *
 * Access lists refer only to zones visible in the footage (data/facilities.js).
 */
export const memberships = [
  {
    id: 'basic',
    name: 'Basic',
    price: null,
    currency: 'EUR',
    billing: 'per month',
    summary: 'The floor, your way.',
    access: ['Machine floor', 'Free weights', 'Lounge'],
    benefits: ['Open-gym access during staffed hours', 'Intro session & tour', 'Member app check-in'],
  },
  {
    id: 'premium',
    name: 'Premium',
    featured: true,
    price: null,
    currency: 'EUR',
    billing: 'per month',
    summary: 'Every zone and every group session.',
    access: ['All Basic zones', 'Power racks & platforms', 'Functional zone', 'Conditioning room', 'Group studio'],
    benefits: ['Unlimited group sessions', 'Priority booking window', 'Quarterly progress check-in with a coach'],
  },
  {
    id: 'performance',
    name: 'Performance',
    price: null,
    currency: 'EUR',
    billing: 'per month',
    summary: 'Coached programming for serious progress.',
    access: ['Everything in Premium'],
    benefits: ['Individual program, updated monthly', 'Two personal training sessions per month', 'Movement and strength assessment'],
  },
  {
    id: 'pt-packs',
    name: 'Personal Training Packages',
    price: null,
    currency: 'EUR',
    billing: 'per package',
    summary: 'One-to-one coaching in blocks of sessions.',
    access: ['Coach-led access to every zone'],
    benefits: ['Packs of 5, 10 or 20 sessions', 'Assessment before the first session', 'Available with any membership'],
  },
];

export function formatPrice(plan) {
  if (plan.price == null) return null;
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: plan.currency, maximumFractionDigits: 0 }).format(plan.price);
}
