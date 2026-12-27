// Keep the full project list in the document until the vintage TV is ready.
export function setupRack(rack) {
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
  return () => {
    clearInterval(timer);
    clearTimeout(staticTimer);
  };
}
