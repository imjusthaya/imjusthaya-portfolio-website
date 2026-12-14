// Every place in the village lives here. To add a project later, add one entry
// with kind 'bnb' (bahay na bato) and an empty plot position (see the lane plots below).
//
// Village coordinates: x = east, z = south, (0, 0) = the middle of the basketball court.
// Scale guide: the kid is about 1 unit tall, a door is about 1.4, the court is 16 x 8.6.
//   facing: [x, z] the building turns its front door towards this point.
//   interact: how close the kid must be (in world units) to see the info card.
//   blocker: radius of the invisible "you can't walk through this" circle.
//   stop: where the kid ends up when you pick the place from the list menu.
//   sign: text on the wooden signboard in front of the building.

import { PROJECTS } from '../../content/content.mjs';

const RAW = [
  {
    id: 'plaza', name: 'Plaza court', kind: 'plaza', x: 0, z: 0, interact: 11, stop: [0, 6.6],
    desc: 'The heart of the village. Every road starts at the basketball court.',
  },
  {
    id: 'house', name: 'Your house', kind: 'bnb', x: -12.5, z: -9.5, facing: [0, 0], scale: 1.15, roof: 0xb4553a,
    sign: 'HOME', interact: 8, blocker: 3.8, stop: [-9.2, -6.9],
    action: 'enter-house', actionLabel: 'go inside',
    desc: 'Step inside: the desk (about), bookshelf (blog), counter (shop) and trophy shelf (awards).',
  },
  {
    id: 'school', name: 'School district', kind: 'bnb', x: -20, z: 7, facing: [-10, 7], scale: 1.5, roof: 0xc8553d,
    sign: 'SCHOOL', interact: 10, blocker: 5.5, stop: [-14, 6.75],
    desc: 'Where your school projects live. One building per project.',
  },
  {
    id: 'campus', name: 'CampusConnect', kind: 'bnb', x: -12.5, z: 2.5, facing: [-12.5, 7], scale: 1, roof: 0x2f7f86,
    sign: 'CAMPUSCONNECT', interact: 6.5, blocker: 3.4, stop: [-12.5, 7.0],
    desc: 'School project. PLACEHOLDER: write one or two sentences about what it is and what you did.',
  },
  {
    id: 'bookbridge', name: 'BookBridge', kind: 'bnb', x: -10, z: 12, facing: [-10, 7], scale: 1, roof: 0xe9b44c,
    sign: 'BOOKBRIDGE', interact: 6.5, blocker: 3.4, stop: [-10, 7.0],
    desc: 'School project. PLACEHOLDER: write one or two sentences about what it is and what you did.',
  },
  {
    id: 'contact', name: 'Contact', kind: 'kubo', x: -4, z: 17, facing: [0, 17], scale: 1,
    sign: 'CONTACT', interact: 6, blocker: 2.9, stop: [-1.0, 17],
    link: '../contact/', linkLabel: 'say hello',
    desc: 'Say hello. This opens the contact page.',
  },
  { id: 'branding', name: 'Branding lane', kind: 'lane', x: 14, z: -4.7, color: 0xf2a27f, sign: 'BRANDING', stop: [14, -2.8], interact: 6.5,
    desc: 'Empty plots for your branding projects. Each new project becomes a building here.' },
  { id: 'graphic', name: 'Graphic design lane', kind: 'lane', x: 22, z: -4.7, color: 0xf5cb6b, sign: 'GRAPHIC DESIGN', stop: [22, -2.8], interact: 6.5,
    desc: 'Empty plots for your graphic design projects.' },
  { id: 'uiux', name: 'UI/UX lane', kind: 'lane', x: 14, z: 4.7, color: 0x8fe0e0, sign: 'UI / UX', stop: [14, 2.8], interact: 6.5,
    desc: 'Empty plots for your UI/UX projects.' },
  { id: 'web', name: 'Web lane', kind: 'lane', x: 22, z: 4.7, color: 0xb9afea, sign: 'WEB', stop: [22, 2.8], interact: 6.5,
    desc: 'Empty plots for your websites.' },
];

// Projects come from content/content.mjs, so the village and the website never disagree.
export const PLACES = RAW.map((pl) => {
  const proj = PROJECTS.find((x) => x.place === pl.id);
  return proj ? { ...pl, desc: proj.summary, link: `../work/${proj.slug}/`, linkLabel: 'read the case study' } : pl;
});

// Where the player appears when the game starts (just inside the village arch, which stands at z = 21).
export const SPAWN = { x: 0, z: 14.5, faceX: 0, faceZ: 0 };
