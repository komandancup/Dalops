import test from 'node:test';
import assert from 'node:assert/strict';
import { parseEvent } from '../src/tikfinity.js';

const ev = (event, data) => parseEvent(JSON.stringify({ event, data }));
const u = { userId: '1', uniqueId: 'rina', nickname: 'Rina', profilePictureUrl: 'https://x/y.webp' };
const who = { user: 'rina', name: 'Rina', avatar: 'https://x/y.webp' };

test('chat dan like', () => {
  assert.deepEqual(ev('chat', { ...u, comment: 'nasi kuning satu' }), { type: 'chat', who, text: 'nasi kuning satu' });
  assert.deepEqual(ev('like', { ...u, likeCount: 15 }), { type: 'like', who, count: 15 });
  assert.deepEqual(ev('chat', { user: u, comment: 'hai' }), { type: 'chat', who, text: 'hai' });
});

test('streak gift hanya dihitung saat selesai', () => {
  const g = { ...u, giftName: 'Rose', giftType: 1, diamondCount: 1 };
  assert.equal(ev('gift', { ...g, repeatCount: 1, repeatEnd: false }), null);
  assert.equal(ev('gift', { ...g, repeatCount: 5, repeatEnd: 0 }), null);
  assert.deepEqual(ev('gift', { ...g, repeatCount: 5, repeatEnd: true }), { type: 'gift', who, gift: 'Rose', count: 5, diamonds: 5 });
});

test('gift besar tanpa streak langsung dihitung', () => {
  const e = ev('gift', { ...u, giftName: 'Galaxy', giftType: 2, diamondCount: 1000, repeatCount: 1, repeatEnd: false });
  assert.equal(e.diamonds, 1000);
});

test('pesan rusak atau tak dikenal diabaikan', () => {
  for (const raw of ['', 'x', 'null', '[]', '{"event":"chat"}', '{"event":"chat","data":{}}']) assert.equal(parseEvent(raw), null, raw);
  assert.equal(ev('roomUser', u), null);
  assert.equal(ev('chat', { uniqueId: 'a', comment: 'x', profilePictureUrl: 'javascript:1' }).who.avatar, '');
});
