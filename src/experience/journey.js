import { createJourneyMap } from './map.js';

export function setupJourney(section) {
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
  const controller = new AbortController();
  const {signal} = controller;
  window.addEventListener('hashchange', () => {
    const entry = linkedEntry();
    if (entry) {
      setMap(false);
      entry.scrollIntoView();
    }
  }, {signal});
  mapButton.addEventListener('click', () => setMap(true));
  listButton.addEventListener('click', () => setMap(false));
  controls.hidden = false;
  setMap(false);
  const city = map.querySelector('.city');
  const resize = new ResizeObserver(layout);
  const visibility = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) layout();
  });
  resize.observe(city);
  visibility.observe(city);
  window.addEventListener('pageshow', layout, {signal});
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) layout();
  }, {signal});
  motion.addEventListener('change', resetPlayback, {signal});
  return () => {
    controller.abort();
    resize.disconnect();
    visibility.disconnect();
    cancelAnimationFrame(frame);
    clearTimeout(revealTimer);
  };
}
