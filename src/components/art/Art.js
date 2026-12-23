import { SvgXml } from 'react-native-svg';

import { drawings } from './drawings';

/** A picture such as a fox or a rocket. Names are listed in drawings.js. */
export function Art({ name, size = 100 }) {
  const drawing = drawings[name];
  if (!drawing) return null;
  const xml = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${drawing}</svg>`;
  return <SvgXml xml={xml} width={size} height={size} />;
}
