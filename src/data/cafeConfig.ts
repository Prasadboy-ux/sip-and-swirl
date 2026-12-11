/**
 * Centralized café business information & brand story copy.
 * Replace placeholder values below with your actual store details before launch.
 */

export const CAFE_INFO = {
  brandName: 'SIP & SWIRL',
  addressPlaceholder: '[Café Street Address — Configurable Placeholder]',
  cityPlaceholder: '[City, Postal Code]',
  hours: [
    { days: 'Mon – Fri', time: '07:30 – 19:00 (Sample Hours)' },
    { days: 'Sat – Sun', time: '08:30 – 20:00 (Sample Hours)' },
  ],
  phonePlaceholder: '[+1 (000) 000-0000 — Placeholder]',
  emailPlaceholder: '[hello@sipandswirl.example — Placeholder]',
  instagramPlaceholder: '[@sipandswirl.cafe — Placeholder]',
  mapsLinkPlaceholder: '#visit',
  orderInfo:
    'Interactive demo menu only. All customization options, sample prices, and bag totals are demonstration values with no live payment or store dispatch.',
} as const;

export const BRAND_PILLARS = [
  {
    num: '01',
    title: 'Our Philosophy',
    body: 'Five focused iced pours crafted with balance in mind—clean espresso, vibrant matcha, and layered milk textures.',
  },
  {
    num: '02',
    title: 'Freshly Prepared',
    body: 'Every cup is poured and whisked to order over crystal ice so each layer stays distinct until your first swirl.',
  },
  {
    num: '03',
    title: 'Everyday Moments',
    body: 'Designed for morning commutes, afternoon resets, and unhurried café breaks.',
  },
  {
    num: '04',
    title: 'Quality Ingredients',
    body: 'Espresso, matcha, caramel sauce, strawberry, chocolate, and chilled milk—clear, honest ingredients in every cup.',
  },
] as const;
