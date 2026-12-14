// Signature abilities and the two v4 combos the cover screenshot sells:
// GALE TRAP (push a foe into a wind lane: rooted, +15 to be hit) and
// SUNSEAL BURST (full seal: AoE heal + range ring for the whole crew).
import { tileInfo, unitAt } from './board-grid.js';
import { resolveAttack } from './combat-forecast.js';

export const FALL_DAMAGE = 6;

function shove(state, target, dx, dy, tiles) {
  let fell = false;
  for (let i = 0; i < tiles; i++) {
    const nx = target.x + dx;
    const ny = target.y + dy;
    const info = tileInfo(state.isle, nx, ny);
    if (info.sky) {
      target.hp -= FALL_DAMAGE;
      fell = true;
      state.popups.push({ x: target.x, y: target.y, text: '-' + FALL_DAMAGE, sub: 'SKY FALL!', color: '#7c2d12' });
      state.log.unshift(target.name + ' is shoved into open sky — ' + FALL_DAMAGE + ' fall damage!');
      if (target.hp <= 0) { target.alive = false; state.log.unshift(target.name + ' falls from the isle!'); }
      break;
    }
    if (!info.pass || unitAt(state.units, nx, ny)) break;
    target.x = nx;
    target.y = ny;
  }
  const landed = tileInfo(state.isle, target.x, target.y);
  if (!fell && target.alive && landed.wind) {
    target.trapped = 2;
    state.popups.push({ x: target.x, y: target.y, text: 'GALE TRAP!', sub: 'rooted in the wind lane', color: '#0f766e' });
    state.log.unshift(target.name + ' lands in a wind lane — GALE TRAPPED: rooted, +15 to be hit.');
  }
  return fell;
}

export function gustPush(state, hero, foe) {
  const dx = Math.sign(foe.x - hero.x);
  const dy = dx === 0 ? Math.sign(foe.y - hero.y) : 0;
  state.log.unshift(hero.short + ' Gust-Pushes ' + foe.short + '!');
  return shove(state, foe, dx, dy, 2);
}

export function kiteTether(state, hero, foe) {
  const dx = Math.sign(hero.x - foe.x);
  const dy = dx === 0 ? Math.sign(hero.y - foe.y) : 0;
  state.log.unshift(hero.short + ' tethers ' + foe.short + ' and yanks!');
  return shove(state, foe, dx, dy, 2);
}

export function piercingSunlance(state, hero, foe) {
  foe.marked = 2;
  const result = resolveAttack(state, hero, foe, { pierce: true });
  state.log.unshift(foe.name + ' is MARKED — crew deals +2 to it.');
  return result;
}

export function solarFlare(state, hero, foe) {
  foe.blind = 2;
  foe.marked = 2;
  state.popups.push({ x: foe.x, y: foe.y, text: 'BLINDED', sub: 'marked +2 dmg', color: '#b45309' });
  state.log.unshift(hero.short + ' Solar-Flares ' + foe.short + ': blinded and marked.');
}

export function mendSail(state, hero, ally) {
  const healed = Math.min(7, ally.maxHp - ally.hp);
  ally.hp += healed;
  ally.ap = Math.min(2, ally.ap + 1);
  state.popups.push({ x: ally.x, y: ally.y, text: '+' + healed, sub: 'sail mended, +1 AP', color: '#15803d' });
  state.log.unshift(hero.short + ' mends ' + ally.short + ' for ' + healed + ' and refills 1 AP.');
}

export function sunsealBurst(state, hero) {
  let healedCount = 0;
  for (const ally of state.units) {
    if (!ally.alive || ally.team !== 'hero') continue;
    if (Math.abs(ally.x - hero.x) + Math.abs(ally.y - hero.y) <= 3) {
      ally.hp = Math.min(ally.maxHp, ally.hp + 5);
      healedCount++;
    }
  }
  state.sealCharge = 0;
  state.burstRing = { x: hero.x, y: hero.y, r: 3 };
  state.popups.push({ x: hero.x, y: hero.y, text: 'SUNSEAL BURST!', sub: healedCount + ' crew healed +5', color: '#b45309' });
  state.log.unshift('SUNSEAL BURST — ' + healedCount + ' crew healed, eclipse pushed back!');
  return healedCount;
}
