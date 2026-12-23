// Design tokens. Every color, size and font in the app comes from here,
// so changing a value in this file changes it everywhere.

export const colors = {
  ink: '#241A47', // headings
  body: '#5A5080', // normal text
  paper: '#FAF7FF', // app background
  lavender: '#EFE8FF', // soft purple background
  white: '#FFFFFF',

  primary: '#6C4CF1',
  primaryLight: '#8468FF', // circle behind the fox
  onPrimary: '#E6DEFF', // normal text on purple or night

  accent: '#F59E3B', // always use dark (ink) text on this
  success: '#1F7F5E',
  danger: '#B3261E',

  border: '#DDD3F7',
  placeholder: '#756C96',

  heart: '#E9502B',

  night: '#181240', // audio player and bedtime
  nightTrack: '#4B3D86', // the part of the time bar that is still to come
  nightText: '#CFC5F2',
  readerPage: '#FFFBF2',
  readerHighlight: '#FFC766',
  readerDot: '#D8CDBB',

  // Backgrounds of the six story category cards
  category: {
    adventure: '#D8F2E6',
    animals: '#FFE8CF',
    fairy: '#F3E1FA',
    dino: '#DFF5D9',
    space: '#DCE8FF',
    bed: '#E3DCFF',
  },
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 22, xxl: 32 };

export const radius = { sm: 8, field: 16, card: 22, cardLarge: 24, full: 999 };

export const sizes = {
  touchTarget: 48, // smallest size of anything a child can tap
  button: 58,
};

// These names must match the fonts loaded in src/app/_layout.js
export const fonts = {
  heading: 'Poppins_700Bold',
  body: 'DMSans_400Regular',
  bodyBold: 'DMSans_700Bold',
  reader: 'DMSans_600SemiBold',
};

// Text styles, used as <Text variant="title">
export const typography = {
  title: { fontFamily: fonts.heading, fontSize: 30, lineHeight: 36, color: colors.ink },
  heading: { fontFamily: fonts.heading, fontSize: 22, lineHeight: 28, color: colors.ink },
  cardTitle: { fontFamily: fonts.heading, fontSize: 18, lineHeight: 24, color: colors.ink },
  body: { fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.body },
  label: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 20, color: colors.body },
  bigTitle: { fontFamily: fonts.heading, fontSize: 36, lineHeight: 42, color: colors.ink },
  button: { fontFamily: fonts.bodyBold, fontSize: 19, lineHeight: 24, color: colors.white },
};

export const shadows = {
  card: { boxShadow: '0 4px 14px rgba(60, 40, 140, 0.08)' },
};
