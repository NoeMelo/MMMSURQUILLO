const total = 151;
let current = 0;
let timer = null;
let transitionTimer = null;
const stage = document.querySelector('#stage');
const images = [document.querySelector('#img1'), document.querySelector('#img2'), document.querySelector('#img3')];
const missing = new Set();
const music = document.querySelector('#music');
const soundButton = document.querySelector('#sound');
const soundState = document.querySelector('#sound-state');
const pad = n => String(n).padStart(3, '0');
const nextBatch = () => current + 3 >= total ? 0 : current + 3;
const exitDuration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 380;
const coverImages = document.querySelectorAll('.collage .photo img');
const photoNumbers = Array.from({ length: total }, (_, index) => index + 1);

function setSoundState(state, active) {
  soundState.textContent = state;
  soundButton.classList.toggle('active', active);
}
function playMusic() {
  music.play().then(() => setSoundState('ON', true)).catch(() => setSoundState('SIN PISTA', false));
}
function pauseMusic() {
  music.pause();
  setSoundState('OFF', false);
}

for (let index = 0; index < coverImages.length; index++) {
  const randomIndex = index + Math.floor(Math.random() * (photoNumbers.length - index));
  [photoNumbers[index], photoNumbers[randomIndex]] = [photoNumbers[randomIndex], photoNumbers[index]];
  coverImages[index].src = `photos/${pad(photoNumbers[index])}.jpg`;
}

function show(index) {
  current = (index + total) % total;
  const count = Math.min(3, total - current);
  const wasActive = stage.classList.contains('active');
  clearTimeout(transitionTimer);
  stage.classList.add('active');
  const render = () => {
    images.forEach((img, slot) => {
      const frame = img.parentElement;
      frame.classList.remove('is-entering', 'is-exiting');
      frame.style.display = slot < count ? 'block' : 'none';
      if (slot < count) {
        const number = current + slot + 1;
        const url = `photos/${pad(number)}.jpg`;
        img.onerror = () => { missing.add(number); img.removeAttribute('src'); frame.classList.add('unavailable'); frame.dataset.label = `FOTO ${pad(number)} · AÑADIR A /PHOTOS`; };
        img.onload = () => frame.classList.remove('unavailable');
        img.src = url;
        frame.classList.add('is-entering');
      }
    });
    document.querySelector('#counter').innerHTML = `${String(current + 1).padStart(2, '0')} <i>/ ${total}</i>`;
    document.querySelector('#bar').style.width = `${((current + count) / total) * 100}%`;
    document.querySelector('#date-label').textContent = `RECUERDO ${pad(current + 1)} — ${pad(current + count)}`;
    document.querySelector('#status').textContent = `RECUERDOS ${pad(current + 1)} — ${pad(current + count)} DE ${total}`;
  };

  if (!wasActive) {
    render();
    return;
  }

  images.forEach(img => {
    const frame = img.parentElement;
    if (frame.style.display === 'block') {
      frame.classList.remove('is-entering', 'is-exiting');
      frame.classList.add('is-exiting');
    }
  });
  transitionTimer = setTimeout(render, exitDuration);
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
  playMusic();
});
document.querySelector('#toggle').addEventListener('click', () => {
  const on = !timer;
  setPlaying(on);
  if (on) playMusic();
  else pauseMusic();
});
document.querySelector('#next').addEventListener('click', () => { show(stage.classList.contains('active') ? nextBatch() : 0); setPlaying(false); });
document.querySelector('#prev').addEventListener('click', () => { show(Math.max(0, current - 3)); setPlaying(false); });
soundButton.addEventListener('click', () => {
  if (music.paused) playMusic();
  else pauseMusic();
});
