// The search on the help page. Without it, every question is still there to open.
const find = document.getElementById('find');
find.hidden = false;
find.addEventListener('input', () => {
  const words = find.value.toLowerCase().split(/\s+/).filter(Boolean);
  let shown = 0;
  for (const section of document.querySelectorAll('main section')) {
    let here = 0;
    for (const item of section.querySelectorAll('details')) {
      item.hidden = !words.every(w => item.textContent.toLowerCase().includes(w));
      if (!item.hidden) here++;
    }
    section.hidden = !here;
    shown += here;
  }
  document.getElementById('none').hidden = shown > 0;
});
