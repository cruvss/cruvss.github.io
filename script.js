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
const sections = links.map(link => document.querySelector(link.hash));
function highlightSection() {
  const atEnd = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
  let current = sections.findLastIndex(section => section.getBoundingClientRect().top <= 120);
  if (atEnd) {
    // Short sections near the footer can share the same final scroll position.
    const target = links.findIndex(link => link.hash === location.hash);
    current = target >= 0 && sections[target].getBoundingClientRect().top >= 74 ? target : links.length - 1;
  }
  links.forEach((link, index) => {
    if (index === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', highlightSection, {passive: true});
window.addEventListener('hashchange', highlightSection);
highlightSection();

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

document.querySelectorAll('[data-case]').forEach(button => {
  const dialog = document.getElementById(button.dataset.case);
  button.setAttribute('aria-haspopup', 'dialog');
  button.addEventListener('click', () => {
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
});

// Use the existing EmailJS template without loading an SDK on every visit.
const form = document.getElementById('contact-form');
form.addEventListener('submit', async event => {
  event.preventDefault();
  const button = form.querySelector('button');
  const status = form.querySelector('[role=status]');
  const params = Object.fromEntries(new FormData(form));
  for (const key in params) {
    params[key] = params[key].trim();
    if (!params[key]) {
      status.textContent = 'Please complete all fields.';
      form.elements[key].focus();
      return;
    }
  }
  button.disabled = true;
  status.textContent = 'Sending…';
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
    status.textContent = 'Thanks for reaching out. Your message was sent.';
    form.reset();
  } catch {
    status.textContent = 'Couldn’t confirm delivery. Please use the email link above.';
  } finally {
    button.disabled = false;
  }
});
