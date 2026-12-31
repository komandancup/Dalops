import test from 'node:test';
import assert from 'node:assert/strict';
import { parseOrder, Warung } from '../src/rules.js';

const who = (n) => ({ user: n, name: n.toUpperCase(), avatar: '' });
const run = (w, s) => { const out = []; for (let i = 0; i < s * 10; i++) out.push(...w.update(0.1)); return out; };

test('komentar pesanan', () => {
  const cases = {
    'nasi kuning satu': 1, 'Nasi Kuning 2': 2, 'NASIKUNING 3!!': 3, 'bu, nasi kuning dua ya': 2,
    '2 nasi kuning': 2, 'tiga bungkus nasi kuning': 3, 'naskun 4': 4, 'nakun satu': 1, 'nasi kuning': 1,
    'nasi kuning x2': 2, 'nasi kuning 99': 5, '🍛 nasi kuning satu 🍛': 1,
    'nasi kuning enak': null, 'nasi kuning 0': null, 'nasi kuning 10rb': null, 'bakso satu': null,
    'halo': null, '': null,
  };
  for (const [text, want] of Object.entries(cases)) assert.equal(parseOrder(text), want, text);
  assert.equal(parseOrder(undefined), null);
});

test('satu pesanan aktif sampai selesai makan', () => {
  const w = new Warung();
  assert.ok(w.order(who('rina'), 1));
  assert.equal(w.order(who('rina'), 2), null);
  assert.equal(run(w, 5).length, 1);
  assert.equal(w.order(who('rina'), 1), null, 'masih makan');
  run(w, 10);
  assert.ok(w.order(who('rina'), 1));
});

test('skor, urutan, dan simpan ulang', () => {
  const w = new Warung();
  w.order(who('a'), 1); w.order(who('b'), 5); w.order(who('c'), 3);
  assert.deepEqual(run(w, 40).map((c) => c.user), ['a', 'b', 'c']);
  assert.equal(w.sold, 9);
  assert.deepEqual(w.top(2), [{ name: 'B', portions: 5 }, { name: 'C', portions: 3 }]);
  const again = new Warung({}, JSON.parse(JSON.stringify(w.save())));
  assert.equal(again.sold, 9);
  assert.deepEqual(again.top(1), w.top(1));
});

test('like memenuhi meteran lalu masak kilat', () => {
  const w = new Warung();
  const base = w.speed();
  w.like(499); assert.equal(w.hot, 0);
  w.like(11); assert.equal(w.hot, 20); assert.equal(w.likes, 10);
  assert.ok(w.speed() > base);
  w.like(9999); assert.equal(w.likes, 500, 'ditahan selama masak kilat');
  run(w, 21); assert.ok(w.hot > 18, 'menyala lagi dari like yang ditahan');
});

test('gift membuat VIP di depan tanpa menyela yang sedang dilayani', () => {
  const w = new Warung();
  ['a', 'b', 'c'].forEach((n) => w.order(who(n), 1));
  w.gift(who('v1'), 1); w.gift(who('v2'), 1);
  assert.deepEqual(w.queue.map((c) => c.user), ['a', 'v1', 'v2', 'b', 'c']);
  w.gift(who('c'), 1);
  assert.deepEqual(w.queue.map((c) => c.user), ['a', 'v1', 'v2', 'c', 'b'], 'pindah, bukan dobel');
  w.gift(who('v1'), 1);
  assert.deepEqual(w.queue.map((c) => c.user), ['a', 'v1', 'v2', 'c', 'b'], 'gift lagi tidak merugikan');
  w.gift(who('a'), 1);
  assert.equal(w.queue[0].vip, true);
  assert.equal(w.queue.length, 5);
});

test('gift di warung kosong', () => {
  const w = new Warung();
  assert.deepEqual(w.gift(who('v'), 500), { treated: 0 });
  assert.equal(w.queue.length, 1);
});

test('gift besar mentraktir semua', () => {
  const w = new Warung();
  w.order(who('a'), 1); w.order(who('b'), 5);
  assert.deepEqual(w.gift(who('v'), 100), { treated: 2 });
  assert.deepEqual(w.queue.map((c) => c.qty), [2, 1, 6]);
  assert.ok(w.hot > 0);
});

test('ratusan pesanan tetap habis dan meja tidak dobel', () => {
  const w = new Warung();
  for (let i = 0; i < 700; i++) w.order(who('u' + i), 1);
  assert.equal(w.queue.length, 500);
  let served = 0;
  for (let i = 0; i < 9000; i++) {
    served += w.update(0.1).length;
    const seats = w.eating.map((c) => c.seat);
    assert.equal(new Set(seats).size, seats.length);
    assert.ok(seats.length <= 6);
  }
  assert.equal(served, 500);
});
