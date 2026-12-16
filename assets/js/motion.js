import { createSpring, soft, spring } from './d3motion-core.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const running = new Set();

// Sample D3 curves once. The browser handles compositing and frame pacing.
function frames(distance, scale, curve) {
  return Array.from({ length: 49 }, (_, i) => {
    const t = i / 48;
    const remaining = 1 - curve(t);
    return {
      opacity: soft(t * 1.65),
      transform: 'translateY(' + remaining * distance + 'px) scale(' + (1 - remaining * scale) + ')'
    };
  });
}
const effects = {
  rise: frames(16, 0, soft),
  arrive: frames(24, .08, spring),
  pop: frames(9, .25, spring),
  drop: frames(-10, 0, soft)
};

export function reveal(element, effect = 'rise', delay = 0) {
  if (reduced.matches || !element.animate) return;
  const animation = element.animate(effects[effect], {
    duration: effect === 'arrive' ? 940 : 580,
    delay, fill: 'backwards'
  });
  running.add(animation);
  animation.onfinish = animation.oncancel = () => running.delete(animation);
}

reduced.addEventListener('change', () => {
  if (reduced.matches) running.forEach(animation => animation.cancel());
});

// A pair of springs wakes up on input and stops requesting frames at rest.
function pair(paint) {
  const x = createSpring();
  const y = createSpring();
  let frame = 0;
  let last;
  let targetX = 0;
  let targetY = 0;

  function snap() {
    cancelAnimationFrame(frame);
    frame = 0;
    x.snap(targetX);
    y.snap(targetY);
    paint(targetX, targetY);
  }
  function tick(now) {
    const dt = Math.min(.05, Math.max(0, (now - last) / 1000));
    last = now;
    paint(x.step(dt), y.step(dt));
    if (reduced.matches || (x.isSettled(.02) && y.isSettled(.02))) snap();
    else frame = requestAnimationFrame(tick);
  }
  return (a, b, px = 'follow', py = px) => {
    targetX = a;
    targetY = b;
    if (px === 'snap' || reduced.matches) return snap();
    x.setTarget(a, px);
    y.setTarget(b, py);
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };
}

function followPointer(area, paint) {
  const move = pair(paint);
  function reset() { move(0, 0, 'settle') }
  area.addEventListener('pointermove', (event) => {
    if (reduced.matches || event.pointerType !== 'mouse') return;
    const r = area.getBoundingClientRect();
    const x = (event.clientX - r.left) / r.width - .5;
    const y = (event.clientY - r.top) / r.height - .5;
    move(x, y);
  });
  area.addEventListener('pointerleave', reset);
  area.addEventListener('pointercancel', reset);
  reduced.addEventListener('change', reset);
}

export function linkIndicator(line) {
  const move = pair((left, right) => {
    line.style.transform = 'translateX(' + left + 'px)';
    line.style.width = Math.max(0, right - left) + 'px';
  });
  let previous = null;
  return (link, instant = false) => {
    line.hidden = !link;
    if (!link) return;
    const start = link.offsetLeft;
    const end = start + link.offsetWidth;
    if (instant || previous === null) move(start, end, 'snap');
    else if (start > previous) move(start, end, 'trail', 'lead');
    else move(start, end, 'lead', 'trail');
    previous = start;
  };
}

export function setupMotion() {
  const intro = document.querySelectorAll('.intro > *');
  intro.forEach((element, index) => reveal(element, 'rise', index * 55));
  const studio = document.querySelector('.studio');
  const computer = document.querySelector('#computer');
  const pixels = studio.querySelectorAll('.star, .cursor');
  reveal(studio, 'arrive', 65);
  const stars = studio.querySelectorAll('.star');
  stars.forEach((star, i) => reveal(star, 'pop', 310 + i * 95));
  computer.addEventListener('click', () => {
    stars.forEach((star, i) => reveal(star, 'pop', i * 70));
  });
  followPointer(studio, (x, y) => {
    computer.style.translate = (x * 12) + 'px ' + (y * 9) + 'px';
    pixels.forEach((pixel, i) => {
      const amount = [-24, -45, 28, 52][i];
      pixel.style.translate = (x * amount) + 'px ' + (y * amount) + 'px';
    });
  });
  document.querySelectorAll('.pill').forEach(button => {
    followPointer(button, (x, y) => {
      button.style.translate = (x * 10) + 'px ' + (y * 9) + 'px';
    });
  });

  if (reduced.matches || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    let delay = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      reveal(entry.target, 'rise', delay);
      delay = Math.min(120, delay + 60);
    }
  });
  document.querySelectorAll('[data-reveal]').forEach(element => {
    if (element.getBoundingClientRect().top < innerHeight) reveal(element, 'rise', 110);
    else observer.observe(element);
  });
}
