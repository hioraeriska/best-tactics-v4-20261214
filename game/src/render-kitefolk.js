// Kitefolk characters: big kite sail, cloak, face, hat per class, name+HP
// plate and status chips. Heroes bright, corsairs hooked purple silhouettes.
import { VIEW, roundRect, tilePx } from './render-isles.js';

export function drawUnit(ctx, unit, isSelected, isTarget) {
  if (!unit.alive) return;
  const { px, py } = tilePx(unit.x, unit.y);
  const t = VIEW.tile;
  const cx = px + t / 2;
  const groundY = py + t - 13;

  // Team ring + shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(cx, groundY + 4, 24, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = unit.team === 'hero' ? '#0e7490' : '#7e22ce';
  ctx.lineWidth = isSelected ? 5 : 3.5;
  ctx.beginPath();
  ctx.ellipse(cx, groundY + 4, 25, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (isSelected) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(cx, groundY + 4, 30, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (isTarget) {
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 4;
    const r = 30;
    for (const [sx, sy, dx, dy] of [[-1, -1, 1, 0], [-1, -1, 0, 1], [1, -1, -1, 0], [1, -1, 0, 1],
      [-1, 1, 1, 0], [-1, 1, 0, -1], [1, 1, -1, 0], [1, 1, 0, -1]]) {
      ctx.beginPath();
      ctx.moveTo(cx + sx * r, py + 26 + sy * 26);
      ctx.lineTo(cx + sx * r + dx * 13, py + 26 + sy * 26 + dy * 13);
      ctx.stroke();
    }
  }

  // Kite sail behind the body — the class silhouette.
  ctx.fillStyle = unit.sail;
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (unit.team === 'foe') {
    ctx.moveTo(cx, py - 6);
    ctx.quadraticCurveTo(cx + 30, py + 10, cx + 20, py + 34);
    ctx.quadraticCurveTo(cx + 6, py + 26, cx, py + 40);
    ctx.quadraticCurveTo(cx - 6, py + 26, cx - 20, py + 34);
    ctx.quadraticCurveTo(cx - 30, py + 10, cx, py - 6);
  } else {
    ctx.moveTo(cx, py - 8);
    ctx.lineTo(cx + 27, py + 22);
    ctx.lineTo(cx, py + 44);
    ctx.lineTo(cx - 27, py + 22);
    ctx.closePath();
  }
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, py - 6);
  ctx.lineTo(cx, py + 42);
  ctx.stroke();

  // Cloak body.
  ctx.fillStyle = unit.cloak;
  ctx.beginPath();
  ctx.moveTo(cx - 13, groundY);
  ctx.quadraticCurveTo(cx - 15, py + 26, cx, py + 22);
  ctx.quadraticCurveTo(cx + 15, py + 26, cx + 13, groundY);
  ctx.closePath();
  ctx.fill();
  // Sash.
  ctx.strokeStyle = unit.team === 'hero' ? '#ffe27a' : '#c4b5fd';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 10, py + 34);
  ctx.lineTo(cx + 10, py + 42);
  ctx.stroke();

  // Head + face.
  ctx.fillStyle = unit.skin;
  ctx.beginPath();
  ctx.arc(cx, py + 17, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#26221f';
  ctx.beginPath();
  ctx.arc(cx - 3.6, py + 16, 1.7, 0, Math.PI * 2);
  ctx.arc(cx + 3.6, py + 16, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#26221f';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  if (unit.team === 'hero') ctx.arc(cx, py + 19, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  else { ctx.moveTo(cx - 4, py + 22); ctx.lineTo(cx + 4, py + 20); }
  ctx.stroke();

  // Hat per class.
  ctx.fillStyle = unit.sail;
  if (unit.hat === 'kite' || unit.hat === 'cap') {
    ctx.beginPath();
    ctx.moveTo(cx - 12, py + 11);
    ctx.lineTo(cx, py - 2);
    ctx.lineTo(cx + 12, py + 11);
    ctx.closePath();
    ctx.fill();
  } else if (unit.hat === 'horn' || unit.hat === 'hook' || unit.hat === 'crown') {
    ctx.strokeStyle = unit.sail;
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + dir * 7, py + 10);
      ctx.quadraticCurveTo(cx + dir * 16, py + 2, cx + dir * 13, py - 7);
      ctx.stroke();
    }
    if (unit.hat === 'crown') {
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(cx, py + 4, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (unit.hat === 'hood') {
    ctx.strokeStyle = unit.cloak;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, py + 16, 12.5, Math.PI * 0.95, Math.PI * 2.05);
    ctx.stroke();
  } else if (unit.hat === 'spear') {
    ctx.strokeStyle = '#8a5a34';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx + 15, groundY);
    ctx.lineTo(cx + 19, py - 4);
    ctx.stroke();
    ctx.fillStyle = '#ffe27a';
    ctx.beginPath();
    ctx.moveTo(cx + 19, py - 12);
    ctx.lineTo(cx + 24, py - 2);
    ctx.lineTo(cx + 14, py - 2);
    ctx.closePath();
    ctx.fill();
  }

  // Status chips.
  const chips = [];
  if (unit.marked > 0) chips.push(['MARK', '#dc2626']);
  if (unit.blind > 0) chips.push(['BLIND', '#b45309']);
  if (unit.trapped > 0) chips.push(['TRAP', '#0f766e']);
  chips.forEach(([label, color], i) => {
    ctx.fillStyle = color;
    roundRect(ctx, px + 2, py + 2 + i * 17, 42, 15, 4);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, px + 23, py + 13.5 + i * 17);
  });

  // Name + HP plate.
  const plateW = Math.max(48, unit.short.length * 8.4 + 12);
  ctx.fillStyle = unit.team === 'hero' ? '#134e4a' : '#3b0764';
  roundRect(ctx, cx - plateW / 2, py + t - 15, plateW, 16, 4);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(unit.short, cx, py + t - 3.5);
  // HP bar.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(cx - 22, py + t - 21, 44, 5);
  ctx.fillStyle = unit.hp / unit.maxHp > 0.4 ? '#4ade80' : '#f87171';
  ctx.fillRect(cx - 22, py + t - 21, 44 * Math.max(0, unit.hp / unit.maxHp), 5);
}

export function drawPopups(ctx, popups) {
  for (const pop of popups) {
    const { px, py } = tilePx(pop.x, pop.y);
    const cx = px + VIEW.tile / 2;
    ctx.font = '900 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#ffffff';
    ctx.strokeText(pop.text, cx, py - 14);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, cx, py - 14);
    if (pop.sub) {
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.lineWidth = 4;
      ctx.strokeText(pop.sub, cx, py + 4);
      ctx.fillText(pop.sub, cx, py + 4);
    }
  }
}
