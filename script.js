const root = document.documentElement;
const theme = document.querySelector('#theme');
theme.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
theme.addEventListener('click', () => {
  const dark = root.dataset.theme !== 'dark';
  root.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-pressed', String(dark));
  try {
    localStorage.setItem('theme', root.dataset.theme);
  } catch {
    // Theme switching also works when site storage is disabled.
  }
});

const toggle = document.querySelector('#toggle');
const nav = document.querySelector('nav');
function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
toggle.addEventListener('click', event => {
  const open = !nav.classList.contains('open');
  setMenu(open);
  // The navigation comes before the mobile button in the tab order.
  if (open && event.detail === 0) nav.querySelector('a').focus();
});
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) setMenu(false);
});
const links = Array.from(nav.querySelectorAll('a'));
const sections = Array.from(document.querySelectorAll('main > section[id], footer#contact'));
function highlightSection() {
  const atEnd = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
  const current = atEnd ? sections.at(-1) : sections.findLast(section => section.getBoundingClientRect().top <= 120);
  const activeId = current?.id === 'experiments' ? 'projects' : current?.id;
  links.forEach(link => {
    if (link.hash === '#' + activeId) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
const header = document.querySelector('header');
const progressBar = document.querySelector('.scroll-progress');
let isHeaderScrolled = false;
function updateScrollUI() {
  const scrolled = window.scrollY > 30;
  if (scrolled !== isHeaderScrolled) {
    isHeaderScrolled = scrolled;
    header.classList.toggle('scrolled', scrolled);
  }
  const max = root.scrollHeight - window.innerHeight;
  const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  progressBar.style.setProperty('--scroll-progress', progress.toFixed(4));
}
window.addEventListener('scroll', updateScrollUI, {passive: true});
window.addEventListener('resize', updateScrollUI, {passive: true});
updateScrollUI();
window.addEventListener('scroll', highlightSection, {passive: true});
window.addEventListener('hashchange', highlightSection);
highlightSection();
// Keep the full project list in the document until the vintage TV is ready.
function setupRack(rack) {
  const stage = rack.querySelector('.rack-stage');
  const controls = rack.querySelector('.rack-controls');
  const [previous, next, play] = controls.querySelectorAll('button');
  const count = controls.querySelector('span');
  const projects = Array.from(rack.querySelectorAll('article'));
  let position = 0;
  let timer;
  let staticTimer;

  const tv = document.createElement('div');
  tv.className = 'tv-set';
  tv.innerHTML =
    '<div class="tv-cabinet">' +
      '<div class="tv-frame">' +
        '<div class="tv-screen">' +
          '<div class="tv-viewport"></div>' +
          '<div class="tv-scanlines" aria-hidden="true"></div>' +
          '<div class="tv-static" aria-hidden="true"></div>' +
          '<div class="tv-osd" aria-hidden="true">CH 01</div>' +
        '</div>' +
        '<div class="tv-panel">' +
          '<div class="tv-tuner">' +
            '<div class="tv-meters" aria-hidden="true">' +
              '<span class="tv-meter"><i class="tv-needle"></i></span>' +
              '<span class="tv-meter"><i></i></span>' +
            '</div>' +
            '<div class="tv-dial-plate">' +
              '<div class="tv-ticks" aria-hidden="true">' +
                '<i></i><i></i><i></i><i></i><i></i><i></i>' +
                '<i></i><i></i><i></i><i></i><i></i><i></i>' +
              '</div>' +
              '<button class="tv-dial" type="button" aria-label="Next channel"></button>' +
            '</div>' +
          '</div>' +
          '<div class="tv-mini-knobs">' +
            '<button class="tv-knob" type="button" aria-label="Previous channel"></button>' +
            '<span class="tv-knob-cap" aria-hidden="true"></span>' +
            '<span class="tv-knob-cap" aria-hidden="true"></span>' +
          '</div>' +
          '<div class="tv-speaker" aria-hidden="true"></div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<svg class="tv-legs" viewBox="0 0 400 64" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="tv-wood-front" x1="0" y1="0" x2="1" y2="0">' +
          '<stop offset="0" stop-color="#4e2b18"/>' +
          '<stop offset=".45" stop-color="#8c5331"/>' +
          '<stop offset=".8" stop-color="#6b3c21"/>' +
          '<stop offset="1" stop-color="#3c2011"/>' +
        '</linearGradient>' +
        '<linearGradient id="tv-wood-back" x1="0" y1="0" x2="1" y2="0">' +
          '<stop offset="0" stop-color="#2d180c"/>' +
          '<stop offset=".5" stop-color="#53301b"/>' +
          '<stop offset="1" stop-color="#28150b"/>' +
        '</linearGradient>' +
        '<linearGradient id="tv-ferrule" x1="0" y1="0" x2="1" y2="0">' +
          '<stop offset="0" stop-color="#8e8677"/>' +
          '<stop offset=".42" stop-color="#ede6d6"/>' +
          '<stop offset="1" stop-color="#7c7364"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<ellipse cx="200" cy="59" rx="190" ry="4.5" fill="#181512" opacity=".18"/>' +
      '<ellipse cx="57" cy="49" rx="8" ry="2" fill="#181512" opacity=".26"/>' +
      '<ellipse cx="343" cy="49" rx="8" ry="2" fill="#181512" opacity=".26"/>' +
      '<ellipse cx="29" cy="59" rx="10" ry="2.4" fill="#181512" opacity=".34"/>' +
      '<ellipse cx="371" cy="59" rx="10" ry="2.4" fill="#181512" opacity=".34"/>' +
      '<rect x="18" y="0" width="364" height="6" fill="#3a2112"/>' +
      '<path d="M58 0h18L61 49h-7Z" fill="url(#tv-wood-back)" stroke="#231a14" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<path d="M54.8 39h9.3L61 49h-7Z" fill="url(#tv-ferrule)" stroke="#231a14" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<path d="M324 0h18l4 49h-7Z" fill="url(#tv-wood-back)" stroke="#231a14" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<path d="M335.9 39h9.3l.8 10h-7Z" fill="url(#tv-ferrule)" stroke="#231a14" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<path d="M28 0h56l-3 8H32Z" fill="#4f2d19" stroke="#231a14" stroke-width="1.3"/>' +
      '<path d="M316 0h56l-4 8h-49Z" fill="#4f2d19" stroke="#231a14" stroke-width="1.3"/>' +
      '<path d="M36 0h26L34 59H24Z" fill="url(#tv-wood-front)" stroke="#231a14" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<path d="M26.6 46h13.6L34 59H24Z" fill="url(#tv-ferrule)" stroke="#231a14" stroke-width="1.3" stroke-linejoin="round"/>' +
      '<path d="M338 0h26l12 59h-10Z" fill="url(#tv-wood-front)" stroke="#231a14" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<path d="M359.8 46h13.6l2.6 13h-10Z" fill="url(#tv-ferrule)" stroke="#231a14" stroke-width="1.3" stroke-linejoin="round"/>' +
    '</svg>';
  stage.append(tv);

  const screen = tv.querySelector('.tv-screen');
  const viewport = tv.querySelector('.tv-viewport');
  const osd = tv.querySelector('.tv-osd');
  const dial = tv.querySelector('.tv-dial');
  const knob = tv.querySelector('.tv-knob');
  const ticks = tv.querySelectorAll('.tv-ticks i');

  const channels = projects.map((project, index) => {
    const channel = document.createElement('button');
    channel.className = 'tv-channel';
    channel.type = 'button';
    channel.append(project.querySelector('.preview'));
    channel.setAttribute('aria-label', 'Open ' + project.querySelector('h3').textContent);
    channel.addEventListener('click', () => {
      project.querySelector('[data-case]').click();
    });
    viewport.append(channel);
    return channel;
  });

  function formatChannel(number) {
    return String(number).padStart(2, '0');
  }

  function triggerStatic() {
    clearTimeout(staticTimer);
    screen.classList.remove('tuning');
    void screen.offsetWidth;
    screen.classList.add('tuning');
    staticTimer = setTimeout(() => screen.classList.remove('tuning'), 320);
  }

  function render() {
    const current = (position % projects.length + projects.length) % projects.length;
    tv.style.setProperty('--dial', position);
    tv.style.setProperty('--knob', -position);
    tv.style.setProperty('--ch', current);
    channels.forEach((channel, index) => {
      const selected = index === current;
      channel.hidden = !selected;
      if (selected) channel.setAttribute('aria-current', 'true');
      else channel.removeAttribute('aria-current');
      projects[index].inert = !selected;
    });
    ticks.forEach((tick, index) => {
      tick.classList.toggle('active', index === current * 4);
    });
    osd.textContent = 'CH ' + formatChannel(current + 1);
    count.textContent = 'CH ' + formatChannel(current + 1) + ' / ' + formatChannel(projects.length);
  }

  function move(step) {
    stage.classList.add('tuned');
    position += step;
    render();
    triggerStatic();
  }

  function setPlaying(playing) {
    clearInterval(timer);
    timer = playing ? setInterval(() => move(1), 6000) : null;
    rack.classList.toggle('playing', playing);
    play.setAttribute('aria-label', playing ? 'Pause channel rotation' : 'Start channel rotation');
    count.setAttribute('aria-live', playing ? 'off' : 'polite');
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  dial.addEventListener('click', () => move(1));
  knob.addEventListener('click', () => move(-1));
  play.addEventListener('click', () => setPlaying(!timer));
  rack.addEventListener('focusin', event => {
    if (event.target !== play) setPlaying(false);
  });
  rack.addEventListener('pointerdown', event => {
    if (!play.contains(event.target)) setPlaying(false);
  });
  rack.addEventListener('keydown', event => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    setPlaying(false);
    move(event.key === 'ArrowRight' ? 1 : -1);
    if (viewport.contains(event.target)) viewport.querySelector('[aria-current]').focus({preventScroll: true});
  });
  let startX;
  let swiped = false;
  screen.addEventListener('click', event => {
    if (swiped && event.detail) event.stopPropagation();
  }, true);
  screen.addEventListener('pointerdown', event => {
    swiped = false;
    event.target.setPointerCapture(event.pointerId);
    startX = event.clientX;
  });
  screen.addEventListener('pointerup', event => {
    const delta = event.clientX - startX;
    if (Math.abs(delta) < 40) return;
    swiped = true;
    move(delta < 0 ? 1 : -1);
  });
  rack.classList.add('ready');
  controls.hidden = false;
  render();
}
setupRack(document.querySelector('.rack'));


const cat = document.querySelector('#cat');
cat.addEventListener('click', () => {
  const awake = cat.getAttribute('aria-pressed') !== 'true';
  cat.setAttribute('aria-pressed', String(awake));
  cat.querySelector('title').textContent = awake ? 'Let the cat sleep' : 'Wake the cat';
});
cat.addEventListener('keydown', event => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    cat.dispatchEvent(new MouseEvent('click'));
  }
});

// Keep all the skill summaries readable until the keypad is initialized.
const skills = document.querySelector('#tech');
const viewButton = skills.querySelector('.skill-view');
const keys = Array.from(skills.querySelectorAll('[role=tab]'));
let selectedKey = 0;

function showSkills(keyIndex, listView = false) {
  selectedKey = keyIndex;
  skills.classList.toggle('interactive', !listView);
  viewButton.querySelector('span').textContent = listView ? 'Keypad view' : 'List view';
  keys.forEach((key, i) => {
    const active = i === keyIndex;
    const panel = document.getElementById(key.getAttribute('aria-controls'));
    key.setAttribute('aria-selected', String(active));
    key.tabIndex = active ? 0 : -1;
    panel.hidden = !listView && !active;
    if (listView) {
      panel.removeAttribute('role');
      panel.removeAttribute('aria-labelledby');
      panel.removeAttribute('tabindex');
    } else {
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', key.id);
      panel.tabIndex = 0;
    }
  });
}

keys.forEach((key, i) => {
  key.addEventListener('click', () => showSkills(i));
  key.addEventListener('keydown', event => {
    const positions = {
      ArrowLeft: i - 1, ArrowRight: i + 1,
      ArrowUp: i - 3, ArrowDown: i + 3,
      Home: 0, End: keys.length - 1,
    };
    if (!Object.hasOwn(positions, event.key)) return;
    event.preventDefault();
    showSkills((positions[event.key] + keys.length) % keys.length);
    keys[selectedKey].focus();
  });
});
viewButton.addEventListener('click', () => showSkills(selectedKey, skills.classList.contains('interactive')));
showSkills(0);
viewButton.hidden = false;

document.querySelectorAll('[data-case]').forEach(button => {
  const dialog = document.getElementById(button.dataset.case);
  button.setAttribute('aria-haspopup', 'dialog');
  button.addEventListener('click', () => {
    dialog.showModal();
    dialog.scrollTop = 0;
  });
});

document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
});

// Use the existing EmailJS template without loading an SDK on every visit.
const form = document.getElementById('contact-form');
const sendButton = form.querySelector('button');
const deliveryStatus = form.querySelector('[role=status]');

function showDelivery(state, message) {
  form.dataset.delivery = state;
  deliveryStatus.textContent = message;
}

form.addEventListener('input', () => {
  if (!sendButton.disabled && deliveryStatus.textContent) showDelivery('', '');
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (sendButton.disabled) return;
  const params = Object.fromEntries(new FormData(form));
  for (const key in params) {
    params[key] = params[key].trim();
    if (!params[key]) {
      showDelivery('error', 'Please complete all fields.');
      form.elements[key].focus();
      return;
    }
  }
  sendButton.disabled = true;
  showDelivery('sending', 'Sending…');
  try {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        service_id: 'service_neh65xp',
        template_id: 'template_c0lxdac',
        user_id: 'r0RXEEFRsQv2sJdaN',
        template_params: params,
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error('Delivery failed');
    showDelivery('sent', 'Message sent. Thank you!');
    if (Object.keys(params).every(key => form.elements[key].value.trim() === params[key])) form.reset();
  } catch {
    showDelivery('error', 'Couldn’t confirm delivery. Try again or email me.');
  } finally {
    sendButton.disabled = false;
  }
});

// World coordinates are metres on the illustrated route, not geographic locations.
function createJourneyMap(map, count) {
  const roads = map.querySelector('.gps-roads');
  const layers = roads.querySelectorAll(':scope > path');
  const pin = map.querySelector('.destination');
  const north = map.querySelector('.north');
  const distance = map.querySelector('.gps-distance');
  const leg = 600;
  const bends = [0, -86, 38, -48, 72, -35];
  const road = [];
  const milestones = [];
  const width = roads.viewBox.baseVal.width;

  // Both the road edges and the navigator use the same fixed street coordinates.
  function addPoint(x, z) {
    const prev = road.at(-1);
    const metres = prev ? prev.metres + Math.hypot(x - prev.x, z - prev.z) : 0;
    road.push({x, z, metres});
    return metres;
  }
  milestones.push(addPoint(0, 0));
  for (let i = 0; i < count - 1; i++) {
    const end = bends[i + 1];
    const corner = bends[i] + (i % 2 ? -55 : 55);
    addPoint(bends[i], i * leg + 165);
    addPoint(corner, i * leg + 285);
    addPoint(corner, i * leg + 365);
    addPoint(end, i * leg + 540);
    milestones.push(addPoint(end, (i + 1) * leg));
  }

  function position(metres) {
    const i = road.findIndex(p => p.metres > metres);
    if (i === -1) return road.at(-1);
    if (!i) return road[0];
    const a = road[i - 1], b = road[i];
    const t = (metres - a.metres) / (b.metres - a.metres);
    return {x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t};
  }

  const street = createStreetView(map, position, milestones.at(-1));

  function streetX(z) {
    const i = road.findIndex(p => p.z > z);
    if (i === -1) return road.at(-1).x;
    if (!i) return road[0].x;
    const a = road[i - 1], b = road[i];
    return a.x + (b.x - a.x) * (z - a.z) / (b.z - a.z);
  }

  // Generate blocks once. Turning the camera must never move a building.
  const blocks = [];
  for (let row = -8; row <= (count - 1) * 4 + 8; row++) {
    const front = row * 150 + 12;
    const back = front + 126;
    for (const side of [-1, 1]) {
      const seed = Math.abs(row * 7 + side * 3);
      let offset = 34;
      for (let col = 0; col < 11; col++) {
        const size = col === 0 ? 54 : 92 + ((seed + col) % 3) * 28;
        const a = offset * side, b = (offset + size) * side;
        const depths = [front, ...road.filter(p => p.z > front && p.z < back).map(p => p.z), back];
        const corners = depths.map(z => ({x: streetX(z) + a, z}))
          .concat(depths.reverse().map(z => ({x: streetX(z) + b, z})));
        const height = col && (seed + col) % 4 ? 14 + ((seed * col) % 4) * 7 : 0;
        blocks.push({corners, height, ground: (col + seed) % 5 ? 0 : 1});
        offset += size + 23;
      }
    }
  }

  function polygon(points) {
    return 'M' + points.map(p => Math.round(p.x) + ',' + Math.round(p.y)).join(' ') + 'Z';
  }

  function draw(metres, target, turn) {
    const origin = position(metres);
    const goal = milestones[target];
    const remaining = Math.abs(goal - metres) * .23;
    const before = position(metres - 44);
    const after = position(metres + 44);
    const heading = Math.atan2(after.x - before.x, after.z - before.z) + turn * Math.PI;
    const sin = Math.sin(heading), cos = Math.cos(heading);
    // Zoom out for jumps across more than one stop.
    const zoom = Math.min(1, 625 / Math.max(1, Math.abs(goal - metres)));
    function project(point) {
      const dx = (point.x - origin.x) * zoom, dz = (point.z - origin.z) * zoom;
      const depth = dx * sin + dz * cos;
      const scale = 340 / Math.max(80, 340 + depth);
      return {x: width / 2 + (dx * cos - dz * sin) * scale, y: 243 - depth * scale, scale, depth};
    }

    // Batch each material into one SVG path so the GPS survives canvas resets.
    const paths = Array(layers.length).fill('');
    const visible = [];
    for (const block of blocks) {
      const points = block.corners.map(project);
      if (points.every(p => p.depth < -85) || points.every(p => p.depth > 870)
          || points.every(p => p.x < 0) || points.every(p => p.x > width)) continue;
      paths[block.ground] += polygon(points);
      if (block.height) visible.push({points, height: block.height, depth: points[0].depth});
    }
    visible.sort((a, b) => b.depth - a.depth);
    for (const {points, height} of visible) {
      const roof = points.map(p => ({x: p.x, y: p.y - height * zoom * p.scale}));
      points.forEach((p, i) => {
        const j = (i + 1) % points.length;
        paths[2 + i % 2] += polygon([p, points[j], roof[j], roof[i]]);
      });
      paths[4] += polygon(roof);
    }

    // Only the untravelled portion of the active leg is highlighted.
    const start = Math.min(metres, goal), end = Math.max(metres, goal);
    const path = [position(start), ...road.filter(p => p.metres > start && p.metres < end), position(end)];
    const boundary = side => path.map(p => project({x: p.x + side * 12, z: p.z}));
    paths[5] = polygon(boundary(-1).concat(boundary(1).reverse()));
    layers.forEach((layer, i) => layer.setAttribute('d', paths[i]));

    const marker = project(position(goal));
    const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
    pin.style.left = clamp(marker.x / width * 100, 6, 94) + '%';
    pin.style.top = clamp(marker.y / 3, 9, 92) + '%';
    const edge = Math.max(Math.abs(sin), Math.abs(cos));
    north.style.left = (50 - 50 * cos / edge) + '%';
    north.style.top = (50 + 50 * sin / edge) + '%';
    distance.textContent = remaining < 0.0001 ? (target === 0 ? 'Start' : 'Arrived') : Math.ceil(remaining) + ' m';
    map.classList.toggle('arrived', remaining < 0.0001);
    street.draw(metres, turn, goal);
  }
  return {resize: street.resize, draw, milestones};
}

function setupJourney(section) {
  const controls = section.querySelector('.journey-switch');
  const [mapButton, listButton] = controls.querySelectorAll('button');
  const map = section.querySelector('#journey-map');
  const list = section.querySelector('.history');
  const detail = section.querySelector('dialog');
  const stops = Array.from(map.querySelectorAll('[data-stop]'));
  const entries = stops.map(stop => document.getElementById(stop.dataset.stop));
  const gps = createJourneyMap(map, stops.length);
  const destinationButton = map.querySelector('.gps-target:not(.at-stop)');
  const landmarkButton = map.querySelector('.gps-target.at-stop');
  const future = map.querySelector('.future-route');
  let revealTimer;
  const pin = map.querySelector('.destination');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const steps = section.querySelector('.journey-steps');
  const [back, forward] = steps.querySelectorAll('button');
  const counter = steps.querySelector('span');
  const play = map.querySelector('.map-play');
  const last = stops.length - 1;
  let current = 0;
  let target = current;
  let metres = 0;
  let turn = 0;
  let frame = 0;
  let trip = null;
  let automatic = false;

  function render() {
    if (map.hidden) return;
    gps.draw(metres, target, turn);
  }

  function controlsState() {
    const index = trip ? target : current;
    back.disabled = index === 0;
    forward.disabled = index === last;
    const label = frame ? 'Pause' : trip ? 'Resume' : 'Play journey';
    map.classList.toggle('playing', !!frame);
    play.querySelector('span').textContent = label;
    play.setAttribute('aria-label', label === 'Play journey' ? label : label + ' journey');
    const arrived = current === target && !trip;
    clearTimeout(revealTimer);
    if (!arrived || current !== last) {
      future.hidden = true;
    } else if (future.hidden) {
      // Give the NCHL arrival marker time to appear before revealing the road ahead.
      revealTimer = setTimeout(() => { future.hidden = false; }, 1400);
    }
    const landmark = arrived ? current : trip?.landmark;
    destinationButton.hidden = !trip;
    destinationButton.textContent = stops[target].textContent.trim();
    landmarkButton.hidden = landmark == null;
    if (landmark != null) {
      const stop = stops[landmark];
      landmarkButton.replaceChildren(stop.querySelector('.landmark').cloneNode(true), stop.textContent.trim());
    }
    pin.setAttribute('aria-label', 'Open ' + entries[target].querySelector('h3').textContent);
    counter.textContent = (current + 1) + ' / ' + stops.length;
    counter.setAttribute('aria-label', entries[current].querySelector('h3').textContent);
    stops.forEach((stop, i) => {
      stop.classList.toggle('en-route', i === target && i !== current);
      if (i === current) stop.setAttribute('aria-current', 'step');
      else stop.removeAttribute('aria-current');
    });
    render();
  }

  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
    controlsState();
  }

  function run() {
    let previous = performance.now();
    function tick(now) {
      trip.time += Math.max(0, Math.min(80, now - previous));
      previous = now;
      const t = Math.max(0, Math.min(1, (trip.time - trip.delay) / trip.duration));
      // Cubic interpolation with a rolling speed at both sides of each pass.
      const fraction = t * t * (3 - 2 * t)
        + trip.entrySpeed * t * (1 - t) ** 2
        - trip.exitSpeed * t * t * (1 - t);
      metres = trip.start + (gps.milestones[target] - trip.start) * fraction;
      if (trip.delay) {
        const rotation = Math.min(1, trip.time / trip.delay);
        turn = trip.heading + (trip.direction - trip.heading) * rotation * rotation * (3 - 2 * rotation);
      }
      if (t < 1) {
        // Keep the logo visible across the handoff to the next GPS target.
        const landmark = automatic && t < .25 ? current
          : automatic && t >= .75 ? target : null;
        if (trip.landmark !== landmark) {
          trip.landmark = landmark;
          controlsState();
        } else render();
        frame = requestAnimationFrame(tick);
        return;
      }
      metres = gps.milestones[target];
      current = target;
      frame = 0;
      if (automatic && current < last) return drive(current + 1, true, true);
      trip = null;
      controlsState();
    }
    frame = requestAnimationFrame(tick);
    controlsState();
  }

  function drive(index, autoplay = false, rolling = false) {
    cancelAnimationFrame(frame);
    automatic = autoplay;
    target = Math.min(last, Math.max(0, index));
    const delta = gps.milestones[target] - metres;
    const direction = delta < 0 ? 1 : 0;
    if ((!motion.matches && !automatic) || Math.abs(delta) < 1) {
      current = target;
      metres = gps.milestones[current];
      turn = direction;
      trip = null;
      frame = 0;
      controlsState();
      return;
    }
    trip = {
      start: metres, direction, heading: turn, time: 0,
      entrySpeed: rolling ? .2 : 0,
      exitSpeed: automatic && target < last ? .2 : 0,
      landmark: automatic ? current : null,
      delay: Math.abs(direction - turn) * 280,
      duration: (automatic ? 1900 : 1450) * Math.max(.5, Math.abs(delta) / 650)
    };
    run();
  }

  function resetPlayback() {
    cancelAnimationFrame(frame);
    frame = 0;
    trip = null;
    automatic = false;
    turn = 0;
    metres = gps.milestones[current];
    target = current;
    controlsState();
  }

  back.addEventListener('click', () => drive((trip ? target : current) - 1));
  forward.addEventListener('click', () => drive((trip ? target : current) + 1));
  play.addEventListener('click', () => {
    if (frame) return pause();
    if (trip) return run();
    if (current === last) {
      current = 0;
      resetPlayback();
    }
    drive(current + 1, true);
  });

  function layout() {
    if (map.hidden) return;
    gps.resize();
    render();
  }

  function setMap(active) {
    resetPlayback();
    steps.hidden = !active;
    map.hidden = !active;
    list.hidden = active;
    mapButton.setAttribute('aria-pressed', String(active));
    listButton.setAttribute('aria-pressed', String(!active));
    layout();
  }

  stops.forEach((stop, i) => {
    const entry = entries[i];
    stop.setAttribute('aria-label', stop.textContent.trim() + ', ' + entry.querySelector('.job span').textContent);
    stop.setAttribute('aria-haspopup', 'dialog');
    stop.addEventListener('click', () => {
      current = i;
      resetPlayback();
      // Move the live entry so project links and case studies keep their handlers.
      detail.append(entry);
      detail.setAttribute('aria-label', entry.querySelector('h3').textContent);
      detail.showModal();
      detail.scrollTop = 0;
    });
  });
  pin.addEventListener('click', () => stops[target].click());
  destinationButton.addEventListener('click', () => stops[target].click());
  landmarkButton.addEventListener('click', () => stops[trip?.landmark ?? current].click());
  detail.addEventListener('close', () => {
    const entry = detail.querySelector("article");
    list.insertBefore(entry, entries[entries.indexOf(entry) + 1] ?? null);
  });
  detail.addEventListener('click', event => {
    if (event.target.closest('a[href^="#"]')) detail.close();
  });
  const linkedEntry = () => entries.find(entry => '#' + entry.id === location.hash);
  window.addEventListener('hashchange', () => {
    const entry = linkedEntry();
    if (entry) {
      setMap(false);
      entry.scrollIntoView();
    }
  });
  mapButton.addEventListener('click', () => setMap(true));
  listButton.addEventListener('click', () => setMap(false));
  controls.hidden = false;
  setMap(false);
  const city = map.querySelector('.city');
  new ResizeObserver(layout).observe(city);
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) layout();
  }).observe(city);
  window.addEventListener('pageshow', layout);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) layout();
  });
  motion.addEventListener('change', resetPlayback);
}
setupJourney(document.querySelector('#experience'));
