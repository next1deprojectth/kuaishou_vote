/* ล็อกอินแอดมิน (เก็บใน browser) · ใส่ใน <head> ของทุกหน้า admin */
(function () {
  var N = ['bee', 'fah', 'pop', 'ting'], u = '';
  try { u = (localStorage.getItem('ks_admin') || '').trim().toLowerCase(); } catch (e) { }
  var page = location.pathname.split('/').pop() || '';
  if (N.indexOf(u) < 0) {
    document.documentElement.style.display = 'none';
    location.replace('./' + (page && page !== 'index.html' ? '?next=' + encodeURIComponent(page) : ''));
    return;
  }
  window.ADMIN = u;
  window.ADMIN_NAME = u.charAt(0).toUpperCase() + u.slice(1);
  document.addEventListener('DOMContentLoaded', function () {
    var b = document.querySelector('.bar');
    if (!b) return;
    var st = document.createElement('style');
    st.textContent = '.bar{position:relative}.bar .amenu{position:absolute;left:8px;top:50%;transform:translateY(-50%);color:#fff;text-decoration:none;font-size:12.5px;font-weight:800;background:rgba(255,255,255,.2);padding:4px 10px 4px 8px;border-radius:999px}.bar .aname{position:absolute;right:10px;top:50%;transform:translateY(-50%);font-size:11.5px;font-weight:700;opacity:.95;display:flex;align-items:center;gap:6px}.bar .aname img{width:24px;height:24px;border-radius:50%;object-fit:cover;border:1.5px solid #fff}@media (max-width:420px){.bar .aname{display:none}}';
    document.head.appendChild(st);
    var a = document.createElement('a'); a.className = 'amenu'; a.href = './'; a.textContent = '‹ เมนู';
    var n = document.createElement('span'); n.className = 'aname'; n.textContent = 'แอดบ้าน ' + window.ADMIN_NAME;
    var im = document.createElement('img'); im.src = '../images/admins/' + u + '.jpg'; im.alt = ''; n.insertBefore(im, n.firstChild);
    b.insertBefore(a, b.firstChild); b.appendChild(n);
  });
})();
