// The kite-crew and the eclipse corsairs: every class reads by silhouette,
// sail colour and one named trick the forecast panel can quote verbatim.

export const HERO_ROSTER = [
  { id: 'vale', name: 'JUNO VALE', short: 'VALE', role: 'Kite-Captain', hp: 20, move: 4, range: 3, dmg: [5, 8],
    sail: '#ff7a3c', cloak: '#c63d2a', skin: '#8a5a34', hat: 'kite', ability: 'Gust Push',
    abilityText: 'Shove a foe 2 tiles. Open sky = 6 fall dmg. Wind lane = GALE TRAP.' },
  { id: 'pell', name: 'SORA PELL', short: 'PELL', role: 'Sunlancer', hp: 16, move: 4, range: 4, dmg: [6, 9],
    sail: '#ffc93c', cloak: '#b97a12', skin: '#e8b07d', hat: 'spear', ability: 'Piercing Sunlance',
    abilityText: 'Pierces cover. Marks the target: allies deal +2 to it.' },
  { id: 'fen', name: 'MILO FEN', short: 'FEN', role: 'Tether-Rigger', hp: 17, move: 5, range: 2, dmg: [4, 7],
    sail: '#2ec4a6', cloak: '#0f766e', skin: '#6b4423', hat: 'hood', ability: 'Kite Tether',
    abilityText: 'Yank a foe 2 tiles toward you, into flank or sky.' },
  { id: 'vesna', name: 'VESNA RUE', short: 'VESNA', role: 'Flare-Keeper', hp: 15, move: 4, range: 4, dmg: [4, 6],
    sail: '#9b7bff', cloak: '#5b3ea8', skin: '#f2c9a0', hat: 'horn', ability: 'Solar Flare',
    abilityText: 'Blind a foe (-35 hit) and mark it for the crew.' },
  { id: 'lark', name: 'TAM LARK', short: 'LARK', role: 'Sail-Mender', hp: 16, move: 4, range: 3, dmg: [3, 6],
    sail: '#4db2ff', cloak: '#1d5fa8', skin: '#a06a3b', hat: 'cap', ability: 'Mend Sail',
    abilityText: 'Heal an ally 7 and refill 1 AP. Combo: seal-burst mends all.' },
];

export const FOE_KINDS = {
  corsair: { role: 'Shade Corsair', hp: 11, move: 4, range: 1, dmg: [3, 6], sail: '#6d4bb0', cloak: '#33235e', hat: 'hook' },
  archer:  { role: 'Umbra Archer',  hp: 9,  move: 4, range: 4, dmg: [3, 5], sail: '#8a5fd0', cloak: '#402a6e', hat: 'hook' },
  brute:   { role: 'Eclipse Brute', hp: 18, move: 3, range: 1, dmg: [5, 8], sail: '#4a3577', cloak: '#241847', hat: 'horn' },
  admiral: { role: 'UMBRA ADMIRAL', hp: 26, move: 4, range: 4, dmg: [5, 9], sail: '#2a1a4d', cloak: '#170d30', hat: 'crown' },
};

export const FOE_NAMES = ['Vex', 'Ruin', 'Talon', 'Moth', 'Hollow', 'Wren', 'Ilex', 'Sable', 'Onyx', 'Umbra Admiral'];

export function makeHero(template, x, y) {
  return { ...template, kind: 'hero', team: 'hero', x, y, maxHp: template.hp, ap: 2,
    marked: 0, blind: 0, trapped: 0, alive: true };
}

export function makeFoe(kindKey, name, x, y) {
  const base = FOE_KINDS[kindKey];
  return { id: 'foe-' + name.toLowerCase().replace(/\s+/g, '-'), name, short: name.toUpperCase().slice(0, 7),
    kind: kindKey, team: 'foe', x, y, hp: base.hp, maxHp: base.hp, move: base.move, range: base.range,
    dmg: base.dmg, role: base.role, sail: base.sail, cloak: base.cloak, skin: '#d8c8f0', hat: base.hat,
    ap: 2, marked: 0, blind: 0, trapped: 0, alive: true, ability: 'Strike', abilityText: '' };
}
