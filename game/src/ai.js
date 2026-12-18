'use strict';

// Rival guild AI: a beam search over legal deployment sequences.
// Difficulty sets the beam width (Apprentice 1, Dispatcher 4,
// Postmaster 18) and how much of the position evaluation it reads,
// so higher levels plan combinations instead of single cards.

function evaluatePosition(s, p, level) {
  let value = 0;
  for (let l = 0; l < 3; l++) {
    const mine = s.board[l][p];
    const theirs = s.board[l][1 - p];
    const diff = lanePower(mine) - lanePower(theirs);
    const seals = l + 1;
    let bonus = 0;
    if (diff > 0 && mine.length) {
      const courier = DEFS[mine[strongestIndex(mine)].id];
      bonus = courier.kind === 'bonus' ? courier.n : 0;
    }
    value += seals * (diff > 0 ? 3 : diff < 0 ? -3 : 0)
      + Math.max(-8, Math.min(8, diff)) * 0.32
      + bonus * 2;
    if (level > 0) {
      // Power that survives the delivery matters next round.
      value += (lanePower(mine) - (mine.length ? mine[strongestIndex(mine)].p : 0)) * 0.19;
      if (s.score[p] + seals + bonus >= 20 && diff > 0) value += 4;
      if (s.score[1 - p] + seals >= 20 && diff < 0) value -= 5;
    }
  }
  return value + s.hand[p].length * 0.22 + s.energy[p] * 0.12;
}

// Search the rival's whole turn, then replay the best sequence found on
// the real state so the log narrates each deployment.
function rivalTurn() {
  const width = difficulty === 2 ? 18 : difficulty === 1 ? 4 : 1;
  let beam = [{ s: structuredClone(state), path: [], v: evaluatePosition(state, 1, difficulty) }];
  let best = beam[0];

  for (let depth = 0; depth < 8; depth++) {
    const next = [];
    for (const node of beam) {
      for (const move of legalMoves(node.s, 1)) {
        const s = structuredClone(node.s);
        playCard(s, 1, move[0], move[1]);
        const item = { s, path: [...node.path, move], v: evaluatePosition(s, 1, difficulty) };
        next.push(item);
        if (item.v > best.v + 0.00001) best = item;
      }
    }
    if (!next.length) break;
    next.sort((a, b) => b.v - a.v);
    beam = next.slice(0, width);
  }

  for (const [h, l] of best.path) {
    const name = DEFS[state.hand[1][h]].name;
    playCard(state, 1, h, l);
    state.log.push(`Rival deployed ${name} to ${ROADS[l]}.`);
  }
}
