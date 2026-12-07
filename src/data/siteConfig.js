// Single source of truth for contacts and demo links.
const unsplash = (id, w) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

const photo = (id, alt, credit) => ({
  src: unsplash(id, 1200),
  srcset: [640, 960, 1200, 1600].map((w) => `${unsplash(id, w)} ${w}w`).join(', '),
  alt,
  credit,
});

export const siteConfig = {
  siteUrl: 'https://voroninastudio.com',
  brandName: 'Anastasiia Voronina',
  studioName: 'Voronina Studio',
  ownerName: 'Anastasiia Voronina',
  roleLabel: 'Hospitality Web Design',
  email: 'hello@voroninastudio.com',
  instagramUrl: 'https://instagram.com/',
  githubUser: 'stacy0twinkle',

  demos: [
    {
      title: 'Vespera — Dining & Wine Bar',
      shortName: 'Vespera',
      url: 'https://vespera.voroninastudio.com',
      description:
        'Editorial dark-mode website with smooth scroll storytelling, filterable menu, and instant mobile performance.',
      ownerBenefit:
        'Guests see the room, the menu and the reservation link within seconds — the site does the selling before they ever call.',
      tags: ['Astro Static', 'Mobile-First', 'Editorial Scroll'],
      image: photo(
        '1572116469696-31de0f17cc34',
        'Moody wine bar with Edison bulbs glowing over shelves of bottles',
        'Unsplash'
      ),
    },
    {
      title: 'Ember & Sue — Artisan Bakery',
      shortName: 'Ember & Sue',
      url: 'https://ember-and-sue.onrender.com',
      description:
        'Warm storefront with live sold-out & menu updates managed straight from a phone via Google Sheets, plus streamlined pre-orders.',
      ownerBenefit:
        'The baker edits one spreadsheet on the way to the oven — the website updates itself, and pre-orders land in the same sheet.',
      tags: ['Astro Static', 'Mobile-First', 'Google Sheets Sync'],
      image: photo(
        '1509440159596-0249088772ff',
        'Freshly baked sourdough loaves on a wooden counter',
        'Unsplash'
      ),
    },
    {
      title: 'Kora Coffee — Roastery & Café',
      shortName: 'Kora Coffee',
      url: 'https://kora-coffee.onrender.com',
      description:
        'Calm roastery storefront with fresh-roasted bean reservations for in-store pickup, office catering inquiries, and a menu that loads instantly on mobile.',
      ownerBenefit:
        'Regulars order and pay for their beans online by card before leaving home, so every pickup is already paid for, and catering requests arrive as tidy emails instead of phone tag.',
      tags: ['Astro Static', 'Mobile-First', 'Pickup Reservations'],
      image: {
        // Same photo as the Kora Coffee hero, cropped to 4:3 like the other cards.
        src: '/work/kora-1200.jpg',
        srcset: [640, 960, 1200, 1600].map((w) => `/work/kora-${w}.jpg ${w}w`).join(', '),
        alt: 'Cappuccino with tulip latte art in a white cup, seen from above',
        credit: 'Unsplash',
      },
    },
  ],
};

export default siteConfig;
