const header = document.querySelector('.site-header');
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#site-nav');
const navLinks = [...document.querySelectorAll('#site-nav a[href^="#"]')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function setMenu(open) {
  if (!toggle || !nav) return;
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('open', open);
  document.body.classList.toggle('menu-open', open);
}

toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
navLinks.forEach((link) => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setMenu(false); });
window.matchMedia('(min-width: 821px)').addEventListener('change', (event) => { if (event.matches) setMenu(false); });

const onScroll = () => header?.classList.toggle('scrolled', window.scrollY > 8);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => {
      const active = link.getAttribute('href') === `#${entry.target.id}`;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
    });
  });
}, { rootMargin: '-40% 0px -55% 0px' });
sections.forEach((section) => sectionObserver.observe(section));

if (!reducedMotion && 'IntersectionObserver' in window) {
  const items = document.querySelectorAll('.section-head, .app, .role, .tool-group, .facts, .contact-inner');
  items.forEach((item) => item.classList.add('reveal'));
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  items.forEach((item) => revealObserver.observe(item));
}

// Demo videos never autoplay. Each one plays only while its project card is hovered (or focused from the
// keyboard), then pauses and rewinds. Without hover (touch screens) or with reduced motion, tap to play.
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const hoverPlay = canHover && !reducedMotion;
document.documentElement.classList.add(hoverPlay ? 'demo-hover' : 'demo-tap');

document.querySelectorAll('video.demo-video').forEach((video) => {
  const card = video.closest('.app');
  const stage = video.closest('.app-stage');
  if (!card || !stage) return;

  const hint = document.createElement('span');
  hint.className = 'play-hint';
  hint.setAttribute('aria-hidden', 'true');
  hint.innerHTML = '<svg viewBox="0 0 12 12" width="10" height="10"><path d="M3 1.8v8.4L10 6z" fill="currentColor"/></svg>' +
    `<span>${hoverPlay ? 'Hover to play' : 'Tap to play'}</span>`;
  stage.appendChild(hint);

  const play = () => {
    video.preload = 'auto';
    video.play().then(() => card.classList.add('is-playing')).catch(() => {});
  };
  const stop = () => {
    video.pause();
    card.classList.remove('is-playing');
    if (video.readyState > 0) video.currentTime = 0;
  };

  if (hoverPlay) {
    card.addEventListener('mouseenter', play);
    card.addEventListener('mouseleave', stop);
  } else {
    stage.setAttribute('role', 'button');
    stage.setAttribute('aria-label', 'Play or pause the demo video');
    stage.addEventListener('click', () => (video.paused ? play() : stop()));
  }
  // Keyboard users: tabbing to the card's link plays its demo.
  card.addEventListener('focusin', play);
  card.addEventListener('focusout', (event) => { if (!card.contains(event.relatedTarget)) stop(); });
});

// Warm up a demo shortly before its card scrolls into view so hover starts instantly.
if ('IntersectionObserver' in window) {
  const warm = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.preload = 'auto';
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '200px 0px' });
  document.querySelectorAll('video.demo-video').forEach((video) => warm.observe(video));
}
