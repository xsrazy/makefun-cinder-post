'use strict';

// CINDER POST: The Last Delivery
// Card catalogue: four suits, twelve original couriers, procedural SVG art.
// Every deck holds two copies of each card. Cost sits top left on the card
// face, power top right, and each suit carries its own colour and mark so
// cards stay readable at thumbnail size.

const SUITS = ['Signal', 'Brass', 'Ember', 'Gale'];
const SUIT_COLORS = ['#a7b9f4', '#d9ad65', '#f07b60', '#55d8c0'];
const SUIT_MARKS = ['✦', '◆', '▲', '●'];

// [name, cost, power, suit, effect text, effect kind, effect size]
const CARD_ROWS = [
  ['Lantern Scout', 1, 2, 0, 'Draw 1', 'draw', 1],
  ['Wire Whisper', 2, 3, 0, 'Sabotage 1', 'hit', 1],
  ['Beacon Keeper', 3, 5, 0, 'Allies +1', 'buff', 1],
  ['Brass Beetle', 1, 3, 1, 'Reliable', 'none', 0],
  ['Iron Porter', 2, 4, 1, 'Shield', 'shield', 1],
  ['Foundry Giant', 4, 8, 1, 'Shield', 'shield', 1],
  ['Spark Runner', 1, 2, 2, 'Sabotage 1', 'hit', 1],
  ['Ash Hound', 2, 4, 2, 'Sabotage 2', 'hit', 2],
  ['Furnace Jack', 3, 6, 2, 'Sabotage 3', 'hit', 3],
  ['Paper Wing', 1, 1, 3, 'Refund 1 energy', 'energy', 1],
  ['Storm Courier', 2, 3, 3, 'Delivery +1', 'bonus', 1],
  ['Sky Manta', 4, 7, 3, 'Delivery +2', 'bonus', 2],
];

const DEFS = CARD_ROWS.map(([name, cost, power, suit, desc, kind, n], id) =>
  ({ name, cost, power, suit, desc, kind, n, id }));

// The three delivery roads. Winning a road scores its number in seals:
// Low Canal 1, Clockwork 2, Skybridge 3.
const ROADS = ['LOW CANAL', 'CLOCKWORK', 'SKYBRIDGE'];

// One hand-drawn SVG glyph per courier, stroked in the suit colour.
const ART_SHAPES = [
  '<path d="M25 18h30l8 42H17z"/><path d="M30 18v-7h20v7M28 30h24v20H28z"/><path d="M40 32v16"/>',
  '<path d="M12 55L30 20l15 25 18-32 6 42z"/><circle cx="30" cy="20" r="5"/>',
  '<path d="M32 60l4-36h8l4 36zM22 60h36M40 8v12M15 20l12 8M65 20l-12 8"/><circle cx="40" cy="22" r="9"/>',
  '<ellipse cx="40" cy="37" rx="18" ry="23"/><path d="M40 14v46M22 26L9 17M22 38H7M22 48L9 58M58 26l13-9M58 38h15M58 48l13 10"/>',
  '<path d="M20 18h40v35L40 66 20 53zM30 28h20v18H30z"/>',
  '<path d="M13 28h54v30H13zM24 12h32v16M22 58v10M58 58v10"/><circle cx="31" cy="40" r="5"/><circle cx="49" cy="40" r="5"/>',
  '<path d="M45 6L17 40h22l-4 28 28-39H42z"/>',
  '<path d="M9 48l12-27 15 12 17-15 18 30-14 13H24z"/><circle cx="29" cy="44" r="3"/><circle cx="51" cy="44" r="3"/>',
  '<path d="M16 60V31h48v29zM26 31V13h28v18M28 49h24"/><path d="M40 8l8 12-8 7-8-7z"/>',
  '<path d="M6 20l68 14-45 28 5-22zM34 40l40-6"/>',
  '<path d="M8 42l32-26 32 26-32 16zM40 16v42M17 42h46"/>',
  '<path d="M4 23l36 12 36-12-16 30-20 13-20-13zM40 35v31"/>',
];

function cardArt(id) {
  return '<svg viewBox="0 0 80 74" aria-hidden="true">'
    + '<circle cx="40" cy="37" r="32" fill="none" stroke="currentColor" opacity=".25" stroke-dasharray="2 5"/>'
    + '<g fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="2.5" '
    + 'stroke-linejoin="round" stroke-linecap="round">'
    + ART_SHAPES[id]
    + '</g></svg>';
}

// A fresh unit on the board: current power plus a shield flag for shield cards.
function makeUnit(id) {
  const d = DEFS[id];
  return { id, p: d.power, shield: d.kind === 'shield' };
}

// Render one card face. extra adds CSS classes, attr adds HTML attributes.
function cardHtml(unit, extra = '', attr = '') {
  const d = DEFS[unit.id];
  const colour = SUIT_COLORS[d.suit];
  const effect = d.kind === 'shield' && !unit.shield ? 'Shield spent' : d.desc;
  return `<div class="card ${extra}" ${attr} style="--s:${colour};color:${colour}" `
    + `title="${d.name}: ${d.desc}">`
    + `<span class="cost">${d.cost}</span><span class="power">${unit.p}</span>`
    + cardArt(unit.id)
    + `<strong>${d.name}</strong>`
    + `<span class="suit">${SUIT_MARKS[d.suit]} ${SUITS[d.suit].toUpperCase()}</span>`
    + `<span class="effect">${effect}</span></div>`;
}
