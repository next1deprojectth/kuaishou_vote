// เก็บไฟล์หน้าเว็บไว้ในเครื่อง ให้เปิดครั้งถัดไปเร็วขึ้น
// - หน้าเว็บ (index.html, copy.html): ดึงของใหม่ก่อน ถ้าเน็ตช้า/หลุดใช้ของที่เก็บไว้ (แยกเก็บทีละหน้า)
// - รูป + ฟอนต์: ใช้ของที่เก็บไว้ทันที แล้วค่อยอัปเดตเบื้องหลัง
// - ข้อมูลจาก Apps Script: ไม่เก็บที่นี่ (หน้าเว็บจัดการแคชเอง)
const CACHE = 'ks-v171';
const CORE = ['./', './index.html', './copy.html', './comments.html', './images/guide-copy.webp', './images/guide-use.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.endsWith('google.com') || url.hostname.endsWith('googleusercontent.com')) return; // Apps Script

  // หน้าเว็บ (รวม iframe): network-first, รอไม่เกิน 3 วินาที · เก็บตามชื่อหน้า ไม่สนพารามิเตอร์
  if (req.mode === 'navigate') {
    const page = url.origin + url.pathname;
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const res = await Promise.race([
          fetch(req),
          new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 3000))
        ]);
        if (res && res.ok) cache.put(page, res.clone());
        return res;
      } catch (err) {
        return (await cache.match(page)) || (await cache.match('./index.html')) || fetch(req);
      }
    })());
    return;
  }

  // ข้อมูลยอด (data/*.json): เอาของใหม่ก่อน ถ้าเน็ตหลุดใช้ของที่เก็บไว้
  if (url.origin === location.origin && url.pathname.endsWith('.json')) {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE), key = url.origin + url.pathname;
      try { const res = await fetch(req); if (res && res.ok) cache.put(key, res.clone()); return res; }
      catch (err) { return (await cache.match(key)) || Response.error(); }
    })());
    return;
  }

  // รูป ฟอนต์ ไฟล์อื่น: stale-while-revalidate
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req);
    const net = fetch(req).then(res => {
      if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
      return res;
    }).catch(() => hit);
    return hit || net;
  })());
});
