import { SvgXml } from 'react-native-svg';

import { colors } from '@/theme';
import { iconPaths } from './drawings';

/** A small line icon such as home or heart. Names are listed in drawings.js. */
export function Icon({ name, size = 26, color = colors.ink }) {
  const paths = iconPaths[name];
  if (!paths) return null;
  const xml = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
  return <SvgXml xml={xml} width={size} height={size} color={color} />;
}
