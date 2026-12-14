// Board rendering: 3-tone isle tiles with cliff edges, bold wind chevrons,
// teal move field + amber attack rim that sit UNDER the units.
import { COLS, ROWS, attackTiles, tileAt } from './board-grid.js';

export const VIEW = { w: 1280, h: 800, boardX: 16, boardY: 92, tile: 66 };
export const tilePx = (x, y) => ({ px: VIEW.boardX + x * VIEW.tile, py: VIEW.boardY + y * VIEW.tile });

const GRASS = ['#7ec850', '#74bd47', '#86d25a'];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export { roundRect };

export function drawSkyBackdrop(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  grad.addColorStop(0, '#ffe9c9');
  grad.addColorStop(0.45, '#ffd9e8');
  grad.addColorStop(1, '#b8a6e8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (const [cx, cy, s] of [[120, 760, 90], [420, 782, 120], [900, 770, 110], [1200, 745, 80], [640, 790, 140]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, s, s * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Isle underside: the floating-island cone under the board.
  ctx.fillStyle = '#8a5a34';
  ctx.beginPath();
  ctx.moveTo(VIEW.boardX + 40, VIEW.boardY + ROWS * VIEW.tile + 4);
  ctx.lineTo(VIEW.boardX + COLS * VIEW.tile - 40, VIEW.boardY + ROWS * VIEW.tile + 4);
  ctx.lineTo(VIEW.boardX + (COLS * VIEW.tile) / 2, VIEW.h - 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.moveTo(VIEW.boardX + (COLS * VIEW.tile) / 2, VIEW.boardY + ROWS * VIEW.tile + 4);
  ctx.lineTo(VIEW.boardX + COLS * VIEW.tile - 40, VIEW.boardY + ROWS * VIEW.tile + 4);
  ctx.lineTo(VIEW.boardX + (COLS * VIEW.tile) / 2, VIEW.h - 6);
  ctx.closePath();
  ctx.fill();
}

function drawTile(ctx, state, x, y) {
  const { px, py } = tilePx(x, y);
  const t = VIEW.tile;
  const glyph = tileAt(state.isle, x, y);
  if (glyph === '~') {
    ctx.fillStyle = '#a48fd8';
    ctx.fillRect(px, py, t, t);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.ellipse(px + t / 2, py + t * 0.62, t * 0.34, t * 0.16, 0, 0, Math.PI * 2);
    ctx.ellipse(px + t * 0.34, py + t * 0.52, t * 0.2, t * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 3;
    ctx.strokeRect(px + 2, py + 2, t - 4, t - 4);
    return;
  }
  ctx.fillStyle = GRASS[(x * 7 + y * 13) % 3];
  ctx.fillRect(px, py, t, t);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(px, py, t, 7);
  ctx.fillStyle = 'rgba(46,94,32,0.35)';
  ctx.fillRect(px, py + t - 7, t, 7);
  ctx.strokeStyle = 'rgba(46,94,32,0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(px + 0.5, py + 0.5, t - 1, t - 1);

  if (glyph === ',') {
    for (const [fx, fy, c] of [[0.25, 0.3, '#ff8fb2'], [0.6, 0.22, '#ffd93c'], [0.45, 0.62, '#ffffff'], [0.75, 0.7, '#ff8fb2']]) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(px + t * fx, py + t * fy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (glyph === 'T') {
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(px + t / 2 - 4, py + t * 0.55, 8, t * 0.34);
    ctx.fillStyle = '#2e7d32';
    ctx.beginPath();
    ctx.arc(px + t / 2, py + t * 0.38, t * 0.3, 0, Math.PI * 2);
    ctx.arc(px + t * 0.3, py + t * 0.5, t * 0.2, 0, Math.PI * 2);
    ctx.arc(px + t * 0.7, py + t * 0.5, t * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff8fb2';
    ctx.beginPath();
    ctx.arc(px + t * 0.62, py + t * 0.3, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (glyph === '^') {
    ctx.fillStyle = '#bfe8ff';
    ctx.strokeStyle = '#4d9fd6';
    ctx.lineWidth = 2;
    for (const [ox, hgt] of [[0.32, 0.52], [0.55, 0.72], [0.74, 0.44]]) {
      ctx.beginPath();
      ctx.moveTo(px + t * (ox - 0.13), py + t * 0.88);
      ctx.lineTo(px + t * ox, py + t * (0.88 - hgt));
      ctx.lineTo(px + t * (ox + 0.13), py + t * 0.88);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }
  if (glyph === '#' ) {
    ctx.fillStyle = '#c9b18c';
    roundRect(ctx, px + 7, py + 7, t - 14, t - 14, 6);
    ctx.fill();
    ctx.strokeStyle = '#8a6d42';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(px + 14, py + t / 2);
    ctx.lineTo(px + t - 14, py + t / 2);
    ctx.stroke();
  }
  if (glyph === '=') {
    ctx.fillStyle = '#a8b8c8';
    ctx.beginPath();
    ctx.moveTo(px + 8, py + t - 10);
    ctx.lineTo(px + t / 2, py + 12);
    ctx.lineTo(px + t - 8, py + t - 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(px + t / 2 - 9, py + 26);
    ctx.lineTo(px + t / 2, py + 12);
    ctx.lineTo(px + t / 2 + 9, py + 26);
    ctx.closePath();
    ctx.fill();
  }
  if (glyph === '>' || glyph === '<') {
    ctx.fillStyle = 'rgba(186,240,255,0.85)';
    ctx.fillRect(px + 2, py + 2, t - 4, t - 4);
    const dir = glyph === '>' ? 1 : -1;
    ctx.strokeStyle = '#0e7490';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    for (const off of [-13, 9]) {
      ctx.beginPath();
      ctx.moveTo(px + t / 2 - dir * 8 + off * dir * 0.4, py + 16);
      ctx.lineTo(px + t / 2 + dir * 12 + off * dir * 0.4, py + t / 2);
      ctx.lineTo(px + t / 2 - dir * 8 + off * dir * 0.4, py + t - 16);
      ctx.stroke();
    }
  }
  if (glyph === 'S') {
    ctx.fillStyle = '#ffe27a';
    ctx.beginPath();
    ctx.arc(px + t / 2, py + t / 2, t * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#92400e';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SEAL', px + t / 2, py + t / 2 + 6);
  }
}

export function drawBoard(ctx, state, moveTiles, selected) {
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) drawTile(ctx, state, x, y);

  // Attack range: amber rim tiles (under units, never hides the board).
  if (selected && selected.team === 'hero') {
    for (const tile of attackTiles(selected)) {
      if (tileAt(state.isle, tile.x, tile.y) === '~') continue;
      const { px, py } = tilePx(tile.x, tile.y);
      ctx.strokeStyle = 'rgba(217,119,6,0.85)';
      ctx.lineWidth = 3.5;
      ctx.strokeRect(px + 4, py + 4, VIEW.tile - 8, VIEW.tile - 8);
    }
  }
  // Move field: filled teal with bright rim + cost dots.
  if (moveTiles) {
    for (const [key, cost] of moveTiles.entries()) {
      const [x, y] = key.split(',').map(Number);
      const { px, py } = tilePx(x, y);
      ctx.fillStyle = 'rgba(20,184,166,0.5)';
      ctx.fillRect(px + 3, py + 3, VIEW.tile - 6, VIEW.tile - 6);
      ctx.strokeStyle = '#0f766e';
      ctx.lineWidth = 3;
      ctx.strokeRect(px + 3, py + 3, VIEW.tile - 6, VIEW.tile - 6);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(cost), px + VIEW.tile - 13, py + 19);
    }
  }
  if (state.burstRing) {
    const { px, py } = tilePx(state.burstRing.x, state.burstRing.y);
    ctx.strokeStyle = 'rgba(245,158,11,0.95)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(px + VIEW.tile / 2, py + VIEW.tile / 2, VIEW.tile * state.burstRing.r * 0.82, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,226,122,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(px + VIEW.tile / 2, py + VIEW.tile / 2, VIEW.tile * state.burstRing.r * 0.62, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (state.cursor) {
    const { px, py } = tilePx(state.cursor.x, state.cursor.y);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(px + 2, py + 2, VIEW.tile - 4, VIEW.tile - 4);
  }
}
