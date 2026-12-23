// Choices used on several screens. The ids are also checked by the database,
// so a new one needs a migration too.

export const CATEGORIES = [
  { id: 'adventure', name: 'Adventure' },
  { id: 'animals', name: 'Animals' },
  { id: 'fairy', name: 'Fairy Tales' },
  { id: 'dino', name: 'Dinosaurs' },
  { id: 'space', name: 'Space' },
  { id: 'bed', name: 'Bedtime' },
];

export const AGE_BANDS = [
  { id: '3-4', name: '3 to 4' },
  { id: '5-6', name: '5 to 6' },
  { id: '7-8', name: '7 to 8' },
  { id: '9-10', name: '9 to 10' },
];

export const ageLabel = (id) => `Age ${AGE_BANDS.find((band) => band.id === id)?.name ?? id}`;
