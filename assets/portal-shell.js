/* CGA Portal shell: section navigation, client quick actions and visual refinements.
   Works on top of portal.html, locker.js and attendance.js without changing their logic. */
(function () {
  var app = document.getElementById('cp-app');
  if (!app) { return; }
  app.setAttribute('data-noinl', '');

  var css = [
    /* page chrome while a dashboard is open */
    'body.cp-dash .page-hero,body.cp-dash .tm-hero{display:none}',
    'body.cp-dash{background:#f3f6f9}',
    'body.cp-dash main,body.cp-dash .cp-wrap{background:transparent}',
    '#cps-shell{display:block}','body.cp-dash .cp-sec{max-width:1340px;padding-top:18px!important}',
    'body.cp-dash #cps-shell{display:grid;grid-template-columns:236px minmax(0,1fr);gap:26px;align-items:start}',
    '#cps-nav{display:none}',
    'body.cp-dash #cps-nav{display:block;position:sticky;top:92px;background:#fff;border:1px solid #e1e8ee;border-radius:16px;padding:14px 10px;box-shadow:0 1px 2px rgba(16,42,67,.04)}',
    '#cps-nav .cps-brand{display:flex;align-items:center;gap:10px;padding:4px 8px 12px;margin-bottom:6px;border-bottom:1px solid #edf1f5}',
    '#cps-nav .cps-av{width:38px;height:38px;border-radius:11px;background:#0b2d4a;color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center;font-size:1.05rem;flex:none}',
    '#cps-nav .cps-who b{display:block;font-size:.92rem;color:#0b2d4a;line-height:1.2}',
    '#cps-nav .cps-who span{display:block;font-size:.72rem;color:#6b7c88;text-transform:uppercase;letter-spacing:.08em;margin-top:2px}',
    '#cps-nav .cps-cap{font-size:.68rem;letter-spacing:.12em;text-transform:uppercase;color:#8a9aa6;padding:10px 10px 6px}',
    '#cps-nav a{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:10px;color:#34495a;text-decoration:none;font-size:.9rem;font-weight:500;line-height:1.25;margin:1px 0}',
    '#cps-nav a:hover{background:#f1f5f8;color:#0b2d4a}',
    '#cps-nav a.on{background:#0b2d4a;color:#fff}',
    '#cps-nav a.on .cps-ic{color:#fff;background:rgba(255,255,255,.14)}',
    '#cps-nav .cps-ic{width:26px;height:26px;border-radius:8px;background:#eef3f7;color:#005176;display:flex;align-items:center;justify-content:center;flex:none}',
    '#cps-nav .cps-ic svg{width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '#cps-nav .cps-help{margin:12px 6px 2px;padding:12px;border-radius:12px;background:#f6f9fb;border:1px solid #e6edf2;font-size:.8rem;color:#4b5d6b;line-height:1.45}',
    '#cps-nav .cps-help a{display:inline;padding:0;color:#005176;font-weight:700;background:none}',
    /* main column */
    'body.cp-dash #cp-app{display:flex;flex-direction:column;min-width:0}',
    'body.cp-dash #cp-app>*{order:0}',
    'body.cp-dash #cp-app>.cp-card[style*="fff4e0"]{order:-5}',
    'body.cp-dash #cp-app>.cp-hero{order:-4}',
    'body.cp-dash #cp-app>#cps-quick{order:-3}',
    'body.cp-dash #cp-app>.cp-kpis{order:-2}',
    'body.cp-dash .cp-hero{border-radius:18px;padding:22px 24px;background:linear-gradient(115deg,#082236 0%,#0b2d4a 45%,#005176 100%);box-shadow:0 10px 30px -18px rgba(8,34,54,.7)}',
    'body.cp-dash .cp-hero:after{background:radial-gradient(circle,rgba(75,189,216,.28),rgba(75,189,216,0) 70%)}',
    
    'body.cp-dash .cp-hero h2{font-size:1.45rem;letter-spacing:.2px}',
    'body.cp-dash .cp-card{border:1px solid #e1e8ee;border-radius:16px;box-shadow:0 1px 2px rgba(16,42,67,.04);padding:1.35rem 1.5rem;scroll-margin-top:96px}',
    'body.cp-dash .cp-card>h2,body.cp-dash .lk-h h2{font-size:1.12rem!important;color:#0b2d4a;letter-spacing:.1px}',
    'body.cp-dash #cp-app .cp-kpis{gap:12px;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));scroll-margin-top:96px}',
    'body.cp-dash .cp-kpi{border-radius:14px;border:1px solid #e1e8ee;box-shadow:0 1px 2px rgba(16,42,67,.04)}',
    'body.cp-dash .cp-tabs{background:#fff;border:1px solid #e1e8ee;border-radius:14px;padding:6px;gap:4px;scroll-margin-top:96px}',
    'body.cp-dash .cp-tab{border:0;border-radius:10px;padding:.55rem 1rem;color:#4b5d6b}',
    'body.cp-dash .cp-tab.on{background:#0b2d4a;color:#fff}',
    'body.cp-dash .cp-tbl th{background:#f4f7f9;color:#40525f;font-weight:600;font-size:.8rem;text-transform:none}',
    'body.cp-dash .cp-tbl td,body.cp-dash .cp-tbl th{padding:.6rem .7rem;border-bottom:1px solid #edf1f5}',
    'body.cp-dash .cp-tbl tr:hover td{background:#fafcfd}',
    'body.cp-dash .cp-btn{border-radius:10px}',
    'body.cp-dash .cp-in{border-radius:10px;border-color:#cfdbe3}',
    'body.cp-dash .cp-in:focus{outline:none;border-color:#005176;box-shadow:0 0 0 3px rgba(0,81,118,.12)}',
    'body.cp-dash .cp-eng{border-radius:14px;border-color:#e1e8ee}',
    /* client quick actions */
    '#cps-quick{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:0 0 1.1rem}',
    '#cps-quick a{display:flex;gap:12px;align-items:center;background:#fff;border:1px solid #e1e8ee;border-radius:14px;padding:14px 16px;text-decoration:none;color:#0b2d4a;transition:border-color .15s,box-shadow .15s,transform .15s}',
    '#cps-quick a:hover{border-color:#005176;box-shadow:0 10px 24px -18px rgba(0,81,118,.6);transform:translateY(-1px)}',
    '#cps-quick .q-ic{width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;flex:none}',
    '#cps-quick .q-ic svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '#cps-quick b{display:block;font-size:.93rem;line-height:1.2}',
    '#cps-quick span{display:block;font-size:.78rem;color:#6b7c88;margin-top:2px}',
    /* mobile */
    '@media(max-width:980px){body.cp-dash #cps-shell{display:block;padding:12px 12px 40px}',
    'body.cp-dash #cps-nav{position:sticky;top:64px;z-index:20;display:flex;gap:6px;overflow-x:auto;padding:8px;border-radius:14px;margin-bottom:12px;-webkit-overflow-scrolling:touch;scrollbar-width:none}',
    'body.cp-dash #cps-nav::-webkit-scrollbar{display:none}',
    '#cps-nav .cps-brand,#cps-nav .cps-cap,#cps-nav .cps-help{display:none}',
    '#cps-nav a{white-space:nowrap;padding:7px 11px;font-size:.84rem;margin:0;flex:none}',
    '#cps-nav .cps-ic{width:22px;height:22px}',
    '#cps-quick{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}','#cps-quick a{flex-direction:column;align-items:flex-start;gap:8px;padding:12px}','#cps-quick span{display:none}','#cps-quick b{font-size:.88rem}',
    'body.cp-dash .cp-card{padding:1.05rem 1rem}','body.cp-dash .cp-hero{padding:16px}','body.cp-dash .cp-hero h2{font-size:1.15rem}','body.cp-dash .cp-hero-sub{font-size:.82rem}','body.cp-dash .cp-when{display:none}','body.cp-dash .cp-hero-r{width:100%;flex-direction:row;justify-content:flex-start}}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'cps-css'; st.textContent = css; document.head.appendChild(st);

  var ICON = {
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    work: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14c3 0 5 2 5 5"/>',
    doc: '<path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h6"/>',
    rupee: '<path d="M6 4h12M6 9h12M6 4c6 0 7 5 0 5h-0l8 11"/>',
    gift: '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8c-2-4-6-4-6-1s6 1 6 1zm0 0c2-4 6-4 6-1s-6 1-6 1z"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    sign: '<path d="M3 17c3-1 4-5 6-5s1 4 3 4 3-3 4-3 2 2 5 2"/><path d="M3 21h18"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
    chat: '<path d="M21 12a8 8 0 01-11.5 7.2L4 21l1.8-5.5A8 8 0 1121 12z"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    team: '<circle cx="12" cy="7" r="3"/><path d="M5 21c0-3.9 3.1-7 7-7s7 3.1 7 7"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'
  };
  function svg(k) { return '<svg viewBox="0 0 24 24">' + (ICON[k] || ICON.grid) + '</svg>'; }
  function iconFor(t) {
    t = t.toLowerCase();
    if (/attendance|kaun kahan/.test(t)) { return 'clock'; }
    if (/service|kaam|engagement/.test(t)) { return 'work'; }
    if (/workspace|client desk|group/.test(t)) { return 'users'; }
    if (/document|locker/.test(t)) { return 'doc'; }
    if (/payment|invoice|dues/.test(t)) { return 'rupee'; }
    if (/bachat|refer/.test(t)) { return 'gift'; }
    if (/calendar|due date/.test(t)) { return 'cal'; }
    if (/sign|documentation|engagement terms/.test(t)) { return 'sign'; }
    if (/login|vault|credential/.test(t)) { return 'lock'; }
    if (/format/.test(t)) { return 'doc'; }
    if (/team|staff/.test(t)) { return 'team'; }
    if (/overview|summary/.test(t)) { return 'chart'; }
    return 'grid';
  }
  function short(t) {
    t = String(t || '').replace(/\s+/g, ' ').trim();
    var map = [[/^CGA ne aapke liye kya bachaya/i, 'Meri bachat'], [/^Apne jaan-pehchaan/i, 'Refer kariye'], [/^Meri signed/i, 'Signed documents'], [/^Client Documentation sign/i, 'Sign karna baaki'],
      [/^Mera compliance calendar/i, 'Compliance calendar'], [/^Payment history/i, 'Payments'], [/^Meri services/i, 'Meri services'], [/^Aaj ki attendance/i, 'Attendance'], [/^Aaj kaun kahan/i, 'Team aaj'],
      [/^Client ki bachat aur referrals/i, 'Bachat & Referrals'], [/^CGA Formats Library/i, 'Formats'], [/^Staff ka kaam/i, 'Staff ka kaam'], [/^Kisi ka bhi dashboard/i, 'Kisi ka dashboard'], [/^Team members/i, 'Team']];
    for (var i = 0; i < map.length; i++) { if (map[i][0].test(t)) { return map[i][1]; } }
    t = t.replace(/\(.*?\)/g, '').replace(/[—–:].*$/, '').trim();
    return t.length > 26 ? t.slice(0, 25) + '…' : t;
  }

  var shell, nav, quickDone = false, building = false;
  function ensureShell() {
    if (document.getElementById('cps-shell')) { return; }
    shell = document.createElement('div'); shell.id = 'cps-shell';
    nav = document.createElement('nav'); nav.id = 'cps-nav'; nav.setAttribute('aria-label', 'Dashboard sections');
    app.parentNode.insertBefore(shell, app);
    shell.appendChild(nav); shell.appendChild(app);
  }

  function role() { var b = app.querySelector('.cp-hero .cp-badge'); return b ? b.textContent.trim().toLowerCase() : ''; }

  function quick() {
    if (role() !== 'client' || document.getElementById('cps-quick')) { return; }
    var q = document.createElement('div'); q.id = 'cps-quick';
    var items = [
      ['#cp-locker', 'doc', '#e8f1f7', '#005176', 'Document bhejiye', 'Bill, statement, notice'],
      ['#cps-services', 'work', '#eef4ea', '#2f6b1f', 'Kaam ka status', 'Har service ka step'],
      ['#cv-box', 'gift', '#fdf3e3', '#8a5a00', 'Bachat & refer', 'Aapki bachat, ₹500 credit'],
      ['https://wa.me/918860084000?text=PORTAL', 'chat', '#e7f7ee', '#13803d', 'CGA se baat', 'WhatsApp 88600 84000']
    ];
    q.innerHTML = items.map(function (x) {
      var ext = /^https?:/.test(x[0]);
      return '<a href="' + x[0] + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '><i class="q-ic" style="background:' + x[2] + ';color:' + x[3] + '">' + svg(x[1]) + '</i><div><b>' + x[4] + '</b><span>' + x[5] + '</span></div></a>';
    }).join('');
    var hero = app.querySelector('.cp-hero');
    if (hero) { hero.parentNode.insertBefore(q, hero.nextSibling); }
  }

  function build() {
    if (building) { return; }
    building = true;
    try {
      var hero = app.querySelector('.cp-hero');
      if (!hero) { document.body.classList.remove('cp-dash'); if (nav) { nav.innerHTML = ''; } building = false; return; }
      document.body.classList.add('cp-dash');
      ensureShell();
      quick();
      var r = role();
      if (r === 'client') {
        Array.prototype.forEach.call(app.children, function (el) {
          if (el.classList.contains('cp-hero') || el.id === 'cps-quick' || el.classList.contains('cp-kpis')) { return; }
          var h = el.querySelector('h2'), t = h ? h.textContent : '';
          var o = /Meri services/i.test(t) ? 1 : (/sign karna baaki/i.test(t) ? 0 : (el.id === 'cv-box' ? 2 : (el.id === 'cp-locker' ? 3 : 4)));
          el.style.order = o;
        });
      }
      var kids = Array.prototype.slice.call(app.children).sort(function (a, b) { return (Number(a.style.order) || 0) - (Number(b.style.order) || 0); });
      var items = [];
      var k = app.querySelector('.cp-kpis');
      if (k) { k.id = k.id || 'cps-overview'; items.push(['#' + k.id, 'Overview', 'chart']); }
      kids.forEach(function (el, i) {
        if (el.classList.contains('cp-hero') || el.classList.contains('cp-kpis') || el.id === 'cps-quick') { return; }
        var label = '';
        if (el.classList.contains('cp-tabs')) { label = r === 'admin' || r === 'senior' ? 'Kaam aur tools' : 'Mera kaam'; }
        else if (el.id === 'atWrap') { label = 'Aaj ki attendance'; }
        else {
          if (el.classList.contains('cp-eng')) { return; }
          var h = el.querySelector('h2');
          if (!h) { return; }
          label = h.textContent;
        }
        var s = short(label);
        if (!s) { return; }
        if (/meri services/i.test(s)) { el.id = 'cps-services'; }
        if (!el.id) { el.id = 'cps-s' + i; }
        if (items.some(function (x) { return x[1] === s; })) { return; }
        items.push(['#' + el.id, s, iconFor(label)]);
      });
      var nm = (hero.querySelector('h2') || {}).textContent || '';
      var first = nm.split(',').pop().trim();
      var html = '<div class="cps-brand"><div class="cps-av">' + (first.charAt(0) || 'C').toUpperCase() + '</div><div class="cps-who"><b>' + first.replace(/[<>]/g, '') + '</b><span>' + (r || 'portal') + '</span></div></div>'
        + '<div class="cps-cap">Dashboard</div>'
        + items.map(function (x) { return '<a href="' + x[0] + '" data-cps="' + x[0] + '"><i class="cps-ic">' + svg(x[2]) + '</i><span>' + x[1] + '</span></a>'; }).join('')
        + (r === 'client' ? '<div class="cps-help">Koi sawal? <a href="https://wa.me/918860084000?text=PORTAL" target="_blank" rel="noopener">WhatsApp kariye</a> ya call: <b>+91 88600 84000</b></div>' : '');
      if (nav.getAttribute('data-sig') !== html) { nav.innerHTML = html; nav.setAttribute('data-sig', html); spy(); }
    } catch (e) { /* never break the portal */ }
    building = false;
  }

  var io;
  function spy() {
    if (io) { io.disconnect(); }
    if (!('IntersectionObserver' in window)) { return; }
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          var id = '#' + e.target.id;
          Array.prototype.forEach.call(nav.querySelectorAll('a[data-cps]'), function (a) { a.classList.toggle('on', a.getAttribute('data-cps') === id); });
          var on = nav.querySelector('a.on'); if (on && window.innerWidth <= 980) { nav.scrollLeft = on.offsetLeft - 40; }
        }
      });
    }, { rootMargin: '-110px 0px -60% 0px', threshold: 0 });
    Array.prototype.forEach.call(nav.querySelectorAll('a[data-cps]'), function (a) { var t = document.querySelector(a.getAttribute('data-cps')); if (t) { io.observe(t); } });
  }

  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('#cps-nav a[data-cps], #cps-quick a[href^="#"]');
    if (!a) { return; }
    var t = document.querySelector(a.getAttribute('href'));
    if (t) { ev.preventDefault(); t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });

  var tmr;
  new MutationObserver(function () { clearTimeout(tmr); tmr = setTimeout(build, 120); }).observe(app, { childList: true, subtree: true });
  build();
})();
