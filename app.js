/* ============================================
   ROAD TO ROCK — Game Engine
   ============================================ */

const SONGS = {
  easy: [
    { file: './easy/LedZeppelin.m4a', answers: ['LED ZEPPELIN', 'ZEPPELIN', 'LED ZEP'] },
    { file: './easy/Kansas.m4a', answers: ['KANSAS'] },
    { file: './easy/TheEagles.m4a', name: 'The Eagles', answers: ['EAGLES', 'THE EAGLES'] },
    { file: './easy/RollingStones.m4a', name: 'The Rolling Stones', answers: ['ROLLING STONES', 'THE ROLLING STONES', 'STONES'] },
    { file: './easy/Heart.m4a', answers: ['HEART'] },
    { file: './easy/RodStewart.m4a', answers: ['ROD STEWART', 'ROD STEWERT'] },
    { file: './easy/BlackSabbath.m4a', answers: ['BLACK SABBATH', 'BLACK SABATH'] },
    { file: './easy/LynyrdSkynyrd.m4a', answers: ['LYNYRD SKYNYRD', 'LYNARD SKYNARD', 'LYNARD SKYNYRD', 'LYNYRD SKYNARD', 'LYNRD SKYNRD'] },
    { file: './easy/PinkFloyd.m4a', answers: ['PINK FLOYD', 'PINK FLOID'] },
    { file: './easy/TheHollies.m4a', name: 'The Hollies', answers: ['HOLLIES', 'THE HOLLIES'] },
  ],
  medium: [
    { file: './medium/acdc.m4a', name: 'AC/DC', answers: ['AC/DC', 'ACDC', 'AC DC', 'AC-DC'] },
    { file: './medium/BlueOysterCult.m4a', name: 'Blue Öyster Cult', answers: ['BLUE OYSTER CULT', 'BLUE OISTER CULT'] },
    { file: './medium/boston.m4a', answers: ['BOSTON'] },
    { file: './medium/creedence.m4a', answers: ['CREEDENCE CLEARWATER REVIVAL', 'CCR', 'CREEDENCE', 'CREDENCE CLEARWATER REVIVAL', 'CREDENCE'] },
    { file: './medium/jimihendrix.m4a', answers: ['JIMI HENDRIX', 'JIMMY HENDRIX', 'JIMI HENDRICKS', 'JIMMY HENDRICKS', 'HENDRIX'] },
    { file: './medium/scorpions.m4a', answers: ['SCORPIONS', 'THE SCORPIONS'] },
    { file: './medium/theanimals.m4a', name: 'The Animals', answers: ['ANIMALS', 'THE ANIMALS'] },
    { file: './medium/thekinks.m4a', name: 'The Kinks', answers: ['KINKS', 'THE KINKS'] },
    { file: './medium/thewho.m4a', name: 'The Who', answers: ['WHO', 'THE WHO'] },
    { file: './medium/zztop.m4a', name: 'ZZ Top', answers: ['ZZ TOP', 'ZZTOP', 'Z Z TOP'] },
  ],
  hard: [
    { file: './hard/badcompany.m4a', answers: ['BAD COMPANY', 'BAD CO'] },
    { file: './hard/bobdylan.m4a', answers: ['BOB DYLAN', 'DYLAN', 'BOB DILLON'] },
    { file: './hard/cream.m4a', answers: ['CREAM'] },
    { file: './hard/derekandthedominoes.m4a', name: 'Derek and the Dominos', answers: ['DEREK AND THE DOMINOES', 'DEREK & THE DOMINOES', 'DEREK AND THE DOMINOS', 'DEREK & THE DOMINOS'] },
    { file: './hard/fleetwoodmac.m4a', answers: ['FLEETWOOD MAC', 'FLEETWOOD MACK', 'FLEETWOOD'] },
    { file: './hard/goldenearring.m4a', answers: ['GOLDEN EARRING', 'GOLDEN EARING', 'GOLDEN EAR RING'] },
    { file: './hard/joewalsh.m4a', answers: ['JOE WALSH', 'JOE WALSCH'] },
    { file: './hard/loureed.m4a', answers: ['LOU REED', 'LOU READ'] },
    { file: './hard/steppenwolf.m4a', answers: ['STEPPENWOLF', 'STEPPEN WOLF', 'STEPPINWOLF'] },
    { file: './hard/theyardbirds.m4a', name: 'The Yardbirds', answers: ['YARDBIRDS', 'THE YARDBIRDS', 'YARD BIRDS', 'THE YARD BIRDS'] },
  ],
};

const TOTAL_ROUNDS = 10;
const MAX_STRIKES = 3;

// ---- State ----
let state = {
  screen: 'landing',
  playerName: '',
  difficulty: '',
  songs: [],
  round: 0,
  score: 0,
  strikes: 0,
  hasPlayed: false,
  hasSubmitted: false,
  isPlaying: false,
  currentAudio: null,
  results: [],
};

// ---- DOM refs ----
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const screens = {
  landing: $('#landing'),
  game: $('#game'),
  result: $('#result'),
};

// ---- Waveform bars ----
function initWaveform() {
  const container = $('.wave-bars');
  container.innerHTML = '';
  const count = 40;
  for (let i = 0; i < count; i++) {
    const bar = document.createElement('div');
    bar.className = 'wave-bar';
    const h = 4 + Math.random() * 24;
    bar.style.setProperty('--wave-h', h + 'px');
    container.appendChild(bar);
  }
}

// The bars light up left to right as the clip plays, so they show how much
// of the clip is left rather than bouncing for show
function showClipProgress(fraction) {
  const bars = $$('.wave-bar');
  const lit = Math.round(Math.min(Math.max(fraction, 0), 1) * bars.length);
  bars.forEach((bar, i) => bar.classList.toggle('played', i < lit));
}

// ---- Progress markers ----
function initProgressMarkers() {
  const container = $('#progress-markers');
  container.innerHTML = '';
  for (let i = 0; i < TOTAL_ROUNDS; i++) {
    const marker = document.createElement('div');
    marker.className = 'progress-marker';
    marker.dataset.index = i;
    container.appendChild(marker);
  }
}

// ---- Fisher-Yates shuffle ----
function shuffle(array) {
  const a = [...array];
  for (let m = a.length; m > 0;) {
    const i = Math.floor(Math.random() * m--);
    [a[m], a[i]] = [a[i], a[m]];
  }
  return a;
}

// ---- Answer matching ----
// Accents folded (Ö counts as O), trailing punctuation dropped ("fleetwood
// mac." counts), uppercased, runs of spaces collapsed to one
function normalizeAnswer(str) {
  return str
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[\s\p{P}]+$/u, '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, ' ');
}

function checkAnswer(input, acceptedAnswers) {
  const normalized = normalizeAnswer(input);
  if (!normalized) return false;
  for (const answer of acceptedAnswers) {
    if (normalized === answer) return true;
    // Try with/without "THE " prefix
    if (normalized === 'THE ' + answer) return true;
    if ('THE ' + normalized === answer) return true;
  }
  return false;
}

function getDisplayName(song) {
  // The band's own spelling where title case gets it wrong (AC/DC, The Who);
  // otherwise the first (canonical) answer in title case
  if (song.name) return song.name;
  return song.answers[0].split(' ').map(w =>
    w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
  ).join(' ');
}

// Reduced motion: the background footage holds still on its poster frame
function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// ---- Stage lights and house lights (decoration, none under reduced motion) ----
// Two beams sweep the room once on a right answer
function sweepStageLights() {
  const lights = $('.stage-lights');
  if (!lights || prefersReducedMotion()) return;
  // The game card catches the same light on its own background
  const card = $('.game-body');
  lights.classList.remove('sweep');
  if (card) card.classList.remove('lit');
  void lights.offsetWidth; // restart the animation if one is still running
  lights.classList.add('sweep');
  if (card) card.classList.add('lit');
}

// The third strike: the room goes dark just before the result screen, and
// endGame brings the lights back up on the ticket
let houseLightsTimer = null;
function cutHouseLights() {
  const house = $('.house-lights');
  if (!house || prefersReducedMotion()) return;
  clearTimeout(houseLightsTimer);
  houseLightsTimer = setTimeout(() => house.classList.add('cut'), 1150);
}

function raiseHouseLights(delay) {
  const house = $('.house-lights');
  if (!house) return;
  clearTimeout(houseLightsTimer);
  houseLightsTimer = setTimeout(() => house.classList.remove('cut'), delay);
}

// ---- Screen transitions ----
function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
  state.screen = name;

  const introVid = $('#bgvid');
  const gameVid = $('#gamevid');

  if (name === 'landing') {
    introVid.classList.remove('hidden');
    gameVid.classList.add('hidden');
    // Reset game video for next play: drop the win clip's src so the
    // <source> list applies again (phones have no matching source)
    if (gameVid.hasAttribute('src')) {
      gameVid.removeAttribute('src');
      gameVid.load();
    }
    gameVid.muted = true;
    gameVid.classList.remove('unblurred');
  } else if (name === 'game') {
    introVid.classList.add('hidden');
    gameVid.classList.remove('hidden');
    if (!prefersReducedMotion()) gameVid.play().catch(() => {});
  } else if (name === 'result') {
    introVid.classList.add('hidden');
    gameVid.classList.remove('hidden');
  }
}

// ---- Name validation ----
function validateName() {
  const name = $('#player-name').value.trim();
  const buttons = $$('.diff-btn');
  const hint = $('#name-hint');
  if (name.length > 0) {
    buttons.forEach(b => b.disabled = false);
    hint.classList.remove('show');
  } else {
    buttons.forEach(b => b.disabled = true);
    hint.classList.remove('show');
  }
}

// The hint is a status region, so writing its text is what a screen reader
// announces. It empties again once it has faded out.
let hintTimer = null;
function showNameHint() {
  const hint = $('#name-hint');
  hint.textContent = 'ENTER YOUR NAME FIRST';
  hint.classList.add('show');
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => {
    hint.classList.remove('show');
    hintTimer = setTimeout(() => { hint.textContent = ''; }, 300);
  }, 2000);
}

// ---- Start game ----
function startGame(difficulty) {
  const name = $('#player-name').value.trim();
  if (!name) {
    showNameHint();
    $('#player-name').focus();
    return;
  }

  state.playerName = name;
  state.difficulty = difficulty;
  state.songs = shuffle(SONGS[difficulty]);
  state.round = 0;
  state.score = 0;
  state.strikes = 0;
  state.results = [];
  state.hasPlayed = false;
  state.hasSubmitted = false;
  state.isPlaying = false;
  state.currentAudio = null;

  // Update UI
  $('.player-display-name').textContent = state.playerName;
  $('#score-points').textContent = '0';
  $('#score-strikes').textContent = '0';
  $$('.pip').forEach(p => p.classList.remove('active'));
  $('#progress-fill').style.width = '0%';
  initProgressMarkers();

  raiseHouseLights(0);
  showScreen('game');
  loadRound();
}

// ---- Load round ----
function loadRound() {
  if (state.round >= TOTAL_ROUNDS || state.strikes >= MAX_STRIKES) {
    endGame();
    return;
  }

  state.hasPlayed = false;
  state.hasSubmitted = false;
  state.isPlaying = false;

  // Update round indicator
  $('.round-current').textContent = state.round + 1;

  // Reset play button
  const playBtn = $('#play-btn');
  playBtn.classList.remove('is-playing');
  playBtn.disabled = false;
  $('.play-text').textContent = 'LISTEN';

  // Submitting disables the answer field, which drops keyboard focus to the
  // page, so the next Tab skipped past the play button to the corner links.
  // Hand focus to the play button instead (also on the first round, when
  // focus is still on the hidden difficulty button).
  const focused = document.activeElement;
  if (!focused || focused === document.body || focused.disabled || !screens.game.contains(focused)) {
    playBtn.focus();
  }

  // Reset answer input
  const input = $('#answer-input');
  const submitBtn = $('#submit-btn');
  input.value = '';
  input.disabled = true;
  submitBtn.disabled = true;

  // Reset feedback
  const feedback = $('#answer-feedback');
  feedback.className = 'answer-feedback';
  feedback.textContent = '';

  // Reset waveform
  $('.waveform').classList.remove('active');
  showClipProgress(0);

  // Load audio
  if (state.currentAudio) {
    state.currentAudio.pause();
    state.currentAudio = null;
  }
  const audio = new Audio(state.songs[state.round].file);
  state.currentAudio = audio;
  audio.addEventListener('timeupdate', () => {
    if (state.currentAudio === audio && audio.duration) {
      showClipProgress(audio.currentTime / audio.duration);
    }
  });
  audio.addEventListener('ended', () => {
    showClipProgress(1);
    state.isPlaying = false;
    $('#play-btn').classList.remove('is-playing');
    $('.waveform').classList.remove('active');
    $('.play-text').textContent = 'REPLAY';
  });
  // A missing file, a network error or a format the browser can't play
  audio.addEventListener('error', () => skipRound(audio));
}

// ---- Skip a round whose clip failed: no answer, no strike ----
function skipRound(audio) {
  if (state.currentAudio !== audio || state.hasSubmitted) return;
  state.hasSubmitted = true;

  audio.pause();
  state.isPlaying = false;
  $('#play-btn').classList.remove('is-playing');
  $('#play-btn').disabled = true;
  $('.waveform').classList.remove('active');
  $('#answer-input').disabled = true;
  $('#submit-btn').disabled = true;

  state.results.push('skipped');

  const feedback = $('#answer-feedback');
  feedback.className = 'answer-feedback show skipped';
  feedback.textContent = 'The clip failed to load. Skipped, no strike.';

  const progressPct = ((state.round + 1) / TOTAL_ROUNDS) * 100;
  $('#progress-fill').style.width = progressPct + '%';
  const marker = $(`.progress-marker[data-index="${state.round}"]`);
  if (marker) marker.classList.add('answered');

  state.round++;
  setTimeout(loadRound, 1600);
}

// ---- Play/Pause/Replay audio ----
function toggleAudio() {
  if (state.hasSubmitted || !state.currentAudio) return;

  const playBtn = $('#play-btn');

  if (state.isPlaying) {
    // Pause
    state.currentAudio.pause();
    state.isPlaying = false;
    playBtn.classList.remove('is-playing');
    $('.waveform').classList.remove('active');
    $('.play-text').textContent = 'PLAY';
  } else {
    // Play or resume. A pause before playback starts also rejects the
    // promise (AbortError); that is not a failed clip.
    const audio = state.currentAudio;
    audio.play().catch((err) => {
      if (err.name !== 'AbortError') skipRound(audio);
    });
    state.isPlaying = true;
    state.hasPlayed = true;
    playBtn.classList.add('is-playing');
    $('.waveform').classList.add('active');
    $('.play-text').textContent = 'LISTEN';

    // Enable answer input on first play
    const input = $('#answer-input');
    const submitBtn = $('#submit-btn');
    input.disabled = false;
    submitBtn.disabled = false;
    input.focus();
  }
}

// ---- Submit answer ----
function submitAnswer() {
  if (state.hasSubmitted || !state.hasPlayed) return;

  const input = $('#answer-input');
  if (!input.value.trim()) return;

  state.hasSubmitted = true;

  const userAnswer = input.value;
  const acceptedAnswers = state.songs[state.round].answers;
  const isCorrect = checkAnswer(userAnswer, acceptedAnswers);

  // Stop audio
  if (state.currentAudio) {
    state.currentAudio.pause();
  }
  state.isPlaying = false;
  $('#play-btn').classList.remove('is-playing');
  $('#play-btn').disabled = true;
  $('.waveform').classList.remove('active');

  // Update state
  if (isCorrect) {
    state.score++;
    state.results.push('correct');
  } else {
    state.strikes++;
    state.results.push('wrong');
  }

  // Animate score
  const scoreEl = isCorrect ? $('#score-points') : $('#score-strikes');
  scoreEl.textContent = isCorrect ? state.score : state.strikes;
  scoreEl.classList.add('bump');
  setTimeout(() => scoreEl.classList.remove('bump'), 300);

  // Update strike pips
  if (!isCorrect) {
    const pip = $(`.pip[data-index="${state.strikes - 1}"]`);
    if (pip) pip.classList.add('active');
  }

  // Stage lights on a right answer; house lights out on the last strike
  if (isCorrect) sweepStageLights();
  else if (state.strikes >= MAX_STRIKES) cutHouseLights();

  // Show feedback
  const feedback = $('#answer-feedback');
  feedback.className = 'answer-feedback show ' + (isCorrect ? 'correct' : 'wrong');
  if (isCorrect) {
    feedback.textContent = 'Correct!';
  } else {
    feedback.textContent = `It was ${getDisplayName(state.songs[state.round])}`;
  }

  // Update progress
  const progressPct = ((state.round + 1) / TOTAL_ROUNDS) * 100;
  $('#progress-fill').style.width = progressPct + '%';

  // Update progress markers
  const marker = $(`.progress-marker[data-index="${state.round}"]`);
  if (marker) {
    marker.classList.add('answered');
    marker.classList.add(isCorrect ? 'correct-marker' : 'wrong-marker');
  }

  // Disable input
  input.disabled = true;
  $('#submit-btn').disabled = true;

  // Next round after delay
  state.round++;
  setTimeout(loadRound, 1600);
}

// ---- End game ----
// What the setlist shows for each round, and what a screen reader hears
const SETLIST_MARKS = { correct: '✓', wrong: '✗', skipped: '–' };
const SETLIST_SAID = { correct: ', got it', wrong: ', missed', skipped: ', skipped, the clip failed to load' };

function endGame() {
  // Stop any playing audio
  if (state.currentAudio) {
    state.currentAudio.pause();
    state.currentAudio = null;
  }

  const won = state.strikes < MAX_STRIKES;

  // If the house lights were cut, bring them back up on the result
  raiseHouseLights(200);

  $('#ticket-level').textContent = state.difficulty.toUpperCase();
  const titleEl = $('#result-title');
  titleEl.textContent = won ? 'ROCK STAR' : 'GAME OVER';
  titleEl.className = 'result-title ' + (won ? 'win' : 'lose');

  $('#result-score').textContent = state.score;

  const messages = won
    ? [
        'You know your classics.',
        'The gods of rock salute you.',
        'Legendary performance.',
      ]
    : [
        'Better luck next time.',
        'The road to rock is long.',
        'Keep listening, keep learning.',
      ];
  $('#result-message').textContent = messages[Math.floor(Math.random() * messages.length)];

  // The setlist: every song that played, in order, with the band's name
  const setlist = $('#setlist');
  setlist.innerHTML = '';
  state.results.forEach((result, i) => {
    const row = document.createElement('li');
    row.className = 'setlist-row ' + result;
    const num = document.createElement('span');
    num.className = 'setlist-num';
    num.textContent = String(i + 1).padStart(2, '0');
    const artist = document.createElement('span');
    artist.className = 'setlist-artist';
    artist.textContent = getDisplayName(state.songs[i]);
    const mark = document.createElement('span');
    mark.className = 'setlist-mark';
    mark.setAttribute('aria-hidden', 'true');
    mark.textContent = SETLIST_MARKS[result];
    const said = document.createElement('span');
    said.className = 'visually-hidden';
    said.textContent = SETLIST_SAID[result];
    row.append(num, artist, mark, said);
    setlist.appendChild(row);
  });

  // Swap video on win (not under reduced motion)
  const gameVid = $('#gamevid');
  if (won && !prefersReducedMotion()) {
    gameVid.src = 'willywonka.webm';
    gameVid.currentTime = 0;
    gameVid.muted = false;
    gameVid.volume = 0.8;
    gameVid.classList.add('unblurred');
    gameVid.play().catch(() => {
      // iOS blocks sound outside a tap (the last one was 1.6s ago): play muted
      gameVid.muted = true;
      gameVid.play().catch(() => {});
    });
  }

  // Reset animations by re-rendering
  const content = $('.result-content');
  content.style.display = 'none';
  void content.offsetHeight;
  content.style.display = '';

  showScreen('result');
  // Focus was left on the disabled answer field; hand it to Play Again so
  // the keyboard picks up on the screen that is showing
  $('#play-again-btn').focus();
}

// ---- Event listeners ----
document.addEventListener('DOMContentLoaded', () => {
  initWaveform();

  // Both videos autoplay from their attributes. Pausing before they start
  // cancels that, so under reduced motion the poster frames stay.
  if (prefersReducedMotion()) {
    $('#bgvid').pause();
    $('#gamevid').pause();
  }

  // Disable buttons initially
  $$('.diff-btn').forEach(b => b.disabled = true);

  // Name input validation
  $('#player-name').addEventListener('input', validateName);

  // Difficulty buttons
  $$('.diff-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      startGame(btn.dataset.difficulty);
    });
  });

  // Play button — toggle play/pause/replay
  $('#play-btn').addEventListener('click', toggleAudio);

  // Answer form
  $('#answer-form').addEventListener('submit', (e) => {
    e.preventDefault();
    submitAnswer();
  });

  // Play again
  $('#play-again-btn').addEventListener('click', () => {
    showScreen('landing');
  });

  // Enter key on name input
  $('#player-name').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if ($('#player-name').value.trim()) {
        $('.diff-btn').focus();
      } else {
        showNameHint();
      }
    }
  });
});

// Rhino home link: a mouse moving onto it starts the graze <animate> in its path.
// Touch and reduced motion get the colour change only.
document.addEventListener('pointerover', function (event) {
  var link = event.target.closest && event.target.closest('.rhino-link');
  if (!link || event.pointerType !== 'mouse' || link.contains(event.relatedTarget)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var graze = link.querySelector('animate');
  var now = Date.now();
  if (!graze || !graze.beginElement || now - (link.grazedAt || 0) < 1600) return;
  link.grazedAt = now;
  graze.beginElement();
});
