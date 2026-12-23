// Original StoryTime artwork as SVG, taken from docs/prototype-source.html.
// Each drawing is made for a 100 x 100 canvas. Show one with <Art name="fox" />.

export const drawings = {
  fox: '<path d="M14 6 L42 30 L16 52Z M86 6 L58 30 L84 52Z" fill="#E9742B"/><path d="M20 17 L36 31 L21 43Z M80 17 L64 31 L79 43Z" fill="#4A2A3F"/><path d="M50 22 C76 22 90 42 90 54 C78 62 64 84 50 90 C36 84 22 62 10 54 C10 42 24 22 50 22Z" fill="#F08A3C"/><path d="M10 54 C26 50 40 58 50 76 C60 58 74 50 90 54 C78 62 64 84 50 90 C36 84 22 62 10 54Z" fill="#FFF3E2"/><circle cx="33" cy="50" r="4.6" fill="#2A1B3D"/><circle cx="67" cy="50" r="4.6" fill="#2A1B3D"/><ellipse cx="50" cy="82" rx="7" ry="5.4" fill="#2A1B3D"/>',
  bear: '<circle cx="24" cy="26" r="15" fill="#A8693D"/><circle cx="76" cy="26" r="15" fill="#A8693D"/><circle cx="24" cy="26" r="7" fill="#E8B98A"/><circle cx="76" cy="26" r="7" fill="#E8B98A"/><circle cx="50" cy="54" r="37" fill="#BC7B4A"/><ellipse cx="50" cy="68" rx="18" ry="14" fill="#F2D3AE"/><circle cx="35" cy="48" r="4.6" fill="#2A1B3D"/><circle cx="65" cy="48" r="4.6" fill="#2A1B3D"/><ellipse cx="50" cy="62" rx="6" ry="4.4" fill="#2A1B3D"/><path d="M43 71 Q50 78 57 71" stroke="#2A1B3D" stroke-width="3" fill="none" stroke-linecap="round"/>',
  cat: '<path d="M16 8 L46 26 L14 50Z M84 8 L54 26 L86 50Z" fill="#5B5F8E"/><circle cx="50" cy="55" r="36" fill="#6D72A8"/><ellipse cx="50" cy="69" rx="15" ry="11" fill="#D9DCF3"/><circle cx="35" cy="50" r="4.6" fill="#2A1B3D"/><circle cx="65" cy="50" r="4.6" fill="#2A1B3D"/><path d="M45 63h10l-5 6z" fill="#F08AA0"/><path d="M8 62h16M8 72l16-3M92 62H76M92 72l-16-3" stroke="#D9DCF3" stroke-width="2.4" stroke-linecap="round"/>',
  owl: '<path d="M18 12 L40 24 L60 24 L82 12 L86 60 C86 80 68 92 50 92 C32 92 14 80 14 60Z" fill="#7A5AA8"/><circle cx="33" cy="48" r="18" fill="#FFF3E2"/><circle cx="67" cy="48" r="18" fill="#FFF3E2"/><circle cx="35" cy="49" r="8" fill="#2A1B3D"/><circle cx="65" cy="49" r="8" fill="#2A1B3D"/><path d="M43 60h14l-7 13z" fill="#F59E3B"/>',
  lion: '<g fill="#C9682B"><circle cx="84.0" cy="52.0" r="13"/><circle cx="79.4" cy="69.0" r="13"/><circle cx="67.0" cy="81.4" r="13"/><circle cx="50.0" cy="86.0" r="13"/><circle cx="33.0" cy="81.4" r="13"/><circle cx="20.6" cy="69.0" r="13"/><circle cx="16.0" cy="52.0" r="13"/><circle cx="20.6" cy="35.0" r="13"/><circle cx="33.0" cy="22.6" r="13"/><circle cx="50.0" cy="18.0" r="13"/><circle cx="67.0" cy="22.6" r="13"/><circle cx="79.4" cy="35.0" r="13"/></g><circle cx="50" cy="52" r="31" fill="#F7C25C"/><ellipse cx="50" cy="65" rx="14" ry="10" fill="#FFF3E2"/><circle cx="37" cy="46" r="4.6" fill="#2A1B3D"/><circle cx="63" cy="46" r="4.6" fill="#2A1B3D"/><path d="M44 59h12l-6 7z" fill="#7A3B25"/>',
  adventure:
    '<circle cx="72" cy="24" r="12" fill="#FFD36B"/><path d="M4 88 L38 30 L62 70 L72 56 L96 88Z" fill="#2F9E77"/><path d="M38 30 L50 50 L40 46 L31 52 L26 50Z" fill="#fff"/><path d="M38 30V8" stroke="#241A47" stroke-width="3.5"/><path d="M39 8 L58 15 L39 22Z" fill="#E9502B"/>',
  fairy:
    '<path d="M8 88V44h18V88zM74 88V44h18V88z" fill="#C98BE0"/><path d="M26 88V54h48V88z" fill="#DDB2EE"/><path d="M38 54V30h24V54z" fill="#C98BE0"/><path d="M4 45L17 22L30 45zM70 45L83 22L96 45zM33 31L50 6L67 31z" fill="#6C4CF1"/><path d="M41 88V74a9 9 0 0 1 18 0V88z" fill="#4A2F8A"/><circle cx="50" cy="42" r="4.5" fill="#FFD36B"/>',
  dino: '<path d="M10 76 C22 78 26 64 30 52 C34 40 46 40 52 44 C52 30 54 16 68 14 C84 12 94 20 94 30 C94 38 86 40 76 40 C74 54 76 60 74 70 V88 H62 V76 H46 V88 H34 V78 C26 84 14 84 10 76Z" fill="#3FAE7C"/><path d="M50 30l-9-3 8-6zM46 42l-9-4 10-4zM30 52l-9-6 11-3z" fill="#F59E3B"/><circle cx="74" cy="25" r="3.8" fill="#2A1B3D"/><path d="M80 33h11" stroke="#1E6B4B" stroke-width="2.6" stroke-linecap="round"/>',
  space:
    '<g transform="rotate(35 50 50)"><path d="M34 66L20 82L34 80zM66 66L80 82L66 80z" fill="#E9502B"/><path d="M50 4C68 20 68 50 64 76H36C32 50 32 20 50 4Z" fill="#F4F1FF"/><path d="M50 4C57 10 61 18 63 26H37C39 18 43 10 50 4Z" fill="#E9502B"/><circle cx="50" cy="42" r="9.5" fill="#4AA3E8" stroke="#6C4CF1" stroke-width="4"/><path d="M41 78h18l-9 19z" fill="#F59E3B"/></g>',
  bed: '<path d="M64 12A38 38 0 1 0 88 70A32 32 0 0 1 64 12Z" fill="#FFD36B"/><path d="M78 24l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fff"/>',
};

// The Animals category uses the bear.
drawings.animals = drawings.bear;

// Line icons for a 24 x 24 canvas. Show one with <Icon name="home" />.
export const iconPaths = {
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  book: '<path d="M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14"/>',
  heart:
    '<path d="M12 20S3 14 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 14 12 20 12 20z"/>',
  gear: '<circle cx="12" cy="12" r="3.200"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100"/>',
  find: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l5 5"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  check: '<path d="M5 13l4.500 4.500L19 7"/>',
  down: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  plane: '<path d="M12 3v18M12 9L3 14M12 9l9 5M12 18l-3.500 2.500M12 18l3.500 2.500"/>',
  moon: '<path d="M20 14A8.500 8.500 0 1 1 10 4a7 7 0 0 0 10 10z"/>',
  play: '<path d="M7 4.500v15l12.500-7.500z" fill="currentColor"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="4.5"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  heartFull:
    '<path d="M12 20S3 14 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 14 12 20 12 20z" fill="currentColor"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
};
