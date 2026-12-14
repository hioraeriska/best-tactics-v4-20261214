// HUD: objective banner, turn-order ribbon, hero card, giant forecast,
// telegraphed intent (4 big rows), battle log, eclipse clock, action bar.
import { VIEW, roundRect } from './render-isles.js';
import { eclipseState, sealBurstReady } from './eclipse-clock.js';

const INK = '#3a2410';
const PANEL = '#fff7e8';

export function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = '#b07a3f';
  ctx.lineWidth = 3;
  ctx.stroke();
}

export function drawTopBar(ctx, state) {
  panel(ctx, 12, 8, VIEW.w - 24, 76);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#c63d2a';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillText('SUNSPILL', 28, 42);
  ctx.fillStyle = '#0e7490';
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.fillText('KITEWARDENS', 28, 70);
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.fillText('☀ ' + state.isle.objective, VIEW.w / 2 - 30, 40, 640);
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillStyle = '#6b4a26';
  ctx.fillText(state.isle.name + ' · ROUND ' + state.round + ' · ' + (state.phase === 'hero' ? 'YOUR TURN' : 'CORSAIR TURN') +
    ' · foes left ' + state.units.filter((u) => u.alive && u.team === 'foe').length, VIEW.w / 2 - 30, 68);
  // Turn-order ribbon.
  ctx.textAlign = 'right';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillStyle = '#6b4a26';
  ctx.fillText('ORDER', VIEW.w - 28, 24);
  const order = [...state.units].filter((u) => u.alive)
    .sort((a, b) => (a.team === b.team ? 0 : a.team === 'hero' ? -1 : 1));
  order.forEach((u, i) => {
    const cx = VIEW.w - 34 - i * 27;
    ctx.fillStyle = u.sail;
    ctx.beginPath();
    ctx.arc(cx, 48, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = u.team === 'hero' ? '#0e7490' : '#7e22ce';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(u.short[0], cx, 52.5);
  });
}

export function drawSidePanel(ctx, state, selected, fc, intents, targetUnit) {
  const x = 752;
  const w = VIEW.w - x - 12;
  panel(ctx, x, VIEW.boardY, w, VIEW.tile * 8);
  ctx.textAlign = 'left';
  if (!selected) return;
  ctx.fillStyle = selected.sail;
  ctx.beginPath();
  ctx.moveTo(x + 34, VIEW.boardY + 14);
  ctx.lineTo(x + 52, VIEW.boardY + 40);
  ctx.lineTo(x + 34, VIEW.boardY + 66);
  ctx.lineTo(x + 16, VIEW.boardY + 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c63d2a';
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.fillText(selected.name, x + 64, VIEW.boardY + 44);
  ctx.fillStyle = INK;
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText(selected.role + ' · HP ' + selected.hp + '/' + selected.maxHp +
    ' · AP ' + selected.ap + '/2 · RNG ' + selected.range + ' · MOVE ' + selected.move, x + 64, VIEW.boardY + 70);
  ctx.font = 'bold 17.5px system-ui, sans-serif';
  ctx.fillStyle = '#92400e';
  ctx.fillText('✦ ' + selected.ability + ': ' + selected.abilityText, x + 22, VIEW.boardY + 98, w - 40);

  // Forecast — the hero of the panel.
  const fy = VIEW.boardY + 112;
  ctx.fillStyle = '#fff1cf';
  roundRect(ctx, x + 16, fy, w - 32, 104, 12);
  ctx.fill();
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#92400e';
  ctx.font = '900 20px system-ui, sans-serif';
  ctx.fillText('◎ DAMAGE FORECAST', x + 32, fy + 30);
  if (fc && targetUnit) {
    ctx.fillStyle = INK;
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText(selected.short + ' → ' + targetUnit.name, x + 32, fy + 62, w - 210);
    ctx.textAlign = 'right';
    ctx.fillStyle = fc.hit >= 70 ? '#15803d' : fc.hit >= 45 ? '#b45309' : '#dc2626';
    ctx.font = '900 44px system-ui, sans-serif';
    ctx.fillText(fc.hit + '% HIT', x + w - 30, fy + 64);
    ctx.textAlign = 'left';
    ctx.fillStyle = INK;
    ctx.font = 'bold 17.5px system-ui, sans-serif';
    ctx.fillText('damage ' + fc.lo + '–' + fc.hi + ' · target HP ' + targetUnit.hp +
      (fc.lethal ? ' · LETHAL!' : '') + (fc.notes.length ? ' · ' + fc.notes.join(' · ') : ''),
      x + 32, fy + 92, w - 56);
  } else {
    ctx.fillStyle = INK;
    ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.fillText('Pick a foe in the amber ring to preview the shot.', x + 32, fy + 64, w - 56);
  }

  // Enemy intent — 4 big rows, then a summary line.
  let iy = fy + 132;
  ctx.fillStyle = '#7e22ce';
  ctx.font = '900 20px system-ui, sans-serif';
  ctx.fillText('👁 ENEMY INTENT — next turn, telegraphed', x + 22, iy);
  iy += 12;
  intents.slice(0, 4).forEach((intent) => {
    iy += 40;
    ctx.fillStyle = intent.verb === 'SHOOT' || intent.verb === 'STRIKE' ? '#fce7f3' : '#e0f2fe';
    roundRect(ctx, x + 16, iy - 29, w - 32, 36, 8);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = 'bold 19px system-ui, sans-serif';
    const label = intent.verb === 'TRAPPED'
      ? '🪁 ' + intent.foe.name + ': GALE-TRAPPED — loses its turn'
      : (intent.verb === 'ADVANCE' ? '➤ ' : '⚔ ') + intent.foe.name + ': ' + intent.verb +
        (intent.target ? ' → ' + intent.target.short : '') +
        (intent.hit ? ' ' + intent.hit + '%' : '');
    ctx.fillText(label, x + 30, iy - 4, w - 56);
  });
  if (intents.length > 4) {
    iy += 34;
    ctx.fillStyle = '#6b4a26';
    ctx.font = 'bold 16.5px system-ui, sans-serif';
    ctx.fillText('+ ' + (intents.length - 4) + ' more corsairs advancing…', x + 22, iy);
  }

  // Battle log.
  iy += 36;
  ctx.fillStyle = '#92400e';
  ctx.font = '900 18px system-ui, sans-serif';
  ctx.fillText('📜 BATTLE LOG', x + 22, iy);
  ctx.fillStyle = INK;
  ctx.font = '16.5px system-ui, sans-serif';
  state.log.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, x + 22, iy + 24 + i * 21, w - 40);
  });
}

export const BUTTONS = [
  { id: 'move', label: '➤ MOVE', hint: '1 AP' },
  { id: 'attack', label: '⚔ ATTACK', hint: '1 AP' },
  { id: 'ability', label: '✦ ABILITY', hint: '1 AP' },
  { id: 'burst', label: '☀ SEAL BURST', hint: 'B' },
  { id: 'end', label: '⏭ END TURN', hint: 'E' },
  { id: 'chart', label: '🗺 ISLE CHART', hint: 'C' },
];

export function buttonRect(i) {
  const col = i % 3;
  const row = Math.floor(i / 3);
  return { x: 16 + col * 244, y: 632 + row * 76, w: 232, h: 64 };
}

export function drawBottomBar(ctx, state, mode) {
  BUTTONS.forEach((btn, i) => {
    const r = buttonRect(i);
    const active = mode === btn.id || (btn.id === 'burst' && sealBurstReady(state));
    ctx.fillStyle = active ? '#0e7490' : PANEL;
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = active ? '#f59e0b' : '#b07a3f';
    ctx.lineWidth = active ? 4 : 3;
    ctx.stroke();
    ctx.fillStyle = active ? '#ffffff' : INK;
    ctx.font = '900 21px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(btn.label, r.x + 18, r.y + 40);
    ctx.textAlign = 'right';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(btn.hint, r.x + r.w - 14, r.y + 40);
  });

  // Eclipse clock + seal charge.
  const x = 752;
  const w = VIEW.w - x - 12;
  panel(ctx, x, 632, w, 140);
  const eclipse = eclipseState(state.round, state.sealCharge, state.isle.sealGoal);
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.fillText('🌑 ECLIPSE CLOCK', x + 22, 668);
  ctx.textAlign = 'right';
  ctx.fillStyle = eclipse.surgeRound && !eclipse.sealLit ? '#dc2626' : '#15803d';
  ctx.font = '900 20px system-ui, sans-serif';
  ctx.fillText(eclipse.label, x + w - 20, 668, w - 300);
  for (let i = 1; i <= 6; i++) {
    const cx = x + 44 + (i - 1) * 56;
    const isSurge = i % 3 === 0;
    const passed = ((state.round - 1) % 6) + 1 >= i;
    ctx.fillStyle = isSurge ? '#db2777' : passed ? '#312e81' : '#fbbf24';
    ctx.beginPath();
    ctx.arc(cx, 714, 23, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 19px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isSurge ? '!' : String(i), cx, 721);
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = '900 21px system-ui, sans-serif';
  ctx.fillText('☀ SEAL ' + state.sealCharge + '/' + state.isle.sealGoal, x + 392, 700);
  for (let i = 0; i < state.isle.sealGoal; i++) {
    ctx.fillStyle = i < state.sealCharge ? '#f59e0b' : '#e7ddc8';
    ctx.beginPath();
    ctx.arc(x + 400 + i * 44, 732, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b07a3f';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  ctx.fillStyle = '#6b4a26';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('Tab crew · arrows cursor · Enter act · E end turn', x + 22, 758);
}

export function drawChart(ctx, state) {
  panel(ctx, 60, 110, VIEW.w - 120, 500);
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = '900 36px system-ui, sans-serif';
  ctx.fillText('🗺 CAMPAIGN CHART — three isles to dawn', VIEW.w / 2, 166);
  const nodes = [
    ['1 · First Light Isle', 'Rout the corsairs', '#7ec850'],
    ['2 · Gale-Trap Shoals', 'Trap raiders in the wind', '#2ec4a6'],
    ['3 · Eclipse Throne', 'Defeat the Umbra Admiral', '#9b7bff'],
  ];
  ctx.strokeStyle = '#b07a3f';
  ctx.lineWidth = 5;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(280, 330);
  ctx.quadraticCurveTo(640, 230, 1000, 330);
  ctx.stroke();
  ctx.setLineDash([]);
  nodes.forEach(([name, sub, color], i) => {
    const cx = 280 + i * 360;
    const cy = i === 1 ? 272 : 330;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 128, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a34';
    ctx.beginPath();
    ctx.moveTo(cx - 80, cy + 34);
    ctx.lineTo(cx + 80, cy + 34);
    ctx.lineTo(cx, cy + 104);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = i === state.isleIndex ? '#c63d2a' : INK;
    ctx.font = '900 23px system-ui, sans-serif';
    ctx.fillText(name + (i === state.isleIndex ? '  ◀ YOU' : ''), cx, cy + 140);
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillStyle = '#6b4a26';
    ctx.fillText(sub, cx, cy + 168);
  });
  ctx.fillStyle = INK;
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText('Crew: ' + state.units.filter((u) => u.team === 'hero')
    .map((u) => u.name + ' (' + u.role + ', HP ' + u.hp + ')').join(' · '), VIEW.w / 2, 576, VIEW.w - 220);
}
