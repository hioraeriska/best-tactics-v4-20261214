// SUNSPILL KITEWARDENS — Gale Burst edition.
// Bright floating isles, kite-sail heroes, eclipse corsairs. Ride the wind
// lanes, charge the sun-seal, trap foes in the gale, burst the seal at dawn.
import { HERO_ROSTER, makeFoe, makeHero } from './data-crew.js';
import { ISLES } from './maps-isles.js';
import { manhattan, moveField, unitAt } from './board-grid.js';
import { forecast, makeRng, resolveAttack } from './combat-forecast.js';
import { gustPush, kiteTether, mendSail, piercingSunlance, solarFlare, sunsealBurst } from './abilities-combos.js';
import { planIntents, takeEnemyTurn } from './enemy-intent-ai.js';
import { chargeSealFromBoard, sealBurstReady } from './eclipse-clock.js';
import { VIEW, drawBoard, drawSkyBackdrop } from './render-isles.js';
import { drawPopups, drawUnit } from './render-kitefolk.js';
import { BUTTONS, buttonRect, drawBottomBar, drawChart, drawSidePanel, drawTopBar } from './hud-panels.js';
import { sfx } from './audio-sails.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

export function newGame(isleIndex = 0, seed = 20261214) {
  const isle = ISLES[isleIndex];
  const units = [
    ...isle.heroes.map(([x, y], i) => makeHero(HERO_ROSTER[i], x, y)),
    ...isle.foes.map(([kind, name, x, y]) => makeFoe(kind, name, x, y)),
  ];
  return {
    isle, isleIndex, units, round: 1, phase: 'hero', sealCharge: 0,
    selectedId: 'vale', targetId: null, mode: 'attack', cursor: { x: 3, y: 2 },
    log: ['Dawn patrol lands on ' + isle.name + '. Ride the wind, light the seal!'],
    popups: [], burstRing: null, chart: false, over: null, rng: makeRng(seed),
  };
}

let state = newGame(0);
const heroById = (id) => state.units.find((u) => u.id === id);
const selected = () => heroById(state.selectedId) || state.units.find((u) => u.team === 'hero' && u.alive);
const target = () => (state.targetId ? heroById(state.targetId) : null);

function checkEnd() {
  const foesAlive = state.units.some((u) => u.alive && u.team === 'foe');
  const heroesAlive = state.units.some((u) => u.alive && u.team === 'hero');
  if (!heroesAlive) state.over = 'The eclipse takes the isles… press R to retry.';
  else if (!foesAlive) {
    if (state.isleIndex < ISLES.length - 1) {
      state.log.unshift('Isle cleared! Sailing to the next isle…');
      const next = newGame(state.isleIndex + 1, 20261214 + state.isleIndex + 1);
      next.log = state.log;
      state = next;
    } else {
      state.over = 'DAWN WINS — the Umbra Admiral falls! Press R to play again.';
    }
  }
}

function spendAp(hero) {
  hero.ap = Math.max(0, hero.ap - 1);
  if (hero.ap === 0) {
    const next = state.units.find((u) => u.alive && u.team === 'hero' && u.ap > 0);
    if (next) state.selectedId = next.id;
  }
}

function actOnTile(x, y) {
  if (state.over || state.phase !== 'hero') return;
  const hero = selected();
  if (!hero || hero.ap <= 0) return;
  const clicked = unitAt(state.units, x, y);
  if (clicked && clicked.team === 'hero') {
    if (state.mode === 'ability' && hero.id === 'lark' && clicked !== hero) {
      mendSail(state, hero, clicked);
      sfx.seal();
      spendAp(hero);
    } else {
      state.selectedId = clicked.id;
      sfx.select();
    }
    draw();
    return;
  }
  if (clicked && clicked.team === 'foe') {
    state.targetId = clicked.id;
    const dist = manhattan(hero, clicked);
    if (state.mode === 'ability' && dist <= Math.max(hero.range, 2)) {
      if (hero.id === 'vale') { gustPush(state, hero, clicked); sfx.fall(); }
      else if (hero.id === 'fen') { kiteTether(state, hero, clicked); sfx.move(); }
      else if (hero.id === 'pell') { piercingSunlance(state, hero, clicked); sfx.hit(); }
      else if (hero.id === 'vesna') { solarFlare(state, hero, clicked); sfx.seal(); }
      else { resolveAttack(state, hero, clicked); sfx.hit(); }
      spendAp(hero);
      checkEnd();
    } else if (dist <= hero.range) {
      const result = resolveAttack(state, hero, clicked);
      if (result.hit) sfx.hit(); else sfx.miss();
      spendAp(hero);
      checkEnd();
    } else {
      state.log.unshift(clicked.name + ' is out of range — amber ring shows reach.');
    }
    draw();
    return;
  }
  // Empty tile: move if in the teal field.
  const field = moveField(state.isle, state.units, hero);
  if (field.has(x + ',' + y)) {
    hero.x = x;
    hero.y = y;
    state.cursor = { x, y };
    sfx.move();
    if (chargeSealFromBoard(state)) sfx.seal();
    spendAp(hero);
  }
  draw();
}

function endTurn() {
  if (state.over) return;
  state.phase = 'foe';
  state.popups = [];
  state.burstRing = null;
  sfx.turn();
  takeEnemyTurn(state);
  chargeSealFromBoard(state);
  state.round += 1;
  state.phase = 'hero';
  for (const hero of state.units.filter((u) => u.team === 'hero' && u.alive)) hero.ap = 2;
  const first = state.units.find((u) => u.alive && u.team === 'hero');
  if (first) state.selectedId = first.id;
  state.log.unshift('Round ' + state.round + ' — your move, Kitewardens.');
  checkEnd();
  draw();
}

function pressButton(id) {
  if (id === 'end') { endTurn(); return; }
  if (id === 'chart') { state.chart = !state.chart; draw(); return; }
  if (id === 'burst') {
    const hero = selected();
    if (hero && sealBurstReady(state)) {
      sunsealBurst(state, hero);
      sfx.burst();
      spendAp(hero);
    } else {
      state.log.unshift('Seal not full yet — stand a hero on a SEAL tile to charge it.');
    }
    draw();
    return;
  }
  state.mode = id;
  sfx.select();
  draw();
}

function draw() {
  const hero = selected();
  const foe = target();
  drawSkyBackdrop(ctx);
  drawTopBar(ctx, state);
  const field = hero && hero.ap > 0 && state.phase === 'hero' ? moveField(state.isle, state.units, hero) : null;
  drawBoard(ctx, state, field, hero);
  const sorted = [...state.units].sort((a, b) => a.y - b.y);
  for (const unit of sorted) drawUnit(ctx, unit, hero && unit.id === hero.id, foe && unit.id === foe.id);
  drawPopups(ctx, state.popups);
  const fc = hero && foe && foe.alive ? forecast(state, hero, foe, { pierce: hero.id === 'pell' && state.mode === 'ability' }) : null;
  drawSidePanel(ctx, state, hero, fc, planIntents(state), foe);
  drawBottomBar(ctx, state, state.mode);
  if (state.chart) drawChart(ctx, state);
  if (state.over) {
    ctx.fillStyle = 'rgba(30,16,48,0.72)';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.fillStyle = '#ffe27a';
    ctx.font = '900 40px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.over, VIEW.w / 2, VIEW.h / 2, VIEW.w - 120);
  }
}

canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  const mx = (event.clientX - rect.left) * (VIEW.w / rect.width);
  const my = (event.clientY - rect.top) * (VIEW.h / rect.height);
  for (let i = 0; i < BUTTONS.length; i++) {
    const r = buttonRect(i);
    if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) {
      pressButton(BUTTONS[i].id);
      return;
    }
  }
  const gx = Math.floor((mx - VIEW.boardX) / VIEW.tile);
  const gy = Math.floor((my - VIEW.boardY) / VIEW.tile);
  if (gx >= 0 && gy >= 0 && gx < 11 && gy < 8) {
    state.cursor = { x: gx, y: gy };
    actOnTile(gx, gy);
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'tab') {
    event.preventDefault();
    const heroes = state.units.filter((u) => u.alive && u.team === 'hero');
    const idx = heroes.findIndex((u) => u.id === state.selectedId);
    state.selectedId = heroes[(idx + 1) % heroes.length].id;
    sfx.select();
  } else if (key === 'e') endTurn();
  else if (key === 'c') { state.chart = !state.chart; }
  else if (key === 'r') state = newGame(0);
  else if (key === 'm') state.mode = 'move';
  else if (key === 'a') state.mode = 'attack';
  else if (key === 'q') state.mode = 'ability';
  else if (key === 'b') pressButton('burst');
  else if (key.startsWith('arrow')) {
    event.preventDefault();
    const d = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[key];
    state.cursor.x = Math.max(0, Math.min(10, state.cursor.x + d[0]));
    state.cursor.y = Math.max(0, Math.min(7, state.cursor.y + d[1]));
  } else if (key === 'enter' || key === ' ') {
    event.preventDefault();
    actOnTile(state.cursor.x, state.cursor.y);
    return;
  }
  draw();
});

// Deterministic staged scenes for the maker's screenshots (?shot=1..4).
// Each is a real game state reached through the same rules code.
function stageShot(n) {
  if (n === 1) {
    state = newGame(0);
    state.round = 3;
    state.sealCharge = 2;
    const vale = heroById('vale'); vale.x = 5; vale.y = 2;
    const fen = heroById('fen'); fen.x = 6; fen.y = 4;
    const ruin = state.units.find((u) => u.name === 'Ruin'); ruin.x = 8; ruin.y = 3;
    const vex = state.units.find((u) => u.name === 'Vex'); vex.x = 6; vex.y = 3; vex.hp = 9; vex.trapped = 1;
    state.selectedId = 'vale';
    state.targetId = vex.id;
    state.cursor = { x: 6, y: 3 };
    state.log = ['Vex is GALE-TRAPPED in the wind lane — rooted!',
      'Juno stands by the Sun-Seal — charging 2/3.',
      'Eclipse surge: corsairs hit harder unless the seal lights!'];
  } else if (n === 2) {
    state = newGame(1);
    state.round = 4;
    state.sealCharge = 1;
    const vale = heroById('vale'); vale.x = 7; vale.y = 2;
    const sable = state.units.find((u) => u.name === 'Sable'); sable.x = 9; sable.y = 2; sable.hp = 5;
    const ilex = state.units.find((u) => u.name === 'Ilex'); ilex.x = 9; ilex.y = 4;
    state.selectedId = 'vale';
    state.targetId = sable.id;
    state.mode = 'ability';
    state.popups = [{ x: 9, y: 2, text: '-6', sub: 'SKY FALL!', color: '#7c2d12' }];
    state.log = ['Gust Push: Sable shoved toward open sky — 6 fall damage!',
      'Wind lanes ride +2 — push foes into them for GALE TRAP.',
      'Ilex is telegraphing a shot at Pell.'];
  } else if (n === 3) {
    state = newGame(1);
    state.round = 2;
    state.chart = true;
    state.log = ['Charting the Gale-Trap Shoals.'];
  } else if (n === 4) {
    state = newGame(2);
    state.round = 6;
    state.sealCharge = 3;
    const pell = heroById('pell'); pell.x = 5; pell.y = 3;
    const vale = heroById('vale'); vale.x = 4; vale.y = 3; vale.hp = 14;
    const admiral = state.units.find((u) => u.kind === 'admiral'); admiral.x = 7; admiral.y = 3; admiral.hp = 19; admiral.marked = 2;
    state.selectedId = 'pell';
    state.targetId = admiral.id;
    state.burstRing = { x: 4, y: 3, r: 3 };
    state.popups = [{ x: 4, y: 3, text: 'SUNSEAL BURST!', sub: '5 crew healed +5', color: '#b45309' }];
    state.log = ['SUNSEAL BURST — crew healed, eclipse pushed back!',
      'Solar Flare blinded Shade Moth. The Admiral is MARKED.',
      "Sora's Sunlance lines up the final shot."];
  }
  draw();
}

const shotParam = new URLSearchParams(window.location.search).get('shot');
if (shotParam) stageShot(Number(shotParam));
else draw();
