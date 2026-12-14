// Grid math: wind-aware movement fields, sky checks, flank geometry.
import { TILE } from './maps-isles.js';

export const COLS = 11;
export const ROWS = 8;

export function tileAt(isle, x, y) {
  if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return '~';
  return isle.rows[y][x];
}

export function tileInfo(isle, x, y) {
  return TILE[tileAt(isle, x, y)] || TILE['.'];
}

export function unitAt(units, x, y) {
  return units.find((u) => u.alive && u.x === x && u.y === y) || null;
}

export const manhattan = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

// BFS movement field. Riding a wind lane in its direction costs 0 for the
// step onto it (the +2 ride), pushing against the wind costs 2.
export function moveField(isle, units, unit) {
  const budget = unit.move + (unit.trapped > 0 ? -2 : 0);
  const best = new Map();
  const key = (x, y) => x + ',' + y;
  const queue = [{ x: unit.x, y: unit.y, cost: 0 }];
  best.set(key(unit.x, unit.y), 0);
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      const info = tileInfo(isle, nx, ny);
      if (!info.pass) continue;
      const occupant = unitAt(units, nx, ny);
      if (occupant && occupant !== unit) continue;
      let step = 1;
      if (info.wind) {
        if (info.wind[0] === dx && info.wind[1] === dy) step = 0;
        else if (info.wind[0] === -dx && info.wind[1] === -dy) step = 2;
      }
      const cost = cur.cost + step;
      if (cost > budget) continue;
      if (best.has(key(nx, ny)) && best.get(key(nx, ny)) <= cost) continue;
      best.set(key(nx, ny), cost);
      queue.push({ x: nx, y: ny, cost });
    }
  }
  best.delete(key(unit.x, unit.y));
  return best;
}

export function attackTiles(unit) {
  const tiles = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const d = Math.abs(x - unit.x) + Math.abs(y - unit.y);
      if (d >= 1 && d <= unit.range) tiles.push({ x, y, d });
    }
  }
  return tiles;
}

// Flanked: an ally of the attacker stands on the opposite side of the foe.
export function isFlanked(units, attacker, defender) {
  return units.some((u) => u.alive && u.team === attacker.team && u !== attacker &&
    Math.abs(u.x - defender.x) + Math.abs(u.y - defender.y) === 1 &&
    (u.x - defender.x) * (attacker.x - defender.x) +
    (u.y - defender.y) * (attacker.y - defender.y) < 0);
}

export function alliesAdjacent(units, unit) {
  return units.filter((u) => u.alive && u.team === unit.team && u !== unit &&
    Math.abs(u.x - unit.x) + Math.abs(u.y - unit.y) === 1);
}
