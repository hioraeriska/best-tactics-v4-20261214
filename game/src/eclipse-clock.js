// The eclipse clock and the sun-seal: the two timers every screenshot shows.
// Surge every 3rd round: corsairs hit +2 unless a lit seal pushes it back.

export function eclipseState(round, sealCharge, sealGoal) {
  const surgeRound = round % 3 === 0;
  const sealLit = sealCharge >= sealGoal;
  return {
    surgeRound,
    sealLit,
    foeBonus: surgeRound && !sealLit ? 2 : 0,
    label: sealLit ? 'Sun-Seal lit — eclipse pushed back!'
      : surgeRound ? 'SURGE NOW — foes +2 damage!'
      : 'Surge in ' + (3 - (round % 3)) + (3 - (round % 3) === 1 ? ' round' : ' rounds'),
  };
}

// Standing a hero on a seal tile charges it; a full seal can BURST:
// heal every ally in 3 tiles and grant +1 range for the turn (combo).
export function chargeSealFromBoard(state) {
  const onSeal = state.units.some((u) => u.alive && u.team === 'hero' &&
    state.isle.rows[u.y][u.x] === 'S');
  if (onSeal && state.sealCharge < state.isle.sealGoal) {
    state.sealCharge += 1;
    state.log.unshift('Sun-Seal charging ' + state.sealCharge + '/' + state.isle.sealGoal + '.');
    return true;
  }
  return false;
}

export function sealBurstReady(state) {
  return state.sealCharge >= state.isle.sealGoal;
}
