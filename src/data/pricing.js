// Packages, add-ons and FAQ: shared by the Pricing page and the Concepts page's plan labels.
export const plans = [
  {
    name: 'Essential',
    price: '$750',
    days: 5,
    popular: false,
    desc: 'Fast, mobile-first website designed to turn local searches into daily guests.',
    lead: null,
    features: [
      'Single-page custom website tailored to your brand',
      'Interactive, easy-to-read mobile menu',
      'Google Maps integration, hours and one-tap call',
      'Custom domain connection included',
      '5-day turnaround with zero monthly platform fees',
    ],
    cta: 'Start with Essential',
  },
  {
    name: 'Signature',
    price: '$1,150',
    days: 10,
    popular: true,
    desc: 'Direct pre-orders and table requests with pickup payment and zero platform commissions.',
    lead: 'Everything in Essential, plus:',
    features: [
      'One of the two, your choice: table booking requests, or pre-orders paid at pickup (coffee beans, merch and more)',
      'Order Online button linked to Toast, Square, or Clover',
      'Live Google Sheets menu sync with a one-tap Sold Out toggle',
      'Every pre-order or table request arrives in your inbox right away',
      'Visual item cards and signature highlights section',
      'Basic local SEO and social share preview setup',
    ],
    cta: 'Start with Signature',
  },
  {
    name: 'Flagship',
    price: '$1,650',
    days: 14,
    popular: false,
    desc: 'Direct online checkout for coffee beans, baked goods or merch. Includes a catering request form.',
    lead: 'Everything in Signature, plus:',
    features: [
      'Up to 3 custom pages (e.g., Home, Shop/Menu and Catering)',
      'Light e-commerce store: secure Stripe and Apple Pay checkout and/or POS ordering link (Toast, Square, Clover)',
      'Payments go straight to your own Stripe account. Switch any item off in Stripe to mark it sold out.',
      'Custom catering and event inquiry flow',
      'Bilingual support (2 languages included)',
      'Static editorial menu or live Google Sheets menu, set up on request for your venue',
    ],
    cta: 'Start with Flagship',
  },
];

export const addons = [
  {
    name: 'Additional Inner Page',
    detail: 'An extra page such as a catering menu, gift card page, or events calendar, designed to match your site.',
    price: '+$200 per page',
  },
  {
    name: 'Monthly Care Plan',
    detail:
      'Up to 2 hours of menu, price, photo, and schedule updates per month, with a 24–48 business hour turnaround. Hosting, SSL, and form delivery monitoring included. Excludes new pages or custom features; cancel anytime.',
    price: '$89/month',
  },
];

export const faqs = [
  {
    q: 'How does payment work?',
    a: 'A 50% non-refundable deposit reserves your production slot and starts the project. The remaining 50% is due once you approve the staging preview, right before your domain goes live.',
  },
  {
    q: 'How fast will my website be ready?',
    a: 'Essential launches on a standard 5-business-day turnaround, Signature in 10 and Flagship in 14 business days. The clock starts once both the 50% deposit and all required content are received: menu, prices, photos, and hours.',
  },
  {
    q: 'How many revisions are included?',
    a: 'Every package includes 2 rounds of revisions, each submitted as one consolidated list, so we can fine-tune texts, photos, and layout details before launch.',
  },
  {
    q: 'Will I have to pay monthly website builder fees?',
    a: 'No. Your domain and hosting, for example on Cloudflare, are registered in your own name, so you hold full ownership with zero studio platform fees. Your only required ongoing cost is the annual domain renewal, typically $10 to $15 per year. The $89/month Care Plan is entirely optional.',
  },
  {
    q: 'What is not included in the base packages?',
    a: 'Copywriting, professional photography, logo design, paid third-party subscriptions, and ongoing monthly maintenance, unless added separately.',
  },
  {
    q: 'What do I need to prepare before we start?',
    a: 'Just your menu items with prices and allergen notes, your business hours, your address, and a handful of photos. If you do not have a photo folder ready, we can curate clean images from your existing Instagram or Google Maps profile. No technical experience is required.',
  },
  {
    q: 'Can customers place pre-orders or book tables on the site?',
    a: 'Yes. Depending on your package, we can set up a pre-order pickup system with daily cut-off times and Google Sheets order tracking, a table booking request form, or an Order Online button linked to Toast, Square, or Clover.',
  },
];
