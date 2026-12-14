// Three floating isles. Legend:
// . meadow   , bloom meadow   T grove (cover)   ^ crystal (cover, high)
// > < wind lanes (ride +2)   S sun-seal        ~ open sky (fall!)
// # ruin block (impassable)   = ledge (high ground, +hit)

export const ISLES = [
  {
    name: '1 · First Light Isle',
    objective: 'ROUT THE CORSAIRS — light the Sun-Seal',
    sealGoal: 3,
    rows: [
      '....T....~~',
      '.>>..,..^~~',
      '.>>..S....~',
      '....##.T...',
      '..,....>...',
      '.<<..^..>..',
      '.<<..,....~',
      '....T....~~',
    ],
    heroes: [[3, 2], [2, 1], [5, 3], [2, 4], [1, 5]],
    foes: [['corsair', 'Vex', 6, 3], ['corsair', 'Ruin', 6, 4], ['archer', 'Talon', 9, 2],
      ['corsair', 'Moth', 7, 5], ['brute', 'Hollow', 8, 4], ['archer', 'Wren', 6, 6]],
  },
  {
    name: '2 · Gale-Trap Shoals',
    objective: 'TRAP THE RAIDERS IN THE WIND — hold both seals',
    sealGoal: 3,
    rows: [
      '~~....T...~',
      '~..>>...>>.',
      '..>>.S..^..',
      '.T..##.....',
      '....##..T..',
      '..^...S.<<.',
      '.<<....<<..',
      '~~..,....~~',
    ],
    heroes: [[2, 3], [3, 2], [4, 5], [2, 5], [1, 4]],
    foes: [['corsair', 'Sable', 7, 3], ['archer', 'Ilex', 9, 2], ['brute', 'Onyx', 8, 4],
      ['corsair', 'Moth', 6, 5], ['archer', 'Wren', 9, 6], ['corsair', 'Vex', 7, 6]],
  },
  {
    name: '3 · Eclipse Throne Isle',
    objective: 'DEFEAT THE UMBRA ADMIRAL before total eclipse',
    sealGoal: 3,
    rows: [
      '=...^....=~',
      '.>>>..T..~~',
      '....S.....~',
      '..T.##.S...',
      '....##..T..',
      '.<<<..^....',
      '..,..T...,.',
      '=....=....~',
    ],
    heroes: [[3, 3], [2, 2], [4, 4], [3, 5], [2, 4]],
    foes: [['admiral', 'Umbra Admiral', 7, 3], ['archer', 'Talon', 9, 2], ['brute', 'Hollow', 6, 5],
      ['corsair', 'Moth', 5, 2], ['archer', 'Ilex', 4, 6], ['corsair', 'Vex', 8, 5], ['corsair', 'Wren', 9, 5]],
  },
];

export const TILE = {
  '.': { name: 'Meadow', pass: true },
  ',': { name: 'Bloom meadow', pass: true },
  'T': { name: 'Grove — cover', pass: true, cover: true },
  '^': { name: 'Sun-crystal — cover', pass: true, cover: true },
  '>': { name: 'Wind lane east — ride +2', pass: true, wind: [1, 0] },
  '<': { name: 'Wind lane west — ride +2', pass: true, wind: [-1, 0] },
  'S': { name: 'Sun-Seal — charge it', pass: true, seal: true },
  '~': { name: 'Open sky — fall!', pass: false, sky: true },
  '#': { name: 'Ruin block', pass: false },
  '=': { name: 'High ledge — +10 hit', pass: true, high: true },
};
