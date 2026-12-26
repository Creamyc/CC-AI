// The "what would run on your PC" box. models.js is the app's own file, copied next to
// this one when the page is made, so the answer here is the one the app gives.
import { recommend, fit, STATUS, gb } from './models.js';

const form = document.getElementById('fit'), $ = id => document.getElementById(id);
function show() {
  const hw = { vram: +form.vram.value, ram: +form.ram.value };
  const model = recommend(hw), r = fit(model, 'Q4_K_M', 32, hw);
  const room = r.status === 'gpu' ? r.vramLimit : r.vramLimit + r.ramLimit;
  $('model').textContent = model.name;
  $('fill').style.width = Math.min(100, r.total / room * 100) + '%';
  $('numbers').textContent = `Needs ${gb(r.total)} of the ${gb(room)} it can use. The download is ${gb(model.quants.Q4_K_M)}.`;
  $('verdict').textContent = STATUS[r.status].long;
}
form.addEventListener('change', show);
form.addEventListener('submit', e => e.preventDefault());
form.hidden = false;
requestAnimationFrame(() => requestAnimationFrame(show));

// The download count. GitHub counts every download of an installer attached to a release,
// so the buttons point there once the release of this version exists. Updates that the
// app fetches by itself come from this site and are not counted.
const buttons = [...document.querySelectorAll('.dl')], file = buttons[0].getAttribute('href').split('/').pop();
const SHOW_FROM = 10;  // a very small number says little, so it stays hidden until then
async function count() {
  if (document.hidden) return;
  try {
    const reply = await fetch('https://api.github.com/repos/Creamyc/CC-AI/releases?per_page=100', { headers: { accept: 'application/vnd.github+json' } });
    if (!reply.ok) return;  // asked too often, or GitHub is down: keep what is shown
    const assets = (await reply.json()).flatMap(r => r.assets).filter(a => /^(CC-AI-Setup-[\d.]+|CCSetup)\.exe$/.test(a.name));
    const mine = assets.find(a => a.name === file);
    if (mine) for (const b of buttons) b.href = mine.browser_download_url;
    const total = assets.reduce((n, a) => n + a.download_count, 0);
    for (const p of document.querySelectorAll('.count')) {
      p.hidden = total < SHOW_FROM;
      p.querySelector('b').textContent = total.toLocaleString('en');
      p.querySelector('.word').textContent = 'downloads';
    }
  } catch { /* offline: the page works without the number */ }
}
// The maker's own count: one press of Download, at most once in 3 hours from this browser.
// Only "one more" is sent. The time is kept here in the browser and never leaves it.
function started() {
  if (navigator.webdriver || !/^(ccai\.cre4am\.uk|creamyc\.github\.io)$/.test(location.hostname)) return;
  try {
    if (Date.now() - (+localStorage.getItem('downloaded') || 0) < 3 * 3600e3) return;
    localStorage.setItem('downloaded', Date.now());
  } catch { /* storage is turned off: it is counted each time */ }
  navigator.sendBeacon('https://ccai-api.cre4am.uk/v1/download');
}
for (const b of buttons) {
  b.addEventListener('click', started);
  b.addEventListener('auxclick', e => { if (e.button === 1) started(); });
}
count();
// GitHub allows 60 questions an hour, so every other minute is plenty.
setInterval(count, 120e3);
document.addEventListener('visibilitychange', count);
