// Lullock tuning: palette, timings and puzzle constants. One job: the numbers.
export const CONFIG = {
  // The ring turns on its own at this gentle pace (radians per second, ~3 deg/s).
  autoTurnSpeed: 0.052,
  // How close a hollow must be to its wisp for the wisp to settle (radians).
  captureArc: 0.14,
  // Ring size as a share of the smaller canvas side.
  ringRadiusShare: 0.30,
  // How quickly the ring eases toward the player's drag or key input.
  turnDamping: 6.0,
  keyTurnSpeed: 0.9,
  // Dimming: each settled wisp adds one step; the overlay never hides the shapes.
  dimPerSettle: 1 / 6,
  maxDimOverlay: 0.55,
  // Breathing cue: slow breaths, three of them, then goodnight.
  breathInSeconds: 5,
  breathOutSeconds: 5,
  breathCycles: 3,
  // Palette: dusk indigo that deepens into night. Low contrast, soft, calm.
  skyTopStart: '#3d4a7a',
  skyTopEnd: '#0b1026',
  skyBottomStart: '#8a7ba8',
  skyBottomEnd: '#1a2340',
  hillFar: '#2c3558',
  hillNear: '#1c2340',
  ringStroke: '#cfd6ee',
  moon: '#f4ead0',
  // One soft colour per wisp, matched by its hollow.
  wispColors: ['#ffd9a0', '#a8d8ff', '#c9b8ff', '#a8f0c9', '#ffb8c9', '#f0e6a8'],
  // How many stars and fireflies drift in the sky.
  starCount: 90,
  fireflyCount: 14,
};
