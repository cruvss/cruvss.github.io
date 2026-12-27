export function setupScroll() {
  const root = document.documentElement;
  const nav = document.querySelector('nav');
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
  const controller = new AbortController();
  const {signal} = controller;
  window.addEventListener('scroll', updateScrollUI, {passive: true, signal});
  window.addEventListener('resize', updateScrollUI, {passive: true, signal});
  updateScrollUI();
  window.addEventListener('scroll', highlightSection, {passive: true, signal});
  window.addEventListener('hashchange', highlightSection, {signal});
  highlightSection();
  return () => controller.abort();
}
