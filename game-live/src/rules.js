// Aturan game. Tidak menyentuh layar, supaya bisa dites sendiri.

// Angka yang boleh diubah sesuai ramainya live.
export const CONFIG = {
  maxPortions: 5,
  serveSeconds: 4, // waktu dasar melayani satu orang
  extraPortionSeconds: 0.8,
  eatSeconds: 9,
  seats: 6,
  maxQueue: 500,
  likeTarget: 500, // like untuk memenuhi meteran api
  hotSeconds: 20,
  hotSpeed: 2.5,
  treatDiamonds: 100, // gift senilai ini mentraktir semua yang antre
};

const WORDS = { satu: 1, sebungkus: 1, seporsi: 1, sepiring: 1, dua: 2, tiga: 3, empat: 4, lima: 5 };
const QTY = `(\\d{1,3}|${Object.keys(WORDS).join('|')})`;
const DISH = '(?:nasi\\s*kuning|nas?kun)';
const AFTER = new RegExp(`(?:^|\\s)${DISH}(?:nya)?\\s*x?\\s*${QTY}(?=$|\\s)`);
const BEFORE = new RegExp(`(?:^|\\s)${QTY}\\s*(?:porsi|bungkus|piring)?\\s*${DISH}(?=$|\\s)`);
const ALONE = new RegExp(`^${DISH}$`);

/** Jumlah porsi yang dipesan sebuah komentar, atau null bila bukan pesanan. */
export function parseOrder(text) {
  const t = String(text ?? '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  if (ALONE.test(t)) return 1;
  const m = t.match(AFTER) ?? t.match(BEFORE);
  if (!m) return null;
  const n = WORDS[m[1]] ?? Number(m[1]);
  return n >= 1 ? Math.min(n, CONFIG.maxPortions) : null;
}

export class Warung {
  constructor(config = {}, saved = {}) {
    this.cfg = { ...CONFIG, ...config };
    this.queue = []; // queue[0] sedang dilayani
    this.eating = []; // { ...pembeli, seat, left }
    this.progress = 0;
    this.likes = 0;
    this.hot = 0;
    this.sold = saved.sold ?? 0;
    this.scores = new Map(saved.scores ?? []); // user -> { name, portions }
    this.nextId = 1;
  }

  save() {
    return { sold: this.sold, scores: [...this.scores] };
  }

  isActive(user) {
    return this.queue.some((c) => c.user === user) || this.eating.some((c) => c.user === user);
  }

  order({ user, name, avatar }, qty) {
    if (this.isActive(user) || this.queue.length >= this.cfg.maxQueue) return null;
    const c = { id: this.nextId++, user, name, avatar, qty, vip: false };
    this.queue.push(c);
    return c;
  }

  like(count) {
    this.likes += count;
    this.#ignite();
  }

  /** Mengembalikan { treated }: jumlah orang yang ditraktir (0 bila gift kecil). */
  gift({ user, name, avatar }, diamonds) {
    let treated = 0;
    if (diamonds >= this.cfg.treatDiamonds) {
      for (const c of this.queue) {
        if (c.user === user) continue;
        c.qty += 1;
        treated++;
      }
      this.hot = Math.max(this.hot, this.cfg.hotSeconds);
    }
    const at = this.queue.findIndex((c) => c.user === user);
    if (at === 0) {
      this.queue[0].vip = true;
    } else {
      const c = at > 0
        ? this.queue.splice(at, 1)[0]
        : { id: this.nextId++, user, name, avatar, qty: 1, vip: false };
      // VIP lama tidak digeser mundur saat gift lagi.
      let to = Math.min(1, this.queue.length);
      while (to < this.queue.length && this.queue[to].vip && !(c.vip && to >= at)) to++;
      c.vip = true;
      this.queue.splice(to, 0, c);
    }
    return { treated };
  }

  speed() {
    const crowd = 1 + Math.min(this.queue.length / 12, 4);
    return crowd * (this.hot > 0 ? this.cfg.hotSpeed : 1);
  }

  serveTime(c) {
    return this.cfg.serveSeconds + (c.qty - 1) * this.cfg.extraPortionSeconds;
  }

  top(n = 3) {
    return [...this.scores.values()].sort((a, b) => b.portions - a.portions).slice(0, n);
  }

  /** Majukan waktu. Mengembalikan pembeli yang baru selesai dilayani. */
  update(dt) {
    for (const c of this.eating) c.left -= dt;
    this.eating = this.eating.filter((c) => c.left > 0);

    const served = [];
    const speed = this.speed();
    if (this.queue.length) this.progress += dt * speed;
    while (this.queue.length && this.progress >= this.serveTime(this.queue[0])) {
      this.progress -= this.serveTime(this.queue[0]);
      const c = this.queue.shift();
      this.sold += c.qty;
      const old = this.scores.get(c.user);
      this.scores.set(c.user, { name: c.name, portions: (old?.portions ?? 0) + c.qty });
      const seat = this.#freeSeat();
      if (seat >= 0) this.eating.push({ ...c, seat, left: this.cfg.eatSeconds });
      served.push({ ...c, seat });
    }
    if (!this.queue.length) this.progress = 0;

    this.hot = Math.max(0, this.hot - dt);
    this.#ignite();
    return served;
  }

  #freeSeat() {
    for (let i = 0; i < this.cfg.seats; i++) if (!this.eating.some((c) => c.seat === i)) return i;
    return -1;
  }

  #ignite() {
    if (this.hot > 0) {
      this.likes = Math.min(this.likes, this.cfg.likeTarget);
    } else if (this.likes >= this.cfg.likeTarget) {
      this.likes = Math.min(this.likes - this.cfg.likeTarget, this.cfg.likeTarget - 1);
      this.hot = this.cfg.hotSeconds;
    }
  }
}
