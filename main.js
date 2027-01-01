/* Places the highlighter under each phrase, and keeps a phrase and its row in the log lit together. */

const root = document.documentElement;
const say = document.querySelector('.say');
const jobs = [...say.querySelectorAll('.job')];
const rows = [...document.querySelectorAll('.log button')];
const opening = rows[0].getAnimations({ subtree: true })[0];

let bars = jobs.map(() => []);    // for each phrase, one bar per line
let over = -1;    // under the mouse, or focused
let held = -1;    // clicked or tapped
let shown = -1;
let last = [];    // the job chosen last, and when
let timer;

/* The lines a phrase runs over. An icon and the words beside it can arrive as separate pieces of one line. */
function lines(phrase, em) {
  const out = [];
  for (const { left, right, top, height } of phrase.getClientRects()) {
    const last = out.at(-1);
    if (last && Math.abs(last.top + last.height / 2 - top - height / 2) < em / 2) {
      last.left = Math.min(last.left, left);
      last.right = Math.max(last.right, right);
      if (height > last.height) Object.assign(last, { top, height });
    } else if (right - left > 1) {
      out.push({ left, right, top, height });
    }
  }
  return out;
}

/* One bar for each line, so a stroke runs through a phrase in reading order, whatever it wraps to. */
function rule() {
  const box = say.getBoundingClientRect();
  const style = getComputedStyle(say);
  const em = parseFloat(style.fontSize), step = parseFloat(style.lineHeight);
  const snap = v => Math.round(v * devicePixelRatio) / devicePixelRatio;
  const late = (opening?.currentTime ?? 0) / 1000;    // a bar placed during the opening joins it part-way

  bars.flat().forEach(bar => bar.remove());
  bars = jobs.map((job, n) => {
    const pieces = lines(job, em);
    const length = pieces.reduce((sum, p) => sum + p.right - p.left, 0);
    let run = 0;
    return pieces.map((p, k) => {
      const wide = p.right - p.left;
      const edge = p.left - box.left < 1;
      const bar = document.createElement('i');
      bar.className = 'pen';
      bar.classList.toggle('first', !k);
      bar.classList.toggle('edge', edge);             // at the margin, in line with the log's bars
      bar.classList.toggle('on', n === shown);
      if (!k) job.classList.toggle('edge', edge);
      bar.dataset.j = job.dataset.j;
      for (const [name, value] of Object.entries({
        line: Math.floor((p.top + p.height / 2 - box.top) / step),
        x: snap(p.left - box.left) + 'px', w: snap(wide) + 'px',
        s: run / length, e: (run + wide) / length, late: late + 's',
      })) bar.style.setProperty('--' + name, value);
      run += wide;
      say.prepend(bar);
      return bar;
    });
  });
}

/* An icon's act runs to its end, even if the mouse has moved on. */
function act(el) {
  const icon = el.querySelector('.i');
  if (icon.classList.contains('act')) return;
  icon.classList.add('act');
  const acts = icon.getAnimations({ subtree: true }).filter(a => a.animationName);
  Promise.allSettled(acts.map(a => a.finished)).then(() => icon.classList.remove('act'));
}

function paint() {
  const now = over < 0 ? held : over;
  rows.forEach((row, k) => row.setAttribute('aria-pressed', k === held));
  if (now === shown) return;
  shown = now;
  root.classList.toggle('choosing', now >= 0);
  for (const set of [jobs, rows]) set.forEach((el, k) => el.classList.toggle('on', k === now));
  bars.forEach((set, k) => set.forEach(bar => bar.classList.toggle('on', k === now)));
  if (now < 0) return city.hide();
  city.show(rows[now], .24);
  act(jobs[now]);
  act(rows[now]);
}

/* The ink soaks in under a press, in the phrase and the row together. */
function press(i) {
  jobs.forEach((job, k) => [job, rows[k], ...bars[k]].forEach(el => el.classList.toggle('down', k === i)));
}

function preview(i, wait) {
  clearTimeout(timer);
  timer = setTimeout(() => { over = i; paint(); }, wait);
}

function hold(i) {
  const now = performance.now();
  if (last[0] === i && now - last[1] < 400) return;    // a lift and its click are one tap, and so is a double click
  last = [i, now];
  clearTimeout(timer);
  held = held === i ? -1 : i;
  over = -1;
  paint();
  if (held < 0) return;
  act(jobs[i]);          // the mouse may have lit it already, so say yes again
  act(rows[i]);
}

function drop() {
  clearTimeout(timer);
  over = held = -1;
  paint();
}

/* A mouse previews. A click or a tap holds. The same again, anywhere else, or Esc lets go. */
for (const set of [jobs, rows]) {
  set.forEach((el, i) => {
    el.addEventListener('pointerenter', e => e.pointerType === 'mouse' && preview(i, 50));
    el.addEventListener('pointerleave', e => {
      press(-1);
      if (e.pointerType === 'mouse') preview(-1, 110);
    });
    el.addEventListener('pointerdown', e => e.button || press(i));
    el.addEventListener('pointerup', e => {      // a slow tap never gets its click on an iPhone
      if (e.pointerType === 'mouse' || !el.classList.contains('down')) return;
      if (el.contains(document.elementFromPoint(e.clientX, e.clientY))) hold(i);
    });
    el.addEventListener('click', () => (set === rows || getSelection().isCollapsed) && hold(i));
  });
}
rows.forEach((row, i) => {
  row.addEventListener('focus', () => row.matches(':focus-visible') && preview(i, 0));
  row.addEventListener('blur', () => preview(-1, 40));
});
/* The studio's address is part of its bar: while you're on it, the bar stays lit. */
const door = document.querySelector('.visit');
const home = rows.indexOf(door.previousElementSibling);
door.addEventListener('pointerenter', e => e.pointerType === 'mouse' && preview(home, 0));
door.addEventListener('pointerleave', e => e.pointerType === 'mouse' && preview(-1, 110));
door.addEventListener('focus', () => preview(home, 0));
door.addEventListener('blur', () => preview(-1, 40));
door.addEventListener('click', e => performance.now() - last[1] < 400 && e.preventDefault());    // the tap that chose the bar

document.addEventListener('click', e => {
  if (held >= 0 && !e.target.closest('.job, button, a')) drop();
});
for (const end of ['pointerup', 'pointercancel']) addEventListener(end, () => press(-1));
/* A long press on a phrase selects it, and then an iPhone never says the finger has gone. */
document.addEventListener('selectionchange', () => getSelection().isCollapsed || press(-1));
document.addEventListener('keydown', e => e.key === 'Escape' && drop());
addEventListener('beforeprint', drop);    // paper gets the page at rest

new ResizeObserver(rule).observe(say);
document.fonts.ready.then(rule);
Promise.allSettled(document.getAnimations().map(a => a.finished)).then(() => root.classList.remove('intro'));
addEventListener('load', () => setTimeout(() => rows.forEach(row => city.ready(row.dataset.city)), 600));
