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
