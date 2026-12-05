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
  brandName: 'Anastasiia Voronina',
  roleLabel: 'Hospitality Web Design',
  email: 'hello@voroninastudio.com',
  instagramUrl: 'https://instagram.com/',
  githubUser: 'stacy0twinkle',

  hero: photo(
    '1554118811-1e0d58224f24',
    'Sunlit café interior with wooden tables and hanging lamps',
    'Unsplash'
  ),

  demos: [
    {
      title: 'Vespera — Dining & Wine Bar',
      shortName: 'Vespera',
      url: 'https://vespera-nyc.onrender.com',
      description:
        'Editorial dark-mode website with smooth scroll storytelling, filterable menu, and instant mobile performance.',
      ownerBenefit:
        'Guests see the room, the menu and the reservation link within seconds — the site does the selling before they ever call.',
      tags: ['Astro Static', 'Mobile-First', 'Editorial Scroll'],
      image: photo(
        '1517248135467-4c7edcad34c4',
        'Warmly lit restaurant dining room with set tables',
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
  ],
};

export default siteConfig;
