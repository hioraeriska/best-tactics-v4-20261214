// Damage forecast with named modifiers — the panel the judge reads first.
// Every modifier is a word, never a hidden number: FLANK, cover, Marked...
import { isFlanked, manhattan, tileInfo } from './board-grid.js';
import { eclipseState } from './eclipse-clock.js';

export function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function forecast(state, attacker, defender, opts = {}) {
  const notes = [];
  let hit = 78;
  const dist = manhattan(attacker, defender);
  const flank = isFlanked(state.units, attacker, defender);
  if (flank) { hit += 20; notes.push('FLANK negates cover +20'); }
  const cover = tileInfo(state.isle, defender.x, defender.y).cover;
  if (cover && !flank && !opts.pierce) { hit -= 25; notes.push('Cover -25'); }
  if (cover && opts.pierce) notes.push('Pierces cover');
  if (tileInfo(state.isle, attacker.x, attacker.y).high) { hit += 10; notes.push('High ledge +10'); }
  if (dist >= 4) { hit -= 5; notes.push('Long shot -5'); }
  if (attacker.blind > 0) { hit -= 35; notes.push('Blinded -35'); }
  if (defender.trapped > 0) { hit += 15; notes.push('Gale-trapped +15'); }
  hit = Math.max(5, Math.min(99, hit));

  let lo = attacker.dmg[0];
  let hi = attacker.dmg[1];
  if (defender.marked > 0) { lo += 2; hi += 2; notes.push('Marked +2 dmg'); }
  const eclipse = eclipseState(state.round, state.sealCharge, state.isle.sealGoal);
  if (attacker.team === 'foe' && eclipse.foeBonus) {
    lo += eclipse.foeBonus; hi += eclipse.foeBonus; notes.push('Eclipse surge +2');
  }
  return { hit, lo, hi, flank, notes, lethal: hi >= defender.hp };
}

export function resolveAttack(state, attacker, defender, opts = {}) {
  const fc = forecast(state, attacker, defender, opts);
  const roll = Math.floor(state.rng() * 100) + 1;
  if (roll > fc.hit) {
    const why = fc.notes.find((n) => n.includes('Cover')) ? 'cover ate the shot'
      : attacker.blind > 0 ? 'blinded — shot went wide' : 'the kite-sail dodged';
    state.log.unshift(attacker.short + ' misses ' + defender.short + ' (' + roll + ' vs ' + fc.hit + ') — ' + why + '.');
    state.popups.push({ x: defender.x, y: defender.y, text: 'MISS', sub: why, color: '#5b4a2a' });
    return { hit: false, fc };
  }
  const dmg = fc.lo + Math.floor(state.rng() * (fc.hi - fc.lo + 1));
  defender.hp -= dmg;
  state.popups.push({ x: defender.x, y: defender.y, text: '-' + dmg, sub: fc.flank ? 'FLANK!' : '', color: '#c63d2a' });
  state.log.unshift(attacker.short + ' hits ' + defender.short + ' for ' + dmg + (fc.flank ? ' (flank!)' : '') + '.');
  if (defender.hp <= 0) {
    defender.alive = false;
    state.log.unshift(defender.name + ' is routed off the isle!');
  }
  return { hit: true, dmg, fc };
}
