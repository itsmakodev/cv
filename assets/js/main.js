import { setupMotion, reveal, linkIndicator } from './motion.js';

const root = document.documentElement;
const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);
const theme = $('#theme');
const menu = $('#menu');
const nav = $('#nav');
const darkOS = matchMedia('(prefers-color-scheme: dark)');
const mobile = matchMedia('(max-width: 800px)');
const english = () => root.lang === 'en';
const tr = (es, en) => english() ? en : es;

function remember(key, value) {
  try { localStorage.setItem('mako.' + key, value) } catch {}
}

function setTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-pressed', String(dark));
}
let autoTheme = !root.dataset.theme;
setTheme(autoTheme ? darkOS.matches : root.dataset.theme === 'dark');
theme.addEventListener('click', () => {
  autoTheme = false;
  setTheme(root.dataset.theme !== 'dark');
  remember('theme', root.dataset.theme);
});
darkOS.addEventListener('change', () => {
  if (autoTheme) setTheme(darkOS.matches);
});

// Keep the active link and the spring-driven indicator independent of hover.
const links = [...nav.querySelectorAll('a')];
const sections = links.map(link => $(link.hash));
const underline = linkIndicator($('.indicator'));
let current;
function syncNav(instant = false) {
  const baseline = $('header').offsetHeight + innerHeight * .19;
  const atBottom = Math.ceil(scrollY + innerHeight) >= root.scrollHeight - 1;
  let index = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= baseline) index = i;
  });
  const active = atBottom ? links.at(-1) : links[index];
  if (!instant && active === current) return;
  current?.removeAttribute('aria-current');
  current = active;
  current.setAttribute('aria-current', 'location');
  underline(current.offsetWidth ? current : null, instant);
}
let pending = false;
window.addEventListener('scroll', () => {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => { pending = false; syncNav() });
}, { passive: true });
window.addEventListener('resize', () => syncNav(true));
document.fonts.ready.then(() => syncNav(true));
links.forEach(link => {
  link.addEventListener('pointerenter', () => underline(link));
  link.addEventListener('focus', () => underline(link));
});
const restoreLine = () => underline(current?.offsetWidth ? current : null);
nav.addEventListener('pointerleave', restoreLine);
nav.addEventListener('focusout', restoreLine);

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
  if (open) {
    reveal(nav, 'drop');
    links[0].focus({ preventScroll: true });
  }
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
mobile.addEventListener('change', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target) && nav.classList.contains('open')) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!$('header').contains(event.target) && nav.classList.contains('open')) setMenu(false);
});

const archive = $('#archive');
const more = $('.more');
more.querySelector('.count').textContent = $$('.projects > .project, #archive details').length;
archive.hidden = true;
function updateMore() {
  more.querySelector('span').textContent = archive.hidden
    ? tr('Ver todos', 'View all') : tr('Ver menos', 'Show less');
}
function setArchiveOpen(open) {
  archive.hidden = !open;
  more.setAttribute('aria-expanded', String(open));
  updateMore();
}
function openLinkedProject() {
  if (!location.hash) return;
  const target = document.getElementById(location.hash.slice(1));
  if (!target || !target.matches('#archive details')) return;
  setArchiveOpen(true);
  target.open = true;
  target.scrollIntoView({ block: 'start', behavior: 'instant' });
  syncNav(true);
}
window.addEventListener('hashchange', openLinkedProject);
more.addEventListener('click', () => {
  setArchiveOpen(archive.hidden);
  if (!archive.hidden) {
    reveal(archive);
    archive.scrollIntoView({ block: 'nearest' });
  }
  syncNav(true);
});

const dialog = $('dialog');
const preview = $('#preview');
$$('.project').forEach(project => {
  const detail = project.querySelector('.detail');
  detail.hidden = true;
  project.querySelector('button').addEventListener('click', () => {
    const heading = document.createElement('h3');
    heading.id = 'project-title';
    heading.textContent = project.querySelector('h3').textContent;
    const description = detail.cloneNode(true);
    description.hidden = false;
    preview.replaceChildren(
      project.querySelector('.cover').cloneNode(true), heading,
      project.querySelector('p').cloneNode(true), description,
      project.querySelector('.tags').cloneNode(true)
    );
    dialog.showModal();
    dialog.scrollTop = 0;
    reveal(dialog, 'arrive');
  });
});
dialog.addEventListener('close', () => preview.replaceChildren());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});

const bubble = $('.bubble');
let greeting = 0;
let bubbleTimer;
$('#computer').addEventListener('click', () => {
  const messages = [
    tr('¡Hola!', 'Hello!'), 'Hello, world!', tr('¡Saludos desde Sevilla!', 'Hi from Seville!'), 'GG!'
  ];
  bubble.textContent = messages[greeting++ % messages.length];
  reveal(bubble, 'pop');
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => { bubble.textContent = '' }, 2200);
});

const copy = $('#copy-email');
const feedback = $('.email [role=status]');
let feedbackTimer;
copy.addEventListener('click', async () => {
  const link = $('.email a');
  try {
    await navigator.clipboard.writeText(link.textContent.trim());
    feedback.textContent = tr('Correo copiado', 'Email copied');
  } catch {
    // Embedded Pages may not be granted clipboard-write. Leave a selectable address.
    const selection = window.getSelection();
    selection.selectAllChildren(link);
    feedback.textContent = tr('Seleccionado para copiar', 'Selected for copying');
  }
  reveal(feedback, 'pop');
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => { feedback.textContent = '' }, 2600);
});

// Spanish stays readable without JavaScript, including project descriptions.
const translations = [...$$('[data-en]')].map(node => [node, node.textContent]);
const labels = [...$$('[data-en-label]')].map(node => [node, node.getAttribute('aria-label')]);
function setLanguage(lang) {
  root.lang = lang;
  translations.forEach(([node, es]) => { node.textContent = tr(es, node.dataset.en) });
  labels.forEach(([node, es]) => node.setAttribute('aria-label', tr(es, node.dataset.enLabel)));
  $$('.language button').forEach(button => button.setAttribute('aria-pressed', String(button.lang === lang)));
  feedback.textContent = '';
  bubble.textContent = '';
  updateMore();
  syncNav(true);
}
$$('.language button').forEach(button => {
  button.addEventListener('click', () => {
    setLanguage(button.lang);
    remember('lang', button.lang);
  });
});
root.classList.add('ready');
let lang = 'es';
try { if (localStorage.getItem('mako.lang') === 'en') lang = 'en' } catch {}
setLanguage(lang);
openLinkedProject();
setupMotion();
