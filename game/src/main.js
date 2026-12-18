'use strict';

// Input and boot: mouse clicks plus full keyboard play (1-8 pick a card,
// Q/W/E deploy it to a road, Space ends the turn, Escape cancels).
// The ?shot=1..4 fixtures stage deterministic screens for screenshots:
// 1 title, 2 a full mid-match table, 3 victory, 4 defeat.

function chooseCard(i) {
  if (!state || state.over || i >= state.hand[0].length) return;
  selected = selected === i ? -1 : i;
  render();
}

function deployTo(lane) {
  if (!state || state.over || selected < 0) return;
  const name = DEFS[state.hand[0][selected]].name;
  if (playCard(state, 0, selected, lane)) {
    state.log.push(`You deployed ${name} to ${ROADS[lane]}.`);
    selected = -1;
    playTone(520);
    render();
  }
}

window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'SELECT' || e.target.tagName === 'BUTTON') return;
  if (!state) {
    if (e.key === 'Enter') document.querySelector('#start').click();
    return;
  }
  if (state.over) return;
  if (/^[1-8]$/.test(e.key)) chooseCard(Number(e.key) - 1);
  const lane = ['q', 'w', 'e'].indexOf(e.key.toLowerCase());
  if (lane >= 0) deployTo(lane);
  if (e.code === 'Space') {
    e.preventDefault();
    finishTurn();
  }
  if (e.key === 'Escape') {
    selected = -1;
    render();
  }
});

// Staged table for screenshots and quick visual checks. Hands, board and
// score are fixed; decks keep the remaining copies so counts stay honest.
function demoFixture(n) {
  startMatch(771);
  state.round = 5;
  state.score = [11, 10];
  state.energy = [4, 5];
  state.hand = [[1, 4, 8, 9, 10, 11], [0, 2, 3, 5, 7]];
  state.board = [
    [[makeUnit(3), makeUnit(0)], [makeUnit(4)]],
    [[makeUnit(4)], [makeUnit(8), makeUnit(9)]],
    [[makeUnit(10), makeUnit(6)], [makeUnit(11)]],
  ];
  for (let p = 0; p < 2; p++) {
    const remaining = DEFS.flatMap((d) => [d.id, d.id]);
    const used = [...state.hand[p], ...state.board.flatMap((lane) => lane[p].map((c) => c.id))];
    for (const id of used) remaining.splice(remaining.indexOf(id), 1);
    state.deck[p] = remaining.slice(0, 8);
  }
  state.log = [
    'Clockwork is under rival control: sabotage can turn the tide.',
    'Select a courier and choose a highlighted road.',
  ];
  selected = 2;
  if (n >= 3) {
    state.round = 8;
    state.score = n === 3 ? [22, 16] : [15, 21];
    state.deliveries = n === 3 ? [12, 9] : [8, 11];
    state.over = n === 3 ? 'win' : 'loss';
    selected = -1;
  }
  render();
}

const shot = Number(new URLSearchParams(location.search).get('shot')) || 0;
if (shot >= 2 && shot <= 4) demoFixture(shot);
else showTitle();
