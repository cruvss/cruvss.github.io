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
