import { parseOrder, Warung } from './rules.js';
import { connect } from './tikfinity.js';
import { createScene } from './scene.js';

const $ = (id) => document.getElementById(id);
const SAVE_KEY = 'warung-nasi-kuning';
const stage = $('stage');

function loadSaved() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    return s && Array.isArray(s.scores) && Number.isFinite(s.sold) ? s : {};
  } catch {
    return {};
  }
}

let game = new Warung();
let mode = null; // 'live' | 'simulasi'
let muted = false;

// ---------- suara ----------
let audio;
function tone(freqs, length = 0.12, type = 'triangle', volume = 0.12) {
  if (!audio || muted) return;
  freqs.forEach((f, i) => {
    const at = audio.currentTime + i * length * 0.8;
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(volume, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + length * 1.8);
    o.connect(g).connect(audio.destination);
    o.start(at);
    o.stop(at + length * 2);
  });
}

// ---------- pengumuman gift, tampil satu per satu ----------
const banners = [];
let bannerLeft = 0;
function announce(name, text) {
  if (banners.length < 20) banners.push({ name, text });
}
function updateBanner(dt) {
  bannerLeft -= dt;
  if (bannerLeft < 0.4) $('banner').classList.remove('on');
  if (bannerLeft <= 0 && banners.length) {
    const b = banners.shift();
    $('bannerName').textContent = b.name;
    $('bannerText').textContent = b.text;
    $('banner').classList.add('on');
    bannerLeft = banners.length > 3 ? 1.8 : 3.6;
  }
}

// ---------- event penonton ----------
function onEvent(e) {
  if (e.type === 'chat') {
    const qty = parseOrder(e.text);
    if (qty && game.order(e.who, qty)) tone([660], 0.08);
  } else if (e.type === 'like') {
    const cold = game.hot <= 0;
    game.like(e.count);
    if (cold && game.hot > 0) ignite();
  } else if (e.type === 'gift') {
    const { treated } = game.gift(e.who, e.diamonds);
    const what = `${e.gift}${e.count > 1 ? ` ×${e.count}` : ''}`;
    announce(e.who.name, treated ? `Kirim ${what}, traktir ${treated} orang!` : `Kirim ${what}, langsung VIP!`);
    tone(treated ? [523, 659, 784, 1047, 1319] : [784, 1047], 0.14);
  }
}
function ignite() {
  announce('Masak kilat!', 'Meteran api penuh berkat like kalian');
  tone([392, 523, 659], 0.12, 'sawtooth', 0.05);
}

// ---------- penonton palsu ----------
const NAMES = ['Rina', 'Budi Santoso', 'Sari 🌸', 'dimas.gg', 'Mbak Yuni', 'Agus', 'Putri Ayu Lestari', 'Fajar', 'Nadia', 'bang_ucok',
  'Wulan', 'Rizky', 'Tono', 'Dewi', 'Ilham', 'Citra', 'Joko', 'Maya', 'Hendra', 'Lia'];
const CHATS = ['nasi kuning satu', 'nasi kuning dua', 'nasi kuning 3', 'naskun 1', 'halo bu', 'nasi kuning satu bu', 'enak nih'];
const GIFTS = [['Rose', 1], ['Rose', 1], ['TikTok', 1], ['Finger Heart', 5], ['Donut', 30], ['Confetti', 100]];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
function simulate(dt) {
  const n = Math.floor(Math.random() * NAMES.length);
  const who = { user: 'sim' + n, name: NAMES[n], avatar: '' };
  if (Math.random() < dt * 1.3) onEvent({ type: 'chat', who, text: pick(CHATS) });
  if (Math.random() < dt * 2) onEvent({ type: 'like', who, count: 1 + Math.floor(Math.random() * 15) });
  if (Math.random() < dt * 0.09) {
    const [gift, diamonds] = pick(GIFTS);
    onEvent({ type: 'gift', who, gift, diamonds, count: 1 });
  }
}

// ---------- papan informasi ----------
const put = (id, text) => { if ($(id).textContent !== text) $(id).textContent = text; };
function updateHud() {
  put('sold', `${game.sold}`);
  put('waiting', `${game.queue.length}`);
  const { hotSeconds, likeTarget } = game.cfg;
  const hot = game.hot > 0;
  $('fill').style.transform = `scaleX(${hot ? game.hot / hotSeconds : game.likes / likeTarget})`;
  put('heat', hot ? `🔥 Masak kilat ${Math.ceil(game.hot)} dtk` : `❤️ ${game.likes}/${likeTarget} like`);
}
function updateTop() {
  const rows = game.top(3).map((s, i) => {
    const row = document.createElement('div'), name = document.createElement('span'), n = document.createElement('b');
    row.className = 'row';
    name.className = 'name';
    name.textContent = `${['🥇', '🥈', '🥉'][i]} ${s.name}`;
    n.textContent = s.portions;
    row.append(name, n);
    return row;
  });
  const title = document.createElement('div');
  title.textContent = rows.length ? 'Paling doyan' : 'Jadi pembeli pertama!';
  $('top').replaceChildren(title, ...rows);
}

// ---------- jalan ----------
let view;
function fit() {
  view.resize(stage.clientWidth, stage.clientHeight);
}
function start(next) {
  if (mode) return;
  mode = next;
  $('start').hidden = true;
  try { audio = new AudioContext(); } catch { /* tanpa suara */ }
  game = new Warung({}, mode === 'live' ? loadSaved() : {});
  updateTop();
  if (mode === 'live') {
    connect({ onEvent, onStatus: (ok) => put('status', ok ? '' : 'Menunggu TikFinity…') });
  } else {
    put('status', 'Mode simulasi');
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  if (mode === 'simulasi') simulate(dt);
  if (mode) {
    const cold = game.hot <= 0;
    const served = game.update(dt);
    if (cold && game.hot > 0) ignite();
    if (served.length) {
      tone([880, 1175], 0.07, 'sine', 0.08);
      updateTop();
      if (mode === 'live') {
        try { localStorage.setItem(SAVE_KEY, JSON.stringify(game.save())); } catch { /* penyimpanan diblokir */ }
      }
    }
    updateBanner(dt);
    updateHud();
  }
  view.render(dt, game, stage.clientWidth, stage.clientHeight);
  requestAnimationFrame(frame);
}

addEventListener('keydown', (e) => {
  if (!mode) return;
  if (e.key === 'm' || e.key === 'M') muted = !muted;
  if ((e.key === 'r' || e.key === 'R') && !e.ctrlKey && !e.metaKey && confirm('Ulang skor dari nol?')) {
    game.sold = 0;
    game.scores.clear();
    try { localStorage.removeItem(SAVE_KEY); } catch { /* penyimpanan diblokir */ }
    updateTop();
  }
});
$('goLive').onclick = () => start('live');
$('goSim').onclick = () => start('simulasi');

document.fonts.load('60px "Lilita One"').finally(() => {
  view = createScene($('view'), $('labels'));
  fit();
  new ResizeObserver(fit).observe(stage);
  // Untuk OBS atau LIVE Studio: tambahkan #live atau #simulasi agar langsung mulai.
  if (location.hash === '#live' || location.hash === '#simulasi') start(location.hash.slice(1));
  requestAnimationFrame(frame);
});
