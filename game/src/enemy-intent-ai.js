// Telegraphed enemy intent: every corsair announces its next move with a
// hit chance, so the player plans around facts, not surprises.
import { manhattan, moveField, unitAt } from './board-grid.js';
import { forecast, resolveAttack } from './combat-forecast.js';

function nearestHero(state, foe) {
  return state.units
    .filter((u) => u.alive && u.team === 'hero')
    .sort((a, b) => manhattan(foe, a) - manhattan(foe, b) || a.hp - b.hp)[0] || null;
}

export function planIntents(state) {
  return state.units.filter((u) => u.alive && u.team === 'foe').map((foe) => {
    const target = nearestHero(state, foe);
    if (!target) return { foe, verb: 'WAIT', target: null, hit: 0 };
    const dist = manhattan(foe, target);
    if (foe.trapped > 0) return { foe, verb: 'TRAPPED', target, hit: 0 };
    if (dist <= foe.range) {
      return { foe, verb: foe.range > 1 ? 'SHOOT' : 'STRIKE', target, hit: forecast(state, foe, target).hit };
    }
    return { foe, verb: 'ADVANCE', target, hit: 0 };
  });
}

export function takeEnemyTurn(state) {
  for (const foe of state.units.filter((u) => u.alive && u.team === 'foe')) {
    if (foe.trapped > 0) {
      foe.trapped -= 1;
      state.log.unshift(foe.name + ' struggles in the gale trap.');
      continue;
    }
    let target = nearestHero(state, foe);
    if (!target) break;
    if (manhattan(foe, target) > foe.range) {
      const field = moveField(state.isle, state.units, foe);
      let bestTile = null;
      let bestScore = Infinity;
      for (const key of field.keys()) {
        const [x, y] = key.split(',').map(Number);
        if (unitAt(state.units, x, y)) continue;
        const score = Math.abs(x - target.x) + Math.abs(y - target.y);
        if (score < bestScore) { bestScore = score; bestTile = { x, y }; }
      }
      if (bestTile) { foe.x = bestTile.x; foe.y = bestTile.y; }
      target = nearestHero(state, foe);
    }
    if (target && manhattan(foe, target) <= foe.range) {
      resolveAttack(state, foe, target);
    }
    if (foe.blind > 0) foe.blind -= 1;
    if (foe.marked > 0) foe.marked -= 1;
  }
}
