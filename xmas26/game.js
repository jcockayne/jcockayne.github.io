import { workshop, elf, sleigh, trampoline, item as drawItem } from './art.js';

const CONFIG = {
  width: 760,
  height: 500,
  target: 20,
  milestones: [2, 4, 6, 8, 10, 12, 14, 16, 18],
  platformY: 427,
  platformSpeed: 295,
  throwDelay: 650,
  rescueDelay: 950,
  missDelay: 820,
  landingZones: [234, 375, 522],
  legSeconds: [1.48, 1.42, 1.32, 1.16],
  arcHeights: [70, 104, 94, 88],
  baseDurationScale: .72,
  childFasterDurationScale: .72,
  sprintAt: 5,
  sprintSpeedMultiplier: 1.3,
  doubleThrowsFrom: 10,
  fastestAt: 15,
  fastestDurationScale: .56,
  catchRadius: 59,
  landingSpread: 13,
  doubleThrowGapMs: [620, 840],
};

const WINDOWS = [{ x: 62, y: 249 }, { x: 124, y: 238 }, { x: 186, y: 249 }];
const CLUE = ['P', 'I', 'A', 'N', 'O', 'S', 'T', 'O', 'O', 'L'];
const MISS_LINES = [
  'Santa has been informed.',
  'Health & Safety would like a word.',
  'Delivery status: substantially flatter.',
  'The elf responsible has been promoted.',
];
const ITEM_NAMES = { post: 'Christmas post', gift: 'Present', suspicious: 'Suspicious parcel' };

const byId = id => document.getElementById(id);
const feedback = byId('feedback');
const soundToggle = byId('sound-toggle');
const childModeToggle = byId('child-mode');
const touchButtons = [byId('move-left'), byId('move-right')];
const phases = ['title-panel', 'rescue-panel', 'inspection'];
const randomInt = (min, max) => Phaser.Math.Between(min, max);

let audioContext;
let soundOutput;
let splatNoise;

function unlockSound() {
  const Context = window.AudioContext ?? window.webkitAudioContext;
  if (!Context || soundToggle.getAttribute('aria-pressed') !== 'true') return;
  if (!audioContext) {
    audioContext = new Context();
    soundOutput = audioContext.createGain();
    soundOutput.connect(audioContext.destination);
  }
  if (audioContext.state !== 'running') audioContext.resume().catch(() => {});
}

function canPlaySound() {
  return audioContext?.state === 'running' && soundToggle.getAttribute('aria-pressed') === 'true';
}

function playBounce(bounceIndex) {
  if (!canPlaySound()) return;

  const now = audioContext.currentTime;
  const pitch = 1 + bounceIndex * .09;
  const spring = audioContext.createOscillator();
  const wobble = audioContext.createOscillator();
  const wobbleDepth = audioContext.createGain();
  const envelope = audioContext.createGain();
  spring.type = 'triangle';
  spring.frequency.setValueAtTime(350 * pitch, now);
  spring.frequency.exponentialRampToValueAtTime(550 * pitch, now + .033);
  spring.frequency.exponentialRampToValueAtTime(145 * pitch, now + .22);
  wobble.frequency.value = 24;
  wobbleDepth.gain.setValueAtTime(160, now);
  wobbleDepth.gain.exponentialRampToValueAtTime(1, now + .22);
  envelope.gain.setValueAtTime(.001, now);
  envelope.gain.exponentialRampToValueAtTime(.22, now + .012);
  envelope.gain.exponentialRampToValueAtTime(.001, now + .24);
  wobble.connect(wobbleDepth).connect(spring.detune);
  spring.connect(envelope).connect(soundOutput);
  wobble.start(now);
  spring.start(now);
  spring.stop(now + .25);
  wobble.stop(now + .25);
  spring.onended = () => envelope.disconnect();
}

function playSuccess() {
  if (!canPlaySound()) return;

  const now = audioContext.currentTime;
  for (const [index, frequency] of [523.25, 659.25, 783.99].entries()) {
    const start = now + index * .062;
    const note = audioContext.createOscillator();
    const envelope = audioContext.createGain();
    note.type = 'sine';
    note.frequency.value = frequency;
    envelope.gain.setValueAtTime(.001, start);
    envelope.gain.exponentialRampToValueAtTime(.14, start + .009);
    envelope.gain.exponentialRampToValueAtTime(.001, start + .18);
    note.connect(envelope).connect(soundOutput);
    note.start(start);
    note.stop(start + .19);
    note.onended = () => envelope.disconnect();
  }
}

function playSplat() {
  if (!canPlaySound()) return;

  if (!splatNoise) {
    const sampleRate = audioContext.sampleRate;
    splatNoise = audioContext.createBuffer(1, Math.ceil(sampleRate * .22), sampleRate);
    const samples = splatNoise.getChannelData(0);
    for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;
  }
  const now = audioContext.currentTime;
  const noise = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const envelope = audioContext.createGain();
  noise.buffer = splatNoise;
  filter.type = 'lowpass';
  filter.Q.value = 5;
  filter.frequency.setValueAtTime(1400, now);
  filter.frequency.exponentialRampToValueAtTime(140, now + .15);
  envelope.gain.setValueAtTime(.001, now);
  envelope.gain.exponentialRampToValueAtTime(.65, now + .008);
  envelope.gain.exponentialRampToValueAtTime(.001, now + .21);
  noise.connect(filter).connect(envelope).connect(soundOutput);
  noise.start(now);
  noise.onended = () => envelope.disconnect();
}

soundToggle.disabled = !(window.AudioContext ?? window.webkitAudioContext);
soundToggle.addEventListener('click', () => {
  const enabled = soundToggle.getAttribute('aria-pressed') !== 'true';
  soundToggle.setAttribute('aria-pressed', String(enabled));
  if (soundOutput) soundOutput.gain.value = Number(enabled);
  if (enabled) unlockSound();
});
childModeToggle.addEventListener('click', () => {
  childModeToggle.setAttribute('aria-pressed', String(childModeToggle.getAttribute('aria-pressed') !== 'true'));
});

function planRescues() {
  const positions = new Set();
  for (const milestone of CONFIG.milestones) {
    const options = [-1, 0, 1].map(offset => milestone + offset).filter(number => !positions.has(number));
    positions.add(Phaser.Utils.Array.GetRandom(options));
  }
  positions.add(CONFIG.target);

  const letters = [...CLUE];
  do {
    Phaser.Utils.Array.Shuffle(letters);
  } while (letters.every((letter, index) => letter === CLUE[index]));

  // These slots are consumed only on a rescue. A miss leaves the next slot intact.
  // Keep both kinds of ordinary delivery in every game, in varying proportions.
  const mailCount = randomInt(4, 6);
  const ordinary = Phaser.Utils.Array.Shuffle([
    ...Array(mailCount).fill('post'),
    ...Array(CONFIG.target - positions.size - mailCount).fill('gift'),
  ]);
  return Array.from({ length: CONFIG.target }, (_, index) => positions.has(index + 1)
    ? { type: 'suspicious', letter: letters.shift() }
    : { type: ordinary.shift() });
}

function icon(type) {
  const element = document.createElement('span');
  element.className = 'icon ' + type;
  element.setAttribute('aria-hidden', 'true');
  return element;
}

function showPanel(id) {
  for (const panel of phases) byId(panel).hidden = panel !== id;
}

function showCollection(collected) {
  const slots = [...byId('collection').children];
  for (const [index, slot] of slots.entries()) {
    const delivery = collected[index];
    slot.replaceChildren(...(delivery ? [icon(delivery.type)] : []));
    slot.setAttribute('aria-label', delivery ? ITEM_NAMES[delivery.type] : 'Empty');
  }
  byId('rescues').textContent = collected.length;
  byId('progress').value = collected.length;
  byId('suspicious-count').textContent =
    collected.filter(delivery => delivery.type === 'suspicious').length + ' suspicious parcels';
}

function enableLetterSorting(grid, buttons, letters) {
  const status = byId('inspection-status');
  const ghost = document.createElement('span');
  ghost.className = 'letter letter-ghost';
  ghost.setAttribute('aria-hidden', 'true');
  ghost.hidden = true;
  grid.append(ghost);
  grid.classList.add('sortable');
  let selected = -1;
  let gesture;
  let suppressClick = false;

  function render() {
    buttons.forEach((button, index) => {
      button.firstElementChild.textContent = letters[index];
      button.setAttribute('aria-label', 'Letter ' + letters[index] + ', position ' + (index + 1));
      button.setAttribute('aria-pressed', String(index === selected));
    });
  }

  function move(from, to) {
    if (from !== to) {
      const [letter] = letters.splice(from, 1);
      letters.splice(to, 0, letter);
    }
    selected = -1;
    render();
    status.textContent = letters.every((letter, index) => letter === CLUE[index])
      ? 'Clue decoded! Check that spot for your next clue.'
      : 'Letter ' + letters[to] + ' is in position ' + (to + 1) + '.';
  }

  buttons.forEach((button, index) => {
    button.removeAttribute('aria-disabled');
    button.addEventListener('click', event => {
      if (suppressClick && event.detail > 0) {
        suppressClick = false;
        return;
      }
      if (selected !== -1) {
        move(selected, index);
      } else {
        selected = index;
        render();
        status.textContent = 'Letter ' + letters[index] + ' selected. Choose a position.';
      }
    });
    button.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      suppressClick = false;
      gesture = { id: event.pointerId, from: index, x: event.clientX, y: event.clientY };
      button.setPointerCapture(event.pointerId);
    });
  });

  grid.onpointermove = event => {
    if (gesture?.id !== event.pointerId) return;
    if (ghost.hidden) {
      if (Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < 7) return;
      ghost.textContent = letters[gesture.from];
      ghost.hidden = false;
    }
    ghost.style.left = event.clientX + 'px';
    ghost.style.top = event.clientY + 'px';
  };
  grid.onpointerup = event => {
    if (gesture?.id !== event.pointerId) return;
    const { from } = gesture;
    gesture = undefined;
    if (ghost.hidden) return;
    ghost.hidden = true;
    suppressClick = true;
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('button');
    const destination = buttons.indexOf(target);
    if (destination !== -1) move(from, destination);
  };
  grid.onlostpointercapture = grid.onpointercancel = grid.onpointerleave = event => {
    if (gesture?.id !== event.pointerId) return;
    gesture = undefined;
    ghost.hidden = true;
  };
  render();
}

function inspect(collected) {
  showPanel('inspection');
  byId('inspection-title').focus();
  byId('inspection-copy').textContent = 'Open each parcel to check what the elves hid inside.';
  byId('replay').hidden = true;
  const parcels = collected.filter(delivery => delivery.type === 'suspicious');
  let opened = 0;
  byId('inspection-status').textContent = '0 / ' + parcels.length + ' opened';

  const grid = byId('parcels');
  grid.classList.remove('sortable');
  const buttons = parcels.map(({ letter }, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    const label = 'Parcel ' + (index + 1);
    button.setAttribute('aria-label', 'Open ' + label.toLowerCase());
    button.setAttribute('aria-disabled', 'false');
    button.append(icon('suspicious'));
    button.addEventListener('click', () => {
      const paper = document.createElement('span');
      paper.className = 'letter';
      paper.textContent = letter;
      button.replaceChildren(paper);
      button.setAttribute('aria-label', label + ', letter ' + letter);
      button.setAttribute('aria-disabled', 'true');
      opened++;
      byId('inspection-status').textContent = opened + ' / ' + parcels.length + ' opened';
      if (opened === parcels.length) {
        byId('inspection-copy').textContent = 'Drag the letters into order, or select a letter and then its new spot.';
        byId('inspection-status').textContent = 'All suspicious parcels checked.';
        byId('replay').hidden = false;
        enableLetterSorting(grid, buttons, parcels.map(parcel => parcel.letter));
      }
    }, { once: true });
    return button;
  });
  grid.replaceChildren(...buttons);
}

class RescueScene extends Phaser.Scene {
  constructor() {
    super('rescue');
  }

  create() {
    const scenery = this.add.graphics();
    workshop(scenery, WINDOWS);
    this.add.text(124, 192, 'SANTA’S WORKSHOP', {
      fontFamily: 'monospace', fontSize: '13px', fontStyle: 'bold', color: '#ffdd99',
    }).setOrigin(.5);

    this.actors = this.add.graphics();
    this.snow = Array.from({ length: 44 }, () => ({
      x: randomInt(0, CONFIG.width), y: randomInt(0, 416), speed: randomInt(6, 20), size: randomInt(1, 3),
    }));
    this.keys = this.input.keyboard.addKeys('LEFT,RIGHT,A,D');
    this.touch = [new Set(), new Set()];
    for (const [index, button] of touchButtons.entries()) {
      button.addEventListener('pointerdown', event => {
        button.setPointerCapture(event.pointerId);
        this.touch[index].add(event.pointerId);
      });
      for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        button.addEventListener(eventName, event => this.touch[index].delete(event.pointerId));
      }
    }
    const yard = byId('yard');
    const aimDrag = event => {
      const bounds = yard.getBoundingClientRect();
      this.targetX = (event.clientX - bounds.left) * CONFIG.width / bounds.width;
    };
    yard.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || !yard.classList.contains('playing')) return;
      yard.setPointerCapture(event.pointerId);
      this.dragId = event.pointerId;
      aimDrag(event);
    });
    yard.addEventListener('pointermove', event => {
      if (event.pointerId === this.dragId) aimDrag(event);
    });
    yard.addEventListener('pointerup', event => {
      if (event.pointerId !== this.dragId) return;
      aimDrag(event);
      this.dragId = null;
    });
    for (const eventName of ['pointercancel', 'lostpointercapture']) {
      yard.addEventListener(eventName, event => {
        if (event.pointerId === this.dragId) this.clearControls();
      });
    }
    window.addEventListener('blur', () => this.clearControls());
    byId('start').addEventListener('click', () => this.startRound());
    byId('replay').addEventListener('click', () => this.startRound());
    byId('inspect').addEventListener('click', () => inspect(this.collected));
    byId('start').disabled = false;

    for (let index = 0; index < CONFIG.target; index++) {
      byId('collection').append(document.createElement('li'));
    }
    this.collected = [];
    this.items = [];
    this.effects = [];
    this.phase = 'title';
    this.windowIndex = 1;
    this.platformX = 234;
    showCollection(this.collected);
  }

  clearControls() {
    this.touch.forEach(pointers => pointers.clear());
    this.dragId = null;
    this.targetX = null;
  }

  startRound() {
    this.clearControls();
    byId('yard').classList.add('playing');
    unlockSound();
    this.pending = planRescues();
    this.retry = [];
    this.collected = [];
    this.items = [];
    this.effects = [];
    this.platformX = 234;
    showCollection(this.collected);
    showPanel();
    byId('parcels').replaceChildren();
    for (const button of touchButtons) button.disabled = false;
    byId('play-stage').focus({ preventScroll: true });
    this.prepareThrow('Watch the arc and bounce each delivery into the sleigh.');
  }

  prepareThrow(message) {
    this.phase = 'ready';
    this.wait = CONFIG.throwDelay;
    // Rotate through the three windows so each elf gets a turn.
    this.windowIndex = (this.windowIndex + 1) % WINDOWS.length;
    feedback.textContent = message;
  }

  throwItems() {
    this.phase = 'flight';
    const rescued = this.collected.length;
    const spread = CONFIG.landingSpread;
    const landings = CONFIG.landingZones.map(x => x + randomInt(-spread, spread));
    const childMode = childModeToggle.getAttribute('aria-pressed') === 'true';
    let scale = childMode ? 1 : CONFIG.baseDurationScale;
    if (rescued >= CONFIG.fastestAt) scale = CONFIG.fastestDurationScale;
    else if (rescued >= CONFIG.sprintAt && childMode) scale = CONFIG.childFasterDurationScale;
    else if (rescued >= CONFIG.sprintAt && rescued < CONFIG.doubleThrowsFrom) {
      scale /= CONFIG.sprintSpeedMultiplier;
    }
    const durations = CONFIG.legSeconds.map(seconds => seconds * scale * (1 + randomInt(-3, 3) / 100));
    // Keep the last scheduled parcel out of the pair so it is always rescue #20.
    const paired = rescued >= CONFIG.doubleThrowsFrom && this.pending.length > 2;
    let gap = 0;
    if (paired) {
      feedback.textContent = 'Double delivery! Watch both parcels.';
      // After the second parcel bounces, leave time to reach the lead parcel's
      // next bounce. Wider jumps and faster flights set a shorter upper bound.
      const lastSafeGap = Math.min(...landings.slice(1).map((x, index) => {
        const travel = (x - landings[index] - CONFIG.catchRadius + 10) / CONFIG.platformSpeed;
        return durations[index + 1] - travel;
      }));
      gap = Math.min(lastSafeGap, randomInt(...CONFIG.doubleThrowGapMs) * scale / 1000);
    }

    this.items = this.pending.splice(0, paired ? 2 : 1).map((delivery, index) => {
      const origin = WINDOWS[(this.windowIndex + index) % WINDOWS.length];
      const actor = {
        delivery, landings, durations,
        x: origin.x, y: origin.y,
        delay: index * gap,
      };
      this.beginLeg(actor, 0);
      return actor;
    });
  }

  beginLeg(actor, index) {
    const isSleigh = index === actor.landings.length;
    actor.leg = {
      index,
      startX: actor.x,
      startY: actor.y,
      endX: isSleigh ? 669 : actor.landings[index],
      endY: isSleigh ? 396 : CONFIG.platformY - 14,
      duration: actor.durations[index],
      elapsed: 0,
    };
  }

  advanceItem(actor, seconds) {
    if (actor.delay > 0) {
      const waiting = Math.min(actor.delay, seconds);
      actor.delay -= waiting;
      seconds -= waiting;
      if (seconds <= 0) return true;
    }
    const leg = actor.leg;
    leg.elapsed += seconds;
    const t = Math.min(1, leg.elapsed / leg.duration);
    actor.x = Phaser.Math.Linear(leg.startX, leg.endX, t);
    // A parabolic arc reaches a predictable landing point independent of frame rate.
    actor.y = Phaser.Math.Linear(leg.startY, leg.endY, t) - 4 * CONFIG.arcHeights[leg.index] * t * (1 - t);
    if (t < 1) return true;

    if (leg.index === actor.landings.length) {
      this.rescue(actor.delivery);
    } else if (Math.abs(actor.x - this.platformX) <= CONFIG.catchRadius) {
      playBounce(leg.index);
      this.effects.push({ x: actor.x, y: actor.y + 5, life: 420, color: 0xffd589 });
      this.beginLeg(actor, leg.index + 1);
      actor.leg.elapsed = leg.elapsed - leg.duration;
      return true;
    } else {
      playSplat();
      this.effects.push({ x: actor.x, y: 429, life: 700, color: 0xf98c8c });
      this.retry.push(actor.delivery);
      feedback.textContent = 'SPLAT! ' + Phaser.Utils.Array.GetRandom(MISS_LINES);
    }
    return false;
  }

  rescue(delivery) {
    playSuccess();
    this.collected.push(delivery);
    this.effects.push({ x: 669, y: 379, life: 950, color: 0xffd589 });
    showCollection(this.collected);
    if (this.collected.length === CONFIG.target) {
      this.phase = 'done';
      feedback.textContent = 'All 20 items rescued.';
      this.clearControls();
      byId('yard').classList.remove('playing');
      for (const button of touchButtons) button.disabled = true;
      this.time.delayedCall(550, () => {
        showPanel('rescue-panel');
        byId('inspect').focus();
      });
    } else {
      const rescued = this.collected.length;
      if (rescued === CONFIG.sprintAt) feedback.textContent = 'The elves are throwing faster!';
      else if (rescued === CONFIG.doubleThrowsFrom) feedback.textContent = 'Here come the double deliveries!';
      else if (rescued === CONFIG.fastestAt) feedback.textContent = 'The elves have gone full speed!';
      else feedback.textContent = delivery.type === 'suspicious' ? 'Suspicious parcel secured.' : 'Safely in the sleigh!';
    }
  }

  finishThrow() {
    // Retry the same deliveries, including their assigned letters. The last
    // scheduled parcel is thrown on its own, even if a double throw had a miss.
    this.pending.unshift(...this.retry);
    this.phase = 'cooldown';
    this.wait = this.retry.length ? CONFIG.missDelay : CONFIG.rescueDelay;
    this.retry = [];
  }

  update(time, delta) {
    const seconds = Math.min(delta, 50) / 1000;
    if (['ready', 'flight', 'cooldown'].includes(this.phase)) {
      const left = this.keys.LEFT.isDown || this.keys.A.isDown || this.touch[0].size > 0;
      const right = this.keys.RIGHT.isDown || this.keys.D.isDown || this.touch[1].size > 0;
      const step = CONFIG.platformSpeed * seconds;
      if (left || right) this.targetX = null;
      const movement = this.targetX == null
        ? (Number(right) - Number(left)) * step
        : Phaser.Math.Clamp(this.targetX - this.platformX, -step, step);
      this.platformX = Phaser.Math.Clamp(this.platformX + movement, 148, 594);
      if (this.phase === 'flight') {
        this.items = this.items.filter(actor => this.advanceItem(actor, seconds));
        if (this.items.length === 0 && this.phase !== 'done') this.finishThrow();
      } else {
        this.wait -= seconds * 1000;
        if (this.wait <= 0) {
          if (this.phase === 'ready') this.throwItems();
          else this.prepareThrow('Next delivery incoming…');
        }
      }
    }
    this.draw(time, seconds);
  }

  draw(time, seconds) {
    const g = this.actors.clear();
    for (const flake of this.snow) {
      flake.y = (flake.y + flake.speed * seconds) % 416;
      const x = flake.x + Math.sin(time / 1100 + flake.x) * 8;
      g.fillStyle(0xc9e4eb, .55).fillRect(Math.round(x), Math.round(flake.y), flake.size, flake.size);
    }

    const window = WINDOWS[this.windowIndex];
    if (this.phase !== 'done') elf(g, window.x, window.y + (this.phase === 'cooldown' ? 5 : 0));
    if (this.items.length > 1) {
      const next = WINDOWS[(this.windowIndex + 1) % WINDOWS.length];
      elf(g, next.x, next.y);
    }
    trampoline(g, this.platformX, CONFIG.platformY);
    for (const actor of this.items) {
      if (actor.delay <= 0) drawItem(g, actor.delivery.type, actor.x, actor.y, time);
    }
    sleigh(g);
    this.effects = this.effects.filter(effect => (effect.life -= seconds * 1000) > 0);
    for (const { x, y, color, life } of this.effects) {
      for (let i = 0; i < 9; i++) {
        const radius = 12 + (1 - Math.max(0, life) / 950) * 36;
        const angle = i * Math.PI * 2 / 9;
        g.fillStyle(color).fillRect(Math.round(x + Math.cos(angle) * radius), Math.round(y + Math.sin(angle) * radius * .55), 4, 4);
      }
    }
  }
}

new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'yard',
  width: CONFIG.width,
  height: CONFIG.height,
  pixelArt: true,
  audio: { noAudio: true },
  scene: RescueScene,
});
