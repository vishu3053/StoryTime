import { SvgXml } from 'react-native-svg';

import { drawings } from './drawings';

// A landscape behind the main character, based on the forest in docs/prototype-source.html.
const NIGHT = {
  sky: ['#1D1650', '#4B3AA0', '#7C5BC4'],
  light: '#FFF0C2',
  glow: '#FFE9A8',
  trees: '#33287A',
  hill: '#2B2168',
  nearTrees: '#1E1750',
  ground: '#181240',
};
const DAY = {
  sky: ['#9FD4FF', '#CDEBFF', '#FFF3D6'],
  light: '#FFD36B',
  glow: '#FFE9A8',
  trees: '#8CCFA6',
  hill: '#6DBD8C',
  nearTrees: '#3E9C6E',
  ground: '#2F8A60',
};

const STARS = [
  [40, 60],
  [120, 110],
  [180, 40],
  [250, 150],
  [60, 170],
  [345, 190],
  [215, 90],
];

const pine = (x, y, size, color) =>
  `<path transform="translate(${x} ${y}) scale(${size})" fill="${color}" d="M0 -120 L34 -62 H18 L48 -14 H8 V8 H-8 V-14 H-48 L-18 -62 H-34Z"/>`;

// The fox is the only one with a body. It stands on 0,0.
const FOX = `<path d="M34 -8 C88 -4 104 -46 80 -86 C74 -58 58 -46 26 -34Z" fill="#E9742B"/><path d="M80 -86 C92 -68 95 -52 90 -38 C80 -46 76 -58 76 -70Z" fill="#FFF3E2"/><path d="M-34 0 C-40 -44 -26 -84 0 -88 C28 -84 44 -40 38 0Z" fill="#F08A3C"/><path d="M-14 -70 C-20 -40 -10 -14 0 -10 C12 -14 18 -40 12 -70Z" fill="#FFF3E2"/><path d="M-26 0a9 9 0 0 1 20 0zM6 0a9 9 0 0 1 20 0z" fill="#4A2A3F"/><g transform="translate(-50 -168)">${drawings.fox}</g>`;

const IN_THE_SKY = ['space', 'bed']; // the rocket and the moon

function character(art, x, flip) {
  if (art === 'fox') {
    return `<g transform="translate(${x} 408) scale(${flip ? -1 : 1} 1)">${FOX}</g>`;
  }
  const top = IN_THE_SKY.includes(art) ? 130 : 262;
  return `<g transform="translate(${x - 75} ${top}) scale(1.5)">${drawings[art] ?? ''}</g>`;
}

function sceneXml({ art, night, trees, flip }) {
  const c = night ? NIGHT : DAY;
  const lightX = flip ? 300 : 150; // clear of the buttons in the top corners
  const x = flip ? 135 : 205;
  // The moon story already has a moon.
  const light =
    art === 'bed'
      ? ''
      : `<circle cx="${lightX}" cy="185" r="75" fill="url(#glow)" opacity=".5"/><circle cx="${lightX}" cy="185" r="38" fill="${c.light}"/>`;
  const farTrees = [30, 95, 160, 240, 300, 365].map((treeX, i) =>
    pine(treeX, 350 - (i % 2) * 12, 1.35 + (i % 3) * 0.2, c.trees),
  );
  const nearTrees = [pine(20, 410, 1.9, c.nearTrees), pine(375, 405, 2.1, c.nearTrees)];

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 460" preserveAspectRatio="xMidYMax slice">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.sky[0]}"/><stop offset=".7" stop-color="${c.sky[1]}"/><stop offset="1" stop-color="${c.sky[2]}"/></linearGradient>
      <radialGradient id="glow"><stop offset="0" stop-color="${c.glow}" stop-opacity=".9"/><stop offset="1" stop-color="${c.glow}" stop-opacity="0"/></radialGradient>
    </defs>
    <rect x="-400" y="-400" width="1190" height="860" fill="${c.sky[0]}"/>
    <rect x="-400" width="1190" height="460" fill="url(#sky)"/>
    ${night ? STARS.map(([starX, y]) => `<circle cx="${starX}" cy="${y}" r="2.2" fill="#fff"/>`).join('') : ''}
    ${light}
    ${trees ? farTrees.join('') : ''}
    <path d="M-400 350 H0 Q120 310 230 345 T390 330 H790 V460 H-400Z" fill="${c.hill}"/>
    ${trees ? nearTrees.join('') : ''}
    <path d="M-400 405 H0 Q150 370 390 412 H790 V460 H-400Z" fill="${c.ground}"/>
    ${character(art, x, flip)}
  </svg>`;
}

/** The picture behind a story. flip puts the character on the other side. */
export function Scene({ story, width, height, flip = false, night }) {
  const category = story.category_id;
  const xml = sceneXml({
    art: story.cover_art,
    night: night ?? isNight(story),
    trees: category !== 'space',
    flip,
  });
  return <SvgXml xml={xml} width={width} height={height} />;
}

export const isNight = (story) => ['adventure', 'bed', 'space'].includes(story.category_id);
