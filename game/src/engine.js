'use strict';

// Match engine: seeded decks, legal moves, card effects and round scoring.
// The delivery rule is the heart of the game: when a road is won, the
// strongest courier on that road makes the delivery and leaves the board,
// so winning big today weakens your road tomorrow.

let state = null;      // current match, null on the title screen
let selected = -1;     // hand index the player has picked, -1 for none
let difficulty = 1;    // 0 Apprentice, 1 Dispatcher, 2 Postmaster
let soundOn = true;
let audioCtx = null;
let matchSerial = 0;   // rematches deal from a fresh deterministic seed

// Small xorshift generator so a seed always deals the same match.
function makeRng(seed) {
  return () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };
}

function shuffledDeck(rng) {
  const deck = DEFS.flatMap((d) => [d.id, d.id]);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function drawCard(s, player) {
  if (s.deck[player].length && s.hand[player].length < 8) {
    s.hand[player].push(s.deck[player].pop());
  }
}

// New match: energy starts at 3 and grows by one a round up to 6, each
// guild opens with six cards (five plus the first round draw), first to
// 20 seals wins, and round 10 settles it on score then remaining power.
function startMatch(seed = 20261217 + matchSerial++) {
  const rng = makeRng(seed);
  state = {
    round: 1,
    score: [0, 0],
    energy: [3, 3],
    hand: [[], []],
    deck: [shuffledDeck(rng), shuffledDeck(rng)],
    board: Array.from({ length: 3 }, () => [[], []]),
    deliveries: [0, 0],
    log: ['The city awaits its first delivery.'],
    over: null,
  };
  for (let p = 0; p < 2; p++) {
    for (let i = 0; i < 6; i++) drawCard(state, p);
  }
  selected = -1;
  render();
}

const lanePower = (units) => units.reduce((sum, c) => sum + c.p, 0);

// Index of the strongest unit; ties keep the earliest deployed.
const strongestIndex = (units) =>
  units.reduce((best, c, i) => (best < 0 || c.p > units[best].p ? i : best), -1);

// Every legal [hand index, road] pair for a player right now.
function legalMoves(s, player) {
  const out = [];
  s.hand[player].forEach((id, h) => {
    if (DEFS[id].cost > s.energy[player]) return;
    s.board.forEach((lane, l) => {
      if (lane[player].length < 3) out.push([h, l]);
    });
  });
  return out;
}

// Deploy hand card h onto road l for player p. Returns false when illegal.
// Sabotage strikes the strongest rival courier on the road (a shield
// absorbs it, zero power destroys). Buff lifts allies already there.
// Draw and energy effects resolve as the courier lands.
function playCard(s, p, h, l) {
  const id = s.hand[p][h];
  const d = DEFS[id];
  const mine = s.board[l][p];
  const theirs = s.board[l][1 - p];
  if (!d || d.cost > s.energy[p] || mine.length >= 3) return false;

  s.hand[p].splice(h, 1);
  s.energy[p] -= d.cost;

  if (d.kind === 'hit' && theirs.length) {
    const i = strongestIndex(theirs);
    if (theirs[i].shield) {
      theirs[i].shield = false;
    } else {
      theirs[i].p -= d.n;
      if (theirs[i].p <= 0) theirs.splice(i, 1);
    }
  }
  if (d.kind === 'buff') mine.forEach((c) => { c.p += d.n; });

  mine.push(makeUnit(id));

  if (d.kind === 'draw') drawCard(s, p);
  if (d.kind === 'energy') s.energy[p] += d.n;
  return true;
}

// End the player's turn: the rival guild answers, then each road compares
// total power. The winner banks the road's seals (plus a delivery bonus
// when the departing courier carries one) and that courier leaves.
function finishTurn() {
  if (!state || state.over !== null) return;
  selected = -1;
  rivalTurn();

  for (let l = 0; l < 3; l++) {
    const lane = state.board[l];
    const diff = lanePower(lane[0]) - lanePower(lane[1]);
    if (!diff) continue;
    const p = diff > 0 ? 0 : 1;
    const courier = lane[p].splice(strongestIndex(lane[p]), 1)[0];
    const d = DEFS[courier.id];
    const points = l + 1 + (d.kind === 'bonus' ? d.n : 0);
    state.score[p] += points;
    state.deliveries[p]++;
    state.log.push(`${p ? 'Rival' : 'You'} delivered ${points} seals via ${ROADS[l]}.`);
  }

  if (Math.max(...state.score) >= 20 || state.round === 10) {
    const diff = state.score[0] - state.score[1]
      || state.board.reduce((v, lane) => v + lanePower(lane[0]) - lanePower(lane[1]), 0);
    state.over = diff > 0 ? 'win' : diff < 0 ? 'loss' : 'draw';
    playTone(diff > 0 ? 660 : 180);
  } else {
    state.round++;
    const energy = Math.min(6, state.round + 2);
    state.energy = [energy, energy];
    drawCard(state, 0);
    drawCard(state, 1);
    playTone(440);
  }
  render();
}

// Tiny synthesized blip, no audio files. Failure is silent by design.
function playTone(freq) {
  if (!soundOn) return;
  try {
    audioCtx ??= new AudioContext();
    audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.7, audioCtx.currentTime + 0.16);
    gain.gain.setValueAtTime(0.07, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.21);
  } catch {
    // Sound is decoration; a blocked AudioContext never stops the match.
  }
}
