// ONE place for everything you write. The normal website AND the village both read this file.
// Add a project here once and it appears as a page on the site and (for school projects) in the village.
// Anything marked PLACEHOLDER is a stand-in: replace it with your real words.

export const PROFILE = {
  name: 'Haya', // PLACEHOLDER: your name or brand
  role: 'Designer & developer', // PLACEHOLDER
  tagline: 'I design brands, interfaces and websites, and I like making them feel alive.', // PLACEHOLDER
  email: 'hello@example.com', // PLACEHOLDER: your real email
  github: 'https://github.com/imjusthaya',
  socials: [{ label: 'GitHub', url: 'https://github.com/imjusthaya' }],
  about: [
    'PLACEHOLDER: write two or three short paragraphs about who you are, what you make and what you care about.',
    'PLACEHOLDER: where you study or work, what you are learning now, and what you want to make next.',
  ],
  timeline: [
    { year: '2026', text: 'PLACEHOLDER: something you did or started this year.' },
    { year: '2025', text: 'PLACEHOLDER: another milestone.' },
  ],
  awards: [
    { year: '2026', title: 'PLACEHOLDER award or recognition', note: 'Where it was from, in one line.' },
  ],
};

// Each category is a "place" in the village. `room` is the idea for its look and interaction.
export const CATEGORIES = [
  { id: 'branding', name: 'Branding', room: 'Sari-sari store', color: '#f2a27f', blurb: 'Logos, identities and packaging, shown like products on a shelf.' },
  { id: 'graphic', name: 'Graphic design', room: 'Mural wall', color: '#f5cb6b', blurb: 'Posters and print, pasted up on a long painted wall.' },
  { id: 'uiux', name: 'UI / UX', room: 'Blueprint desk', color: '#8fe0e0', blurb: 'Research, flows and screens, from sketch to final.' },
  { id: 'web', name: 'Web', room: 'Internet café', color: '#b9afea', blurb: 'Live websites and web apps on old computer monitors.' },
  { id: 'school', name: 'School projects', room: 'The school', color: '#e98a74', blurb: 'Projects built for classes and campus life.' },
];

// `place` = the id of the building in the village (src/data/places.js) so the two stay linked.
export const PROJECTS = [
  {
    slug: 'campusconnect',
    place: 'campus',
    title: 'CampusConnect',
    category: 'school',
    year: '2026', // PLACEHOLDER
    role: 'PLACEHOLDER: your role', // PLACEHOLDER
    tools: ['PLACEHOLDER'],
    summary: 'PLACEHOLDER: one or two sentences about what CampusConnect is and who it is for.',
    sections: [
      { h: 'Overview', p: 'PLACEHOLDER: what the project is and why it exists.' },
      { h: 'The problem', p: 'PLACEHOLDER: what was hard or missing before.' },
      { h: 'What I did', p: 'PLACEHOLDER: your process, decisions and the parts you built.' },
      { h: 'Result', p: 'PLACEHOLDER: what came out of it and what you learned.' },
    ],
    links: [], // e.g. { label: 'Live site', url: 'https://...' }, { label: 'Source code', url: 'https://github.com/...' }
    accent: '#2f7f86',
  },
  {
    slug: 'bookbridge',
    place: 'bookbridge',
    title: 'BookBridge',
    category: 'school',
    year: '2026', // PLACEHOLDER
    role: 'PLACEHOLDER: your role',
    tools: ['PLACEHOLDER'],
    summary: 'PLACEHOLDER: one or two sentences about what BookBridge is and who it is for.',
    sections: [
      { h: 'Overview', p: 'PLACEHOLDER: what the project is and why it exists.' },
      { h: 'The problem', p: 'PLACEHOLDER: what was hard or missing before.' },
      { h: 'What I did', p: 'PLACEHOLDER: your process, decisions and the parts you built.' },
      { h: 'Result', p: 'PLACEHOLDER: what came out of it and what you learned.' },
    ],
    links: [],
    accent: '#e9b44c',
  },
];

// Not decided yet, so Blog and Shop only appear inside the village house for now.
export const SHOP_URL = ''; // PLACEHOLDER: link to your external store when you have one
