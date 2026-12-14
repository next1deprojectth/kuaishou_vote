// เก็บไฟล์หน้าเว็บไว้ในเครื่อง ให้เปิดครั้งถัดไปเร็วขึ้น
// - หน้าเว็บ (index.html): ดึงของใหม่ก่อน ถ้าเน็ตช้า/หลุดใช้ของที่เก็บไว้ → แก้เว็บแล้วทุกคนเห็นของใหม่
// - รูป + ฟอนต์: ใช้ของที่เก็บไว้ทันที แล้วค่อยอัปเดตเบื้องหลัง
// - ข้อมูลจาก Apps Script: ไม่เก็บที่นี่ (หน้าเว็บจัดการแคชเอง)
const CACHE = 'ks-v2';
const CORE = ['./', './index.html', './images/guide-copy.webp', './images/guide-use.webp'];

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

  // หน้าเว็บ: network-first, รอไม่เกิน 3 วินาที
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const res = await Promise.race([
          fetch(req, { cache: 'no-store' }), // ไม่ใช้แคชของเบราว์เซอร์ → ได้ไฟล์ล่าสุดเสมอ
          new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 3000))
        ]);
        cache.put('./index.html', res.clone());
        return res;
      } catch (err) {
        return (await cache.match('./index.html')) || (await cache.match('./')) || fetch(req);
      }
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
