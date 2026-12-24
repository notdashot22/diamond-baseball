import './style.css';
import {
  awayTeam,
  battingAverage,
  getCurrentBatter,
  getCurrentPitcher,
  getSides,
  homeTeam,
  initialState,
  pitchSpeeds,
  recordBall,
  recordFoul,
  recordHit,
  recordOut,
  recordStrike,
  type GameState,
  type PitchType,
  type Player,
  type SwingType,
} from './domain';
import { Ballpark } from './field';

const $ = <T extends HTMLElement>(selector: string) => {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing game element: ${selector}`);
  return element;
};

const ballpark = new Ballpark($('#field'));
const state: GameState = initialState();
const zone = $('.strike-zone');
const ballMarker = $('#ball-marker');
const aimMarker = $('#aim-marker');
const stick = $('#stick');
const stickKnob = $('#stick-knob');
const toast = $('#action-toast');
const readyButton = $('#ready-button') as HTMLButtonElement;
const swingButton = $('#swing-button') as HTMLButtonElement;
const pitchButton = $('#pitch-button') as HTMLButtonElement;
const battingOptions = $('#batting-options');
const pitchingOptions = $('#pitching-options');
const controlHint = $('#control-hint');
const stickLabel = $('#stick-label');
const pitchReadout = $('#pitch-readout');

let aim = { x: 0, y: 0 };
let target = { x: 0, y: 0 };
let selectedSwing: SwingType = 'contact';
let selectedPitch: PitchType = '4-seam';
let pitchInFlight = false;
let pitchStartedAt = 0;
let pitchDuration = 1120;
let pitchTimer = 0;
let toastTimer = 0;
let pitchProgress = 0;
let lastAnnouncement = '';

function isUserBatting() {
  return getSides(state.half).userBats;
}

function currentPlayers() {
  const sides = getSides(state.half);
  return {
    sides,
    batter: getCurrentBatter(sides.offense),
    pitcher: getCurrentPitcher(sides.defense),
  };
}

function rating(player: Player, name: string) {
  return player.ratings[name] ?? 0;
}

function overall(player: Player) {
  const values = Object.values(player.ratings);
  return Math.round(values.reduce((sum, item) => sum + item, 0) / values.length);
}

function initials(player: Player) {
  return `${player.firstName[0]}${player.lastName[0]}`;
}

function setPortrait(id: string, player: Player, uniform: string) {
  const portrait = $(`#${id}`);
  const head = player.skin;
  const hair = player.hairColor;
  portrait.style.backgroundImage = `radial-gradient(ellipse at 50% 16%, ${hair} 0 17%, transparent 18%), radial-gradient(circle at 50% 32%, ${head} 0 17%, transparent 18%), radial-gradient(ellipse at 50% 92%, ${uniform} 0 35%, transparent 36%), linear-gradient(155deg, #476c73, #273c46)`;
  $(`#${id === 'batter-portrait' ? 'batter-initials' : 'pitcher-initials'}`).textContent = initials(player);
}

function render() {
  const { sides, batter, pitcher } = currentPlayers();
  const batting = isUserBatting();
  const halfText = state.half === 'top' ? 'TOP' : 'BOT';

  $('#away-score').textContent = String(awayTeam.runs);
  $('#home-score').textContent = String(homeTeam.runs);
  $('#away-name').textContent = awayTeam.name;
  $('#home-name').textContent = homeTeam.name;
  $('.away-mark').textContent = awayTeam.abbreviation;
  $('.home-mark').textContent = homeTeam.abbreviation;
  $('#inning-label').textContent = state.over ? 'FINAL' : `${halfText} ${state.inning}`;
  $('#count-label').textContent = `${state.balls}–${state.strikes}`;
  $('#outs-label').textContent = String(state.outs);
  document.querySelectorAll<HTMLElement>('.base').forEach((base) => {
    const index = Number(base.dataset.base);
    base.classList.toggle('occupied', state.bases[index]);
    base.setAttribute('aria-label', state.bases[index] ? 'Runner on base' : 'Empty base');
  });

  $('#batter-name').textContent = `${batter.firstName} ${batter.lastName}`;
  $('#batter-meta').textContent = `#${batter.number} · ${batter.position} (${batter.positionRange.join('/')}) · ${batter.age} · ${batter.height} ${batter.weight}lb · ${batter.bats}/${batter.throws}`;
  $('#batter-rating').textContent = `OVR ${overall(batter)}`;
  $('#batter-detail').textContent = `CONTACT ${rating(batter, 'contact')} · POWER ${rating(batter, 'power')}`;
  $('#batter-avg').textContent = battingAverage(batter);
  $('#batter-hr').textContent = String(batter.batting.homeRuns);
  $('#batter-rbi').textContent = String(batter.batting.rbi);

  $('#pitcher-name').textContent = `${pitcher.firstName} ${pitcher.lastName}`;
  $('#pitcher-meta').textContent = `#${pitcher.number} · ${pitcher.position} · ${pitcher.age} · ${pitcher.height} ${pitcher.weight}lb · ${pitcher.bats}/${pitcher.throws}`;
  $('#pitcher-rating').textContent = `OVR ${overall(pitcher)}`;
  $('#pitcher-detail').textContent = `${selectedPitch.toUpperCase()} ${pitchSpeeds[selectedPitch]} MPH · CONTROL ${rating(pitcher, 'command')}`;
  $('#pitcher-ip').textContent = `${Math.floor(pitcher.pitching.inningsOuts / 3)}.${pitcher.pitching.inningsOuts % 3}`;
  $('#pitcher-era').textContent = pitcher.pitching.inningsOuts === 0
    ? '0.00'
    : ((sides.offense.runs / (pitcher.pitching.inningsOuts / 3)) * 9).toFixed(2);
  $('#pitcher-k').textContent = String(pitcher.pitching.strikeouts);
  $('#pitch-count').textContent = String(pitcher.pitching.pitches);
  setPortrait('batter-portrait', batter, sides.offense.color);
  setPortrait('pitcher-portrait', pitcher, sides.defense.color);
  ballpark.showBatter(batter, batter.bats === 'L' ? 'right' : 'left', sides.offense.color);
  ballpark.showPitcher(pitcher, sides.defense.color);

  battingOptions.toggleAttribute('hidden', !batting);
  pitchingOptions.toggleAttribute('hidden', batting);
  readyButton.hidden = !batting;
  swingButton.hidden = !batting;
  pitchButton.hidden = batting;
  readyButton.disabled = state.over || pitchInFlight;
  swingButton.disabled = state.over || !pitchInFlight;
  pitchButton.disabled = state.over || pitchInFlight;
  stickLabel.textContent = batting ? 'BATTER AIM' : 'PITCH AIM';
  controlHint.textContent = state.over
    ? `${awayTeam.runs > homeTeam.runs ? awayTeam.name : homeTeam.name} win${awayTeam.runs === homeTeam.runs ? ' — extra innings' : ''}.`
    : batting ? 'Aim for the ball, then swing as it reaches the plate.'
      : 'Choose a pitch, aim for the zone, then pitch.';
  if (!lastAnnouncement) {
    $('#callout-text').textContent = batting
      ? 'The Comets lead off. Pick your approach and get ready.'
      : 'The Harbor hitter steps in. Set your pitch and target.';
  }
  if (!pitchInFlight) pitchReadout.textContent = batting ? 'BATTER UP' : `${selectedPitch.toUpperCase()} · ${pitchSpeeds[selectedPitch]} MPH`;
  updateAimMarker();
}

function announce(text: string, result?: string) {
  lastAnnouncement = text;
  $('#callout-text').textContent = text;
  if (result) showToast(result);
}

function showToast(text: string) {
  toast.textContent = text;
  toast.classList.add('visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 1250);
}

function updateAimMarker() {
  const batting = isUserBatting();
  aimMarker.style.left = batting ? `${((aim.x + 1) / 2) * 100}%` : '50%';
  aimMarker.style.top = batting ? `${((1 - aim.y) / 2) * 100}%` : '50%';
  stickKnob.style.transform = `translate(${aim.x * 76}%, ${-aim.y * 76}%)`;
  if (!batting && !pitchInFlight) {
    ballMarker.style.left = `${((aim.x + 1) / 2) * 100}%`;
    ballMarker.style.top = `${((1 - aim.y) / 2) * 100}%`;
    ballMarker.hidden = false;
  }
}

function setAim(x: number, y: number) {
  aim = { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) };
  updateAimMarker();
}

function inZone(point: { x: number; y: number }) {
  return Math.abs(point.x) <= 0.68 && Math.abs(point.y) <= 0.78;
}

function getPitchTarget() {
  const likelyStrike = Math.random() < 0.64;
  if (likelyStrike) {
    return { x: (Math.random() * 1.16) - 0.58, y: (Math.random() * 1.3) - 0.65 };
  }
  const side = Math.random() < 0.5 ? -1 : 1;
  return { x: side * (0.72 + Math.random() * 0.25), y: (Math.random() * 1.7) - 0.85 };
}

function clearPitch() {
  pitchInFlight = false;
  window.clearInterval(pitchTimer);
  zone.classList.remove('windup');
  ballMarker.hidden = true;
  render();
}

function launchPitch(destination: { x: number; y: number }, fromBatting = false) {
  if (pitchInFlight || state.over) return;
  pitchInFlight = true;
  target = destination;
  pitchProgress = 0;
  pitchStartedAt = performance.now();
  const { pitcher } = currentPlayers();
  const velocity = rating(pitcher, 'velocity');
  pitchDuration = Math.max(850, 1500 - velocity * 5 + (selectedPitch === 'changeup' ? 100 : 0));
  pitcher.pitching.pitches += 1;
  readyButton.disabled = true;
  swingButton.disabled = true;
  pitchButton.disabled = true;
  zone.classList.add('windup');
  ballMarker.hidden = false;
  ballMarker.style.left = '50%';
  ballMarker.style.top = '18%';
  pitchReadout.textContent = `${selectedPitch.toUpperCase()} · ${Math.round(pitchSpeeds[selectedPitch] + (Math.random() * 2 - 1))} MPH`;
  announce(fromBatting ? 'The pitch is on its way — track it and time your swing.' : 'Delivery! The batter is reading the pitch.');
  render();
  pitchTimer = window.setInterval(() => {
    pitchProgress = Math.min(1, (performance.now() - pitchStartedAt) / pitchDuration);
    const curve = pitchProgress * pitchProgress * (3 - 2 * pitchProgress);
    const startX = fromBatting ? (Math.random() * 0.14 - 0.07) : -aim.x * 0.2;
    const startY = 0.76;
    const x = startX + (destination.x - startX) * curve;
    const y = startY + (destination.y - startY) * curve;
    ballMarker.style.left = `${((x + 1) / 2) * 100}%`;
    ballMarker.style.top = `${((1 - y) / 2) * 100}%`;
    if (pitchProgress >= 1) {
      window.clearInterval(pitchTimer);
      if (fromBatting) resolveTake();
      else resolveAiAtBat();
    }
  }, 16);
}

function resolveTake() {
  const call = inZone(target) ? recordStrike(state) : recordBall(state);
  if (call === 'STRIKEOUT') {
    announce('A called third strike. The Comets are retired.', 'CALLED STRIKE 3');
  } else if (call === 'WALK') {
    announce('That one misses. Take your base.', 'WALK');
  } else {
    announce(inZone(target) ? 'Right down Broadway. Strike one.' : 'Just off the plate. Ball.', call);
  }
  clearPitch();
}

function swing() {
  if (!pitchInFlight || !isUserBatting() || state.over) return;
  const { batter } = currentPlayers();
  const distance = Math.hypot(aim.x - target.x, aim.y - target.y);
  const spatial = Math.max(0, 1 - distance / 1.3);
  const timing = Math.max(0, 1 - Math.abs(pitchProgress - 0.76) / 0.48);
  const approachBonus = selectedSwing === 'bunt' ? 0.16 : selectedSwing === 'power' ? -0.05 : 0;
  const contactChance = 0.09 + (rating(batter, 'contact') / 100) * 0.28 + timing * 0.36 + spatial * 0.27 + approachBonus;
  window.clearInterval(pitchTimer);
  if (Math.random() > contactChance) {
    if (timing > 0.42 && spatial > 0.3 && Math.random() < 0.46 && state.strikes < 2) {
      recordFoul(state);
      announce('A piece of it — fouled straight back.', 'FOUL BALL');
    } else {
      const call = recordStrike(state);
      announce(call === 'STRIKEOUT' ? 'The swing comes up empty. Strike three.' : 'The swing comes up empty.', call === 'STRIKEOUT' ? 'STRIKEOUT' : 'SWING AND MISS');
    }
    clearPitch();
    return;
  }

  const quality = (timing + spatial) / 2;
  const power = rating(batter, 'power');
  const homerChance = selectedSwing === 'power' ? 0.1 + power / 700 : selectedSwing === 'bunt' ? 0 : 0.035 + power / 1800;
  if (selectedSwing === 'bunt') {
    if (Math.random() < 0.62) {
      recordHit(state, awayTeam.batterIndex, 1);
      announce('A well-placed bunt. The batter beats it out.', 'BUNT SINGLE');
    } else {
      recordOut(state);
      announce('The bunt rolls right to the pitcher.', 'BUNT · OUT');
    }
  } else if (Math.random() < homerChance * quality) {
    recordHit(state, awayTeam.batterIndex, 4);
    announce('That ball is carrying... gone! A Comets home run.', 'HOME RUN');
  } else if (Math.random() < 0.34 + quality * 0.3) {
    recordHit(state, awayTeam.batterIndex, 2);
    announce('Driven into the gap. The batter has a stand-up double.', 'DOUBLE');
  } else if (Math.random() < 0.68) {
    recordHit(state, awayTeam.batterIndex, 1);
    announce('A clean single through the infield.', 'SINGLE');
  } else {
    recordOut(state);
    announce('Contact, but it hangs up for an easy out.', 'BALL IN PLAY · OUT');
  }
  clearPitch();
}

function resolveAiAtBat() {
  const { batter, pitcher } = currentPlayers();
  const isStrike = inZone(target);
  const swingChance = isStrike ? 0.59 : 0.17;
  if (Math.random() > swingChance) {
    const call = isStrike ? recordStrike(state) : recordBall(state);
    if (call === 'STRIKEOUT') announce('The Harbor batter watches strike three.', 'STRIKEOUT');
    else if (call === 'WALK') announce('Four pitches outside. The batter earns a walk.', 'WALK');
    else announce(isStrike ? 'The umpire rings it up for a strike.' : 'Outside. The count moves to the batter.', call);
    clearPitch();
    return;
  }

  const pitchQuality = Math.max(0.1, (rating(pitcher, 'break') + rating(pitcher, 'velocity')) / 200);
  const hitterContact = rating(batter, 'contact') / 100;
  const contactChance = Math.max(0.12, Math.min(0.72, 0.62 - pitchQuality * 0.21 + hitterContact * 0.15));
  if (Math.random() > contactChance) {
    if (Math.random() < 0.3 && state.strikes < 2) {
      recordFoul(state);
      announce('The Harbor hitter gets a piece and spoils it.', 'FOUL BALL');
    } else {
      const call = recordStrike(state);
      announce(call === 'STRIKEOUT' ? 'Swing and a miss — strike three.' : 'Swing and a miss.', call === 'STRIKEOUT' ? 'STRIKEOUT' : 'SWING AND MISS');
    }
    clearPitch();
    return;
  }

  if (Math.random() < 0.2) {
    if (Math.random() < 0.25) {
      recordOut(state);
      announce('A foul pop-up is caught near the stands.', 'FOUL OUT');
    } else {
      recordFoul(state);
      announce('The Harbor hitter spoils it into the seats.', 'FOUL BALL');
    }
  } else if (Math.random() < 0.13 + rating(batter, 'power') / 900) {
    recordHit(state, homeTeam.batterIndex, 4);
    announce('The Harbor hitter sends one over the wall.', 'HOME RUN');
  } else if (Math.random() < 0.3) {
    recordHit(state, homeTeam.batterIndex, 1);
    announce('A sharp single into the outfield.', 'SINGLE');
  } else if (Math.random() < 0.4) {
    recordHit(state, homeTeam.batterIndex, 2);
    announce('The ball finds the gap for a double.', 'DOUBLE');
  } else {
    recordOut(state);
    announce('The Comets turn it into an out in the field.', 'BALL IN PLAY · OUT');
  }
  clearPitch();
}

function startAction() {
  if (state.over || pitchInFlight) return;
  if (isUserBatting()) {
    const { pitcher } = currentPlayers();
    const command = rating(pitcher, 'command');
    const destination = getPitchTarget();
    if (Math.random() < 0.2) {
      const error = (Math.random() - 0.5) * (1 - command / 150);
      destination.x = Math.max(-1, Math.min(1, destination.x + error));
    }
    launchPitch(destination, true);
  } else {
    launchPitch({ x: aim.x, y: aim.y });
  }
}

function chooseOption<T extends string>(selector: string, attribute: string, callback: (value: T) => void) {
  document.querySelectorAll<HTMLButtonElement>(selector).forEach((button) => {
    button.addEventListener('click', () => {
      const value = button.dataset[attribute] as T | undefined;
      if (!value) return;
      document.querySelectorAll(selector).forEach((option) => option.classList.remove('active'));
      button.classList.add('active');
      callback(value);
      render();
    });
  });
}

chooseOption<SwingType>('[data-swing]', 'swing', (value) => { selectedSwing = value; });
chooseOption<PitchType>('[data-pitch]', 'pitch', (value) => { selectedPitch = value; });
readyButton.addEventListener('click', startAction);
pitchButton.addEventListener('click', startAction);
swingButton.addEventListener('click', swing);

function aimFromPointer(event: PointerEvent) {
  const bounds = stick.getBoundingClientRect();
  const radius = bounds.width / 2;
  const dx = event.clientX - (bounds.left + radius);
  const dy = event.clientY - (bounds.top + radius);
  const length = Math.hypot(dx, dy);
  const scale = length > radius ? radius / length : 1;
  setAim(dx * scale / radius, -dy * scale / radius);
}

stick.addEventListener('pointerdown', (event) => {
  stick.setPointerCapture(event.pointerId);
  aimFromPointer(event);
});
stick.addEventListener('pointermove', (event) => {
  if (stick.hasPointerCapture(event.pointerId)) aimFromPointer(event);
});
stick.addEventListener('pointerup', (event) => {
  if (stick.hasPointerCapture(event.pointerId)) stick.releasePointerCapture(event.pointerId);
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  const step = event.shiftKey ? 0.18 : 0.09;
  if (key === 'arrowup' || key === 'w') setAim(aim.x, aim.y + step);
  else if (key === 'arrowdown' || key === 's') setAim(aim.x, aim.y - step);
  else if (key === 'arrowleft' || key === 'a') setAim(aim.x - step, aim.y);
  else if (key === 'arrowright' || key === 'd') setAim(aim.x + step, aim.y);
  else if (key === 'enter') startAction();
  else if (key === ' ' && isUserBatting()) swing();
  else if (key === ' ' && !isUserBatting()) startAction();
});

render();
