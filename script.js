const total = 151;
let current = 0;
let timer = null;
const stage = document.querySelector('#stage');
const images = [document.querySelector('#img1'), document.querySelector('#img2'), document.querySelector('#img3')];
const missing = new Set();
const music = document.querySelector('#music');
const pad = n => String(n).padStart(3, '0');
const nextBatch = () => current + 3 >= total ? 0 : current + 3;
const coverImages = document.querySelectorAll('.collage .photo img');
const photoNumbers = Array.from({ length: total }, (_, index) => index + 1);

for (let index = 0; index < coverImages.length; index++) {
  const randomIndex = index + Math.floor(Math.random() * (photoNumbers.length - index));
  [photoNumbers[index], photoNumbers[randomIndex]] = [photoNumbers[randomIndex], photoNumbers[index]];
  coverImages[index].src = `photos/${pad(photoNumbers[index])}.jpg`;
}

function show(index) {
  current = (index + total) % total;
  const count = Math.min(3, total - current);
  stage.classList.add('active');
  images.forEach((img, slot) => {
    const number = current + slot + 1;
    img.parentElement.style.display = slot < count ? 'block' : 'none';
    if (slot < count) {
      const url = `photos/${pad(number)}.jpg`;
      img.onerror = () => { missing.add(number); img.removeAttribute('src'); img.parentElement.classList.add('unavailable'); img.parentElement.dataset.label = `FOTO ${pad(number)} · AÑADIR A /PHOTOS`; };
      img.onload = () => img.parentElement.classList.remove('unavailable');
      img.src = url;
    }
  });
  document.querySelector('#counter').innerHTML = `${String(current + 1).padStart(2, '0')} <i>/ ${total}</i>`;
  document.querySelector('#bar').style.width = `${((current + count) / total) * 100}%`;
  document.querySelector('#date-label').textContent = `RECUERDO ${pad(current + 1)} — ${pad(current + count)}`;
  document.querySelector('#status').textContent = `RECUERDOS ${pad(current + 1)} — ${pad(current + count)} DE ${total}`;
}
function setPlaying(on) {
  clearInterval(timer);
  timer = null;
  if (on && !stage.classList.contains('active')) show(0);
  document.querySelector('#toggle').textContent = on ? 'Ⅱ' : '▶';
  document.querySelector('#status').textContent = on ? 'REVIVIENDO NUESTROS MOMENTOS' : `RECUERDOS ${pad(current + 1)} — ${pad(Math.min(current + 3, total))} DE ${total}`;
  if (on) timer = setInterval(() => show(nextBatch()), 4500);
}
document.querySelector('#start').addEventListener('click', () => {
  show(0); setPlaying(true); document.querySelector('#galeria').scrollIntoView({ behavior: 'smooth' });
  music.play().then(() => document.querySelector('#sound-state').textContent = 'ON').catch(() => {});
});
document.querySelector('#toggle').addEventListener('click', () => setPlaying(!timer));
document.querySelector('#next').addEventListener('click', () => { show(stage.classList.contains('active') ? nextBatch() : 0); setPlaying(false); });
document.querySelector('#prev').addEventListener('click', () => { show(Math.max(0, current - 3)); setPlaying(false); });
document.querySelector('#sound').addEventListener('click', async () => {
  if (music.paused) { try { await music.play(); document.querySelector('#sound-state').textContent = 'ON'; document.querySelector('#sound').classList.add('active'); } catch { document.querySelector('#sound-state').textContent = 'SIN PISTA'; } }
  else { music.pause(); document.querySelector('#sound-state').textContent = 'OFF'; document.querySelector('#sound').classList.remove('active'); }
});
