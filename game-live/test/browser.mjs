// Uji halaman jadi di Chromium dengan TikFinity tiruan.
// node test/browser.mjs [folder-screenshot]
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const url = new URL('../warung-nasi-kuning.html', import.meta.url).href;
const shots = process.argv[2];
const browser = await chromium.launch();
const errors = [];
const open = async (hash = '', size = { width: 540, height: 960 }) => {
  const ctx = await browser.newContext({ viewport: size });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (d) => d.accept());
  return { page, go: () => page.goto(url + hash) };
};
const shot = (page, name) => shots && page.screenshot({ path: `${shots}/${name}.png` });

async function live() {
  const { page, go } = await open();
  let ws, connections = 0;
  await page.routeWebSocket(/21213/, (s) => { ws = s; connections++; });
  await go();
  await shot(page, 'mulai');
  await page.click('#goLive');
  await page.waitForFunction(() => document.querySelector('#status').textContent === '');
  const send = (event, name, data) => ws.send(JSON.stringify({ event, data: { uniqueId: name, nickname: name, ...data } }));
  const evil = '<img src=x onerror=alert(1)>NamaYangSangatPanjangSekali';
  send('chat', evil, { comment: 'nasi kuning dua' });
  for (const n of ['Rina', 'Budi', 'Sari']) send('chat', n, { comment: 'nasi kuning satu' });
  send('chat', 'Diam', { comment: 'enak nih' });
  send('gift', 'Sultan', { giftName: 'Rose', giftType: 1, diamondCount: 1, repeatCount: 1, repeatEnd: false });
  send('gift', 'Sultan', { giftName: 'Rose', giftType: 1, diamondCount: 1, repeatCount: 3, repeatEnd: true });
  await page.waitForFunction(() => document.querySelectorAll('.tag').length === 5);
  assert.equal(await page.locator('.tag .name').first().textContent(), evil);
  assert.equal(await page.locator('#labels img').count(), 0);
  assert.equal(await page.locator('.tag.vip .name').textContent(), 'Sultan');
  assert.match(await page.locator('#bannerText').textContent(), /Rose ×3/);
  await page.waitForTimeout(1200);
  await shot(page, 'gift');
  send('like', 'Rina', { likeCount: 510 });
  await page.waitForFunction(() => document.querySelector('#heat').textContent.includes('Masak kilat'));
  await page.waitForFunction(() => Number(document.querySelector('#sold').textContent) >= 2, null, { timeout: 40000 });
  const sold = Number(await page.locator('#sold').textContent());
  await ws.close();
  await page.waitForFunction(() => document.querySelector('#status').textContent.includes('Menunggu'));
  await page.waitForFunction(() => document.querySelector('#status').textContent === '', null, { timeout: 15000 });
  assert.equal(connections, 2, 'menyambung ulang');
  await page.reload();
  await page.click('#goLive');
  await page.waitForFunction((n) => Number(document.querySelector('#sold').textContent) >= n, sold);
  await page.keyboard.press('r');
  assert.match(await page.locator('#top').textContent(), /pertama/);
}

async function crowd() {
  const { page, go } = await open('#simulasi');
  await go();
  await page.waitForTimeout(25000);
  await shot(page, 'simulasi');
  assert.ok(await page.locator('.tag').count() <= 30);
  assert.ok(Number(await page.locator('#sold').textContent()) > 0);
}

try {
  await Promise.all([live(), crowd()]);
  assert.deepEqual(errors, []);
  console.log('OK');
} finally {
  await browser.close();
}
