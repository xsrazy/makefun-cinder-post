'use strict';

// Screens: the title page with its ash-city skyline and showcase cards,
// the live dispatch table (rival hand face down above, three roads in the
// middle, your open hand below), and the win / loss report overlay.

const app = document.querySelector('#app');

// Procedural skyline for the title hero: towers, two skybridges, paper
// wings over a cinder sun. Pure inline SVG, no image files.
function skylineSvg() {
  const towers = Array.from({ length: 14 }, (_, i) => {
    const x = i * 46;
    const h = 90 + ((i * 73) % 210);
    return `<path d="M${x} 480V${430 - h}h38v${h + 50}z"/>`
      + `<path d="M${x + 9} ${440 - h}v${h - 10}M${x + 24} ${440 - h}v${h - 10}"/>`;
  }).join('');
  return '<svg viewBox="0 0 600 540">'
    + '<defs><linearGradient id="sky" x2="0" y2="1">'
    + '<stop stop-color="#243c4b"/><stop offset="1" stop-color="#a66b4e"/>'
    + '</linearGradient></defs>'
    + '<rect width="600" height="540" fill="url(#sky)"/>'
    + '<circle cx="300" cy="180" r="115" fill="#e6ad67" opacity=".8"/>'
    + `<g fill="#172733" stroke="#d9ad65" stroke-opacity=".35">${towers}`
    + '<path d="M0 380L600 270v25L0 405z"/><path d="M0 420L600 365v18L0 440z"/></g>'
    + '<g fill="#55d8c0" opacity=".8">'
    + '<path d="M70 115l80 15-52 32 8-25z"/><path d="M420 90l90 18-60 35 10-28z"/></g>'
    + '<text x="300" y="500" text-anchor="middle" fill="#d9ad65" font-size="13" '
    + 'letter-spacing="5">THE CITY STILL BREATHES</text></svg>';
}

function showTitle() {
  state = null;
  app.innerHTML = `
    <div class="top">
      <span class="eyebrow">THE ASH AGE / DISPATCH 07</span>
      <span>OFFLINE • SOLO STRATEGY</span>
    </div>
    <section class="titlepage">
      <div>
        <div class="eyebrow">A TACTICAL CARD GAME</div>
        <h1>CINDER<br>POST</h1>
        <h2>THE LAST DELIVERY</h2>
        <p>Three roads. One dying city. Make every delivery count. Deploy your
        couriers, outwit the rival guild, and claim twenty delivery seals.</p>
        <div class="controls">
          <select id="difficulty">
            <option>Apprentice</option>
            <option selected>Dispatcher</option>
            <option>Postmaster</option>
          </select>
          <button class="primary" id="start">Begin dispatch →</button>
        </div>
        <p class="notice" style="font-size:12px;margin-top:20px">
          1–8 select card · Q/W/E deploy · Space end turn</p>
      </div>
      <div class="hero">
        ${skylineSvg()}
        <div class="showcase">${[5, 8, 11].map((id) => cardHtml(makeUnit(id))).join('')}</div>
      </div>
    </section>`;
  document.querySelector('#start').onclick = () => {
    difficulty = document.querySelector('#difficulty').selectedIndex;
    startMatch();
  };
}

// One side of a road: deployed couriers plus dashed empty slots up to three.
function slotsHtml(units) {
  return units.map((c) => cardHtml(c)).join('')
    + '<div class="empty">+</div>'.repeat(3 - units.length);
}

function laneHtml(s, l) {
  const lane = s.board[l];
  const mine = lanePower(lane[0]);
  const theirs = lanePower(lane[1]);
  const valid = selected >= 0
    && legalMoves(s, 0).some((m) => m[0] === selected && m[1] === l);
  const verdict = mine > theirs ? 'YOU LEAD' : mine < theirs ? 'RIVAL LEADS' : 'CONTESTED';
  return `
    <div class="lane ${valid ? 'valid' : ''}" data-lane="${l}"
         style="--s:${SUIT_COLORS[[3, 1, 2][l]]}">
      <div class="lanehead"><span>${'QWE'[l]} / ${ROADS[l]}</span><b>${l + 1} ◆</b></div>
      <div class="slots">${slotsHtml(lane[1])}</div>
      <div class="balance">
        <b class="rival">${theirs}</b><span>${verdict}</span><b class="you">${mine}</b>
      </div>
      <div class="slots">${slotsHtml(lane[0])}</div>
    </div>`;
}

function resultOverlay(s) {
  if (!s.over) return '';
  const heading = s.over === 'win' ? 'City saved.'
    : s.over === 'loss' ? 'Route lost.' : 'Dead heat.';
  const flavour = s.over === 'win' ? 'Your guild carried the city through the ash.'
    : s.over === 'loss' ? 'The rival guild secured the final dispatch.'
      : 'Neither guild could break the tie.';
  return `
    <div class="overlay"><div class="result">
      <div class="eyebrow">DISPATCH REPORT / ROUND ${s.round}</div>
      <h1 class="${s.over === 'win' ? 'you' : s.over === 'loss' ? 'rival' : ''}">${heading}</h1>
      <div class="finalscore">
        <span class="you">${s.score[0]}</span> : <span class="rival">${s.score[1]}</span>
      </div>
      <p>${flavour}<br>${s.deliveries[0]} deliveries made by your guild.</p>
      <button class="primary" id="rematch">Rematch →</button>
      <button id="home">Title screen</button>
    </div></div>`;
}

function render() {
  const s = state;
  if (!s) return showTitle();

  const rivalBacks = s.hand[1].map(() => '<div class="back">✦</div>').join('');
  const myHand = s.hand[0].map((id, i) => cardHtml(
    makeUnit(id),
    `playable ${i === selected ? 'selected' : ''} ${DEFS[id].cost > s.energy[0] ? 'dim' : ''}`,
    `data-hand="${i}" role="button" tabindex="0"`,
  )).join('');

  app.innerHTML = `
    <header class="top">
      <div>
        <div class="eyebrow">CINDER POST / LIVE DISPATCH</div>
        <div class="brand">The Last Delivery</div>
      </div>
      <div class="score">
        <div class="you">YOU <b>${s.score[0]}</b></div>
        <div class="muted">TARGET 20<br>ROUND ${s.round}/10</div>
        <div class="rival"><b>${s.score[1]}</b> RIVAL</div>
      </div>
      <div class="controls">
        <button id="sound">${soundOn ? 'Sound on' : 'Sound off'}</button>
        <button id="menu">Menu</button>
      </div>
    </header>
    <div class="handlabel rival">RIVAL GUILD • ${s.hand[1].length} CARDS • DECK ${s.deck[1].length}</div>
    <div class="hand enemyhand">${rivalBacks}</div>
    <section class="lanes">${s.board.map((_, l) => laneHtml(s, l)).join('')}</section>
    <div class="handlabel you">YOUR HAND • SELECT A CARD, THEN A ROAD • DECK ${s.deck[0].length}</div>
    <div class="hand">${myHand}</div>
    <footer class="bottom">
      <div>
        <div class="energy">⚡ ${s.energy[0]} ENERGY</div>
        <small>1–8 select · Q/W/E deploy · Space end</small>
      </div>
      <div class="log">${s.log.slice(-2).join('<br>')}</div>
      <button class="primary" id="end">End turn / Dispatch →</button>
    </footer>
    ${resultOverlay(s)}`;

  document.querySelector('#sound').onclick = () => { soundOn = !soundOn; render(); };
  document.querySelector('#menu').onclick = showTitle;
  document.querySelector('#end').onclick = finishTurn;
  document.querySelectorAll('[data-hand]').forEach((el) => {
    el.onclick = () => chooseCard(Number(el.dataset.hand));
    el.onkeydown = (e) => { if (e.key === 'Enter') chooseCard(Number(el.dataset.hand)); };
  });
  document.querySelectorAll('[data-lane]').forEach((el) => {
    el.onclick = () => deployTo(Number(el.dataset.lane));
  });
  if (s.over) {
    document.querySelector('#rematch').onclick = () => startMatch();
    document.querySelector('#home').onclick = showTitle;
  }
}
