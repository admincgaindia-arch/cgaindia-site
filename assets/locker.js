/* CGA Client Workspace (portal): documents grouped by client + encrypted portal-login vault.
   Staff/admin: client list -> client page with Documents and Portal logins tabs.
   Client: own documents by service + portal logins CGA has chosen to share. */
(function () {
  var DOCS = 'https://cga.app.n8n.cloud/webhook/cga-portal-docs';
  var VAULT = 'https://cga.app.n8n.cloud/webhook/cga-portal-vault';
  var HUB = 'https://cga.app.n8n.cloud/webhook/cga-portal-hub';
  var KEY = 'cga_portal_session';
  var MAX = 8 * 1024 * 1024;
  var app = document.getElementById('cp-app');
  if (!app) { return; }
  var S = { docs: null, clients: null, portals: [], sel: null, tab: 'docs', creds: {}, q: '', upOpen: false, credForm: null, flash: null, revealed: {}, myCreds: null, loading: false, ents: null, ent: '', ctab: 'docs', groups: null, gview: false, gform: null, hub: null, hubC: {}, hubSum: null, ftypes: [], rtypes: [], hform: null, openT: '', upFor: null };

  var css = document.createElement('style');
  css.textContent = [
    '#cp-locker .lk-h{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:.6rem}',
    '#cp-locker h2{margin:0;font-size:1.2rem}#cp-locker h3{margin:0;font-size:1.05rem}',
    '#cp-locker .lk-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:.75rem;margin-top:.8rem}',
    '#cp-locker .lk-cc{border:1px solid var(--cp-line);border-radius:12px;padding:.85rem .95rem;background:#fff;cursor:pointer;text-align:left;font:inherit;transition:box-shadow .15s,border-color .15s;width:100%}',
    '#cp-locker .lk-cc:hover,#cp-locker .lk-cc:focus{border-color:var(--cp-navy);box-shadow:0 4px 16px rgba(0,41,61,.08);outline:none}',
    '#cp-locker .lk-av{display:inline-flex;align-items:center;justify-content:center;width:2.2rem;height:2.2rem;border-radius:50%;background:#e3f3f9;color:var(--cp-navy);font-weight:800;margin-right:.6rem;flex:none}',
    '#cp-locker .lk-ct{display:flex;align-items:center;min-width:0}#cp-locker .lk-ct b{display:block;color:#1d2a33;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '#cp-locker .lk-ct small{display:block;color:var(--cp-mute);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.78rem}',
    '#cp-locker .lk-chips{display:flex;flex-wrap:wrap;gap:.35rem;margin-top:.6rem}',
    '#cp-locker .lk-chip{font-size:.72rem;font-weight:700;padding:.15rem .5rem;border-radius:999px;background:#eef4f7;color:var(--cp-navy)}',
    '#cp-locker .lk-chip.w{background:#fff4e0;color:#8a5a00}',
    '#cp-locker .lk-tabs{display:flex;gap:.3rem;border-bottom:1px solid var(--cp-line);margin:.9rem 0 .8rem}',
    '#cp-locker .lk-tab{background:none;border:0;border-bottom:3px solid transparent;padding:.55rem .8rem;font:inherit;font-weight:700;color:var(--cp-mute);cursor:pointer}',
    '#cp-locker .lk-tab.on{color:var(--cp-navy);border-bottom-color:var(--cp-navy)}',
    '#cp-locker .lk-grp{margin:1rem 0 .3rem;font-weight:700;color:var(--cp-navy);font-size:.92rem}',
    '#cp-locker .lk-secs{display:flex;flex-wrap:wrap;gap:.4rem;margin:.7rem 0 .8rem}',
    '#cp-locker .lk-sc{border:1px solid var(--cp-line);background:#fff;border-radius:999px;padding:.4rem .8rem;font:inherit;font-size:.82rem;font-weight:700;color:var(--cp-navy);cursor:pointer;min-height:36px}',
    '#cp-locker .lk-sc.on{background:var(--cp-navy);color:#fff;border-color:var(--cp-navy)}',
    '#cp-locker .lk-sc i{font-style:normal;margin-right:.25rem}',
    '#cp-locker .lk-sc small{opacity:.75;margin-left:.3rem;font-weight:600}',
    '#cp-locker .lk-sec{border:1px solid var(--cp-line);border-radius:14px;margin:0 0 .7rem;background:#fff;overflow:hidden}',
    '#cp-locker .lk-sec>summary{list-style:none;cursor:pointer;padding:.8rem 1rem;display:flex;align-items:center;gap:.6rem;font-weight:700;color:var(--cp-navy);background:#f6fafc;min-height:48px}',
    '#cp-locker .lk-sec>summary::-webkit-details-marker{display:none}',
    '#cp-locker .lk-sec>summary .lk-si{font-size:1.2rem}',
    '#cp-locker .lk-sec>summary .lk-sn{margin-left:auto;font-size:.78rem;background:#e3f3f9;border-radius:999px;padding:.1rem .6rem}',
    '#cp-locker .lk-secb{padding:.6rem .8rem .2rem}',
    '#cp-locker .lk-kyc{display:flex;flex-wrap:wrap;gap:.4rem;margin:.2rem 0 .7rem}',
    '#cp-locker .lk-kc{font-size:.8rem;border-radius:999px;padding:.3rem .7rem;border:1px solid var(--cp-line);background:#fff}',
    '#cp-locker .lk-kc.ok{background:#e6f6ec;border-color:#bfe5cc;color:#17773f}',
    '#cp-locker .lk-kc.no{background:#fff4e0;border-color:#f1d29a;color:#8a5a00;cursor:pointer;font-weight:700}',
    '#cp-locker .lk-rt{font:inherit;font-size:.75rem;border:1px solid var(--cp-line);border-radius:8px;padding:.2rem .3rem;max-width:12rem}',
    '#cp-locker .lk-prog{font-size:.85rem;color:var(--cp-navy);margin-top:.4rem}',
    '#cp-locker .lk-doc{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:.5rem;border:1px solid var(--cp-line);border-radius:10px;padding:.7rem .85rem;margin:0 0 .5rem;background:#fff}',
    '#cp-locker .lk-doc b{display:block;font-size:.95rem;color:#1d2a33;word-break:break-word}',
    '#cp-locker .lk-ic{display:inline-block;width:2.1rem;height:2.1rem;line-height:2.1rem;text-align:center;border-radius:8px;background:#e3f3f9;color:var(--cp-navy);font-weight:800;font-size:.62rem;margin-right:.6rem;flex:none}',
    '#cp-locker .lk-l{display:flex;align-items:center;min-width:0;flex:1 1 15rem}',
    '#cp-locker .lk-cat{display:inline-block;padding:.1rem .5rem;border-radius:999px;background:#eef4f7;color:var(--cp-navy);font-size:.7rem;font-weight:700;margin-right:.35rem}',
    '#cp-locker .lk-cat.ack{background:#e6f6ec;color:#17773f}#cp-locker .lk-cat.cli{background:#fff4e0;color:#8a5a00}',
    '#cp-locker .lk-up{background:#f6fafc;border:1px dashed #c9d6de;border-radius:12px;padding:.9rem 1rem;margin:.9rem 0}',
    '#cp-locker .lk-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:0 .8rem}',
    '#cp-locker .lk-empty{background:#f6fafc;border-radius:10px;padding:1rem;color:var(--cp-mute);font-size:.9rem;margin-top:.6rem}',
    '#cp-locker .lk-back{background:none;border:0;color:var(--cp-navy);font:inherit;font-weight:700;cursor:pointer;padding:0;margin:0 0 .6rem}',
    '#cp-locker .lk-cr{border:1px solid var(--cp-line);border-radius:10px;padding:.75rem .9rem;margin:0 0 .55rem;background:#fff;display:grid;grid-template-columns:minmax(150px,1.1fr) minmax(150px,1fr) minmax(170px,1.2fr) auto;gap:.5rem .9rem;align-items:center}',
    '@media(max-width:760px){#cp-locker .lk-cr{grid-template-columns:1fr}}',
    '#cp-locker .lk-k{font-size:.7rem;color:var(--cp-mute);text-transform:uppercase;letter-spacing:.04em;display:block}',
    '#cp-locker .lk-v{font-weight:700;color:#1d2a33;word-break:break-all}',
    '#cp-locker .lk-pw{font-family:ui-monospace,Menlo,Consolas,monospace;font-weight:700;letter-spacing:.06em}',
    '#cp-locker .lk-sw{display:inline-flex;align-items:center;gap:.4rem;font-size:.8rem;font-weight:700;color:var(--cp-mute);cursor:pointer;user-select:none}',
    '#cp-locker .lk-sw input{appearance:none;-webkit-appearance:none;width:2.3rem;height:1.3rem;border-radius:999px;background:#c9d6de;position:relative;cursor:pointer;margin:0;transition:background .15s}',
    '#cp-locker .lk-sw input:after{content:"";position:absolute;top:.15rem;left:.15rem;width:1rem;height:1rem;border-radius:50%;background:#fff;transition:left .15s}',
    '#cp-locker .lk-sw input:checked{background:#17773f}#cp-locker .lk-sw input:checked:after{left:1.15rem}',
    '#cp-locker .lk-sw.on{color:#17773f}',
    '#cp-locker .lk-note{font-size:.8rem;color:var(--cp-mute);margin-top:.2rem}',
    '#cp-locker .lk-hero{background:linear-gradient(135deg,#00293d 0%,#005176 60%,#0b6f99 100%);color:#fff;border-radius:14px;padding:1.2rem 1.3rem;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:1rem}',
    '#cp-locker .lk-hero h2{color:#fff;font-size:1.3rem}#cp-locker .lk-hero p{margin:.25rem 0 0;color:#cfe8f2;font-size:.9rem}',
    '#cp-locker .lk-stats{display:flex;gap:.6rem;flex-wrap:wrap}#cp-locker .lk-stat{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);border-radius:12px;padding:.55rem .9rem;min-width:88px;text-align:center}',
    '#cp-locker .lk-stat b{display:block;font-size:1.35rem;color:#fff}#cp-locker .lk-stat span{font-size:.72rem;color:#cfe8f2;text-transform:uppercase;letter-spacing:.05em}',
    '#cp-locker .lk-ents{display:flex;gap:.45rem;flex-wrap:wrap;margin:1rem 0 .2rem}',
    '#cp-locker .lk-ent{border:1px solid var(--cp-line);background:#fff;border-radius:999px;padding:.4rem .85rem;font:inherit;font-size:.85rem;font-weight:700;color:#1d2a33;cursor:pointer}',
    '#cp-locker .lk-ent small{font-weight:600;color:var(--cp-mute);margin-left:.3rem}#cp-locker .lk-ent.on{background:var(--cp-navy);border-color:var(--cp-navy);color:#fff}#cp-locker .lk-ent.on small{color:#cfe8f2}',
    '#cp-locker details.lk-fy{border:1px solid var(--cp-line);border-radius:12px;margin:0 0 .6rem;background:#fbfdfe}',
    '#cp-locker details.lk-fy>summary{cursor:pointer;list-style:none;padding:.75rem .95rem;font-weight:800;color:var(--cp-navy);display:flex;justify-content:space-between;align-items:center}',
    '#cp-locker details.lk-fy>summary::-webkit-details-marker{display:none}#cp-locker details.lk-fy>summary:after{content:"+";font-size:1.1rem}#cp-locker details.lk-fy[open]>summary:after{content:"-"}',
    '#cp-locker details.lk-fy .lk-fyb{padding:0 .8rem .4rem}',
    '#cp-locker .lk-ap{display:inline-block;font-size:.7rem;font-weight:700;padding:.1rem .45rem;border-radius:6px;margin-right:.35rem;background:#fff4e0;color:#8a5a00}#cp-locker .lk-ap.r{background:#fde8e8;color:#b3261e}',
    '#cp-locker .lk-pend{border:2px solid #f1d29a;background:#fffaf0;border-radius:14px;padding:.8rem 1rem;margin:.9rem 0}',
    '#cp-locker .lk-pend h3{color:#8a5a00}',
    '#cp-locker .lk-dir{margin-top:.9rem;border:2px solid #cfe3ee;background:#f7fbfd}#cp-locker .lk-dr{margin-top:.5rem}#cp-locker .lk-dr .lk-drow{display:flex;justify-content:space-between;align-items:center;gap:.6rem;flex-wrap:wrap;padding:.55rem .7rem;border:1px solid #e3ecf1;border-radius:10px;background:#fff;margin:.35rem 0}#cp-locker .lk-drow small{display:block;color:#5a6b76}',
    '#cp-locker .lk-srch{margin-top:.35rem;border:1px solid #dbe5ea;border-radius:10px;max-height:260px;overflow:auto;background:#fff}#cp-locker .lk-srch:empty{display:none}#cp-locker .lk-srch button{display:block;width:100%;text-align:left;border:0;border-bottom:1px solid #eef3f5;background:#fff;padding:.55rem .75rem;font:inherit;cursor:pointer}#cp-locker .lk-srch button:hover,#cp-locker .lk-srch button.on{background:#e3f3f9}#cp-locker .lk-srch button[disabled]{color:#8a97a0;cursor:not-allowed}#cp-locker .lk-srch small{display:block;color:#5a6b76}',
    '#cp-locker .lk-who{display:inline-block;font-size:.7rem;font-weight:700;padding:.1rem .45rem;border-radius:6px;background:#eaf0ff;color:#2b4aa0;margin-right:.35rem}',
    '#cp-locker .lk-lg{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:.7rem}',
    '#cp-locker .lk-lc{border:1px solid var(--cp-line);border-radius:12px;padding:.9rem;background:#fff}',
    '#cp-locker .lk-pt{display:inline-block;font-weight:800;color:#fff;background:var(--cp-navy);border-radius:8px;padding:.25rem .55rem;font-size:.8rem;margin-bottom:.5rem}',
    '#cp-locker .lk-gr{border:1px solid var(--cp-line);border-radius:12px;padding:.8rem .95rem;margin:0 0 .6rem;background:#fff}',
    '#cp-locker .lk-mrow{display:grid;grid-template-columns:2fr 1.5fr 1.2fr auto auto;gap:.5rem;align-items:center;margin:.35rem 0}',
    '@media(max-width:760px){#cp-locker .lk-mrow{grid-template-columns:1fr}}',
    '#cp-locker .lk-act{border:1px solid #f0d9a8;background:#fffaf0;border-radius:12px;padding:.9rem 1rem;margin:1rem 0 .2rem}',
    '#cp-locker .lk-act h3{color:#8a5a00;font-size:1rem;margin:0 0 .5rem}',
    '#cp-locker .lk-ai{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:.5rem;padding:.55rem 0;border-top:1px dashed #f0d9a8}',
    '#cp-locker .lk-ai:first-of-type{border-top:0}',
    '#cp-locker .lk-st{display:inline-block;font-size:.7rem;font-weight:800;padding:.12rem .5rem;border-radius:999px;text-transform:uppercase;letter-spacing:.03em}',
    '#cp-locker .st-ok{background:#e6f6ec;color:#17773f}#cp-locker .st-wait{background:#fff4e0;color:#8a5a00}#cp-locker .st-bad{background:#fdecea;color:#b3261e}#cp-locker .st-mute{background:#eef1f3;color:#5b6b75}',
    '#cp-locker .lk-row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:.5rem;border:1px solid var(--cp-line);border-radius:10px;padding:.65rem .85rem;margin:0 0 .45rem;background:#fff}',
    '#cp-locker .lk-msg{background:#f6fafc;border-radius:10px;padding:.55rem .75rem;margin:.35rem 0;font-size:.9rem}#cp-locker .lk-msg.me{background:#e7f5fa}',
    '#cp-locker .lk-sum{display:flex;flex-wrap:wrap;gap:.6rem;margin:.9rem 0 0}#cp-locker .lk-sb{flex:1 1 160px;border:1px solid var(--cp-line);border-radius:12px;padding:.7rem .9rem;background:#fff}#cp-locker .lk-sb b{font-size:1.4rem;color:var(--cp-navy);display:block}#cp-locker .lk-sb span{font-size:.75rem;color:var(--cp-mute);font-weight:700;text-transform:uppercase}',
    '#cp-locker textarea.cp-in{min-height:80px;resize:vertical}'
  ].join('');
  document.head.appendChild(css);

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function sess() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function kb(n) { n = Number(n || 0); return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
  function ext(f) { var e = String(f || '').split('.').pop().toUpperCase(); return e.length > 4 ? 'FILE' : e; }
  function initials(n) { var p = String(n || '?').trim().split(/\s+/); return ((p[0] || '?')[0] + (p[1] ? p[1][0] : '')).toUpperCase(); }
  function fyOf(d) {
    var t = String(d.title || '') + ' ' + String(d.file_name || '');
    var m = t.match(/A\.?\s?Y\.?\s*(20\d\d)\s*[-\/]\s*(\d{2,4})/i);
    if (m) { var a = Number(m[1]) - 1; return 'FY ' + a + '-' + String(a + 1).slice(2); }
    m = t.match(/F\.?\s?Y\.?\s*(20\d\d)\s*[-\/]\s*(\d{2,4})/i);
    if (m) { var f = Number(m[1]); return 'FY ' + f + '-' + String(f + 1).slice(2); }
    var dt = String(d.date || ''); var y = Number(dt.slice(0, 4)), mo = Number(dt.slice(5, 7));
    if (!y) { return 'Other'; }
    var s0 = mo >= 4 ? y : y - 1; return 'FY ' + s0 + '-' + String(s0 + 1).slice(2);
  }
  function byFY(D, showWho) {
    var g = {}, o = [];
    D.forEach(function (d) { var k = fyOf(d); if (!g[k]) { g[k] = []; o.push(k); } g[k].push(d); });
    o.sort(function (a, b) { return a < b ? 1 : -1; });
    return o.map(function (k, i) { return '<details class="lk-fy"' + (i === 0 ? ' open' : '') + '><summary>' + esc(k) + ' <span class="cp-meta" style="font-weight:600">' + g[k].length + ' documents</span></summary><div class="lk-fyb">' + g[k].map(function (d) { return docRow(d, showWho); }).join('') + '</div></details>'; }).join('');
  }
  var STL = { pending: ['Pending', 'st-wait'], received: ['Mil gaya', 'st-ok'], in_progress: ['Chal raha', 'st-wait'], filed: ['Filed', 'st-ok'], not_applicable: ['Lagu nahi', 'st-mute'], active: ['Active', 'st-ok'], renewal_due: ['Renew karna hai', 'st-bad'], done: ['Renew ho gaya', 'st-ok'], open: ['Jawab baaki', 'st-wait'], answered: ['Jawab aa gaya', 'st-ok'], closed: ['Band', 'st-mute'] };
  function stb(s) { var x = STL[s] || [s || '-', 'st-mute']; return '<span class="lk-st ' + x[1] + '">' + esc(x[0]) + '</span>'; }
  function dleft(n, th, late) { if (n == null) { return ''; } if (n < 0) { return '<span class="lk-st st-bad">' + (-n) + ' din ' + (late || 'pehle expire') + '</span>'; } if (n === 0) { return '<span class="lk-st st-bad">Aaj due</span>'; } return '<span class="lk-st ' + (n <= (th || 30) ? 'st-bad' : 'st-ok') + '">' + n + ' din baaki</span>'; }
  function profPanel(HC) {
    var pr = (HC || []).find(function (x) { return x.type === 'profile'; }), p = {};
    try { p = JSON.parse((pr && pr.detail) || '{}'); } catch (e) { p = {}; }
    var ck = function (k, l) { return '<label class="lk-sw' + (p[k] ? ' on' : '') + '" style="margin:.2rem 1rem .2rem 0"><input type="checkbox" id="pf-' + k + '"' + (p[k] ? ' checked' : '') + '>' + l + '</label>'; };
    var sel = function (k, opts) { return '<select class="cp-in" id="pf-' + k + '" style="max-width:220px">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (p[k] === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; };
    return '<details class="lk-fy"' + (pr ? '' : ' open') + ' style="margin-bottom:.8rem"><summary>Compliance calendar settings ' + (pr ? '<span class="lk-st st-ok">ON</span>' : '<span class="lk-st st-wait">Set nahi</span>') + '</summary><div class="lk-fyb"><p class="lk-note" style="margin:0 0 .6rem">Jo lagu ho wo chuniye. System roz subah agle 40 din ki filings apne aap banayega (normal due date ke saath). Aap sirf status "Filed" kariye.</p>' +
      '<div class="lk-g"><div><label class="cp-lbl">GST</label>' + sel('gst', [['', 'GST nahi'], ['monthly', 'Monthly (GSTR-1 + 3B)'], ['qrmp', 'QRMP (quarterly)']]) + '</div><div><label class="cp-lbl">ITR</label>' + sel('itr', [['', 'ITR nahi'], ['normal', 'Salaried / non-business (31 Jul)'], ['business', 'Business, non-audit (31 Aug)'], ['audit', 'Audit case (30 Sep / 31 Oct)']]) + '</div></div>' +
      '<div style="margin-top:.5rem">' + ck('tds', 'TDS (payment + return)') + ck('adv', 'Advance tax') + ck('gstr9', 'GSTR-9 annual') + ck('roc', 'ROC (AOC-4, MGT-7)') + ck('pf', 'PF / ESI') + '</div>' +
      '<div class="cp-row"><button class="cp-btn s" id="pf-go">Settings save kariye</button></div><p class="cp-msg" id="pf-m"></p></div></details>';
  }
  function hubOf(type, em) { var L = em ? (S.hubC[em] || []) : (S.hub || []); return L.filter(function (x) { return x.type === type; }); }
  function fxb(x) {
    var d = String(x.detail || ''), m = d.toUpperCase().match(/[A-Z]{2}[0-9]{2}[0-9A-Z]{8,14}/), arn = m ? m[0] : '', cp = d.indexOf('Return copy: Locker') >= 0;
    var notes = d.split('|').map(function (s) { return s.trim(); }).filter(function (s) { return s && s !== 'Return copy: Locker' && s.toUpperCase() !== arn; }).join(' | ');
    var t = String(x.title || ''), vurl = /GSTR/i.test(t) ? 'https://services.gst.gov.in/services/searchtp' : (/ITR|Income/i.test(t) ? 'https://eportal.incometax.gov.in/iec/foservices/#/pre-login/itrStatus' : '');
    return '<div style="display:flex;flex-wrap:wrap;gap:.4rem;align-items:center;margin-top:.35rem">' + (arn ? '<span style="background:#e6f6ec;color:#14532d;border:1px solid #bbf7d0;border-radius:999px;padding:.18rem .65rem;font-family:monospace;font-weight:700;font-size:.82rem">ARN ' + esc(arn) + '</span>' : '') +
      (cp ? '<button type="button" class="cp-btn o s" data-rcopy="1">&#128196; Return copy</button>' : '') + (vurl ? '<a class="cp-btn o s" href="' + vurl + '" target="_blank" rel="noopener">&#10004; Portal par verify</a>' : '') + '</div>' + (notes ? '<div class="cp-meta">' + esc(notes) + '</div>' : '');
  }
  function loadHubC(em) { call(HUB, { action: 'list', client_email: em }).then(function (r) { S.hubC[em] = (r && r.ok) ? r.items : []; if (r && r.filing_types) { S.ftypes = r.filing_types; S.rtypes = r.renew_types; } paint(); }).catch(function () { S.hubC[em] = []; paint(); }); }
  function tickets(L, team) {
    var h = '';
    L.slice().reverse().forEach(function (t) {
      var op = S.openT === t.item_id;
      h += '<div class="lk-row" style="display:block"><div class="lk-h"><div><b>' + esc(t.title) + '</b> ' + stb(t.status) + (team ? '' : (t.client_name && S.ents && S.ents.length > 1 ? ' <span class="lk-who">' + esc(t.client_name) + '</span>' : '')) + '<div class="cp-meta">' + esc(t.item_id) + ' &middot; ' + esc(t.updated) + ' &middot; ' + (t.thread || []).length + ' messages</div></div><div class="cp-row" style="margin:0"><button class="cp-btn o s" data-topen="' + esc(t.item_id) + '">' + (op ? 'Band kariye' : 'Kholiye') + '</button></div></div>';
      if (op) {
        h += (t.thread || []).map(function (m) { return '<div class="lk-msg' + ((team ? m.role !== 'client' : m.role === 'client') ? ' me' : '') + '"><b>' + esc(m.by) + '</b> <span class="cp-meta">' + esc(m.t) + '</span><br>' + esc(m.msg) + '</div>'; }).join('');
        if (t.status !== 'closed') { h += '<textarea class="cp-in" id="tr-' + esc(t.item_id) + '" maxlength="2000" placeholder="Jawab likhiye..."></textarea><div class="cp-row"><button class="cp-btn s" data-trep="' + esc(t.item_id) + '">Bhejiye</button><button class="cp-btn o s" data-tclose="' + esc(t.item_id) + '">Sawaal band kariye</button></div>'; }
      }
      h += '</div>';
    });
    return h || '<div class="lk-empty">Abhi koi sawaal nahi hai.</div>';
  }
  function hubForm(type, em) {
    var f = S.hform || {}, opts = type === 'filing' ? S.ftypes : (type === 'renewal' ? S.rtypes : []);
    var ST = { docreq: ['pending', 'received'], filing: ['pending', 'in_progress', 'filed', 'not_applicable'], renewal: ['active', 'renewal_due', 'done'] }[type];
    return '<div class="lk-up"><div class="lk-g">' +
      (opts.length ? '<div><label class="cp-lbl">' + (type === 'filing' ? 'Return / filing' : 'Kya renew hona hai') + '</label><select class="cp-in" id="hf-t">' + opts.map(function (o) { return '<option' + (o === f.title ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select></div>' : '<div><label class="cp-lbl">Kaunsa document chahiye</label><input class="cp-in" id="hf-t" maxlength="120" placeholder="jaise Form 16 FY 2025-26, bank statement Apr-Mar" value="' + esc(f.title || '') + '"></div>') +
      (type === 'filing' ? '<div><label class="cp-lbl">Period</label><input class="cp-in" id="hf-p" maxlength="40" placeholder="jaise Oct 2026, Q2 FY 26-27, AY 2026-27" value="' + esc(f.period || '') + '"></div>' : '') +
      '<div><label class="cp-lbl">' + (type === 'renewal' ? 'Expiry date' : 'Due date (optional)') + '</label><input class="cp-in" id="hf-d" type="date" value="' + esc(f.due_date || '') + '"></div>' +
      '<div><label class="cp-lbl">Status</label><select class="cp-in" id="hf-s">' + ST.map(function (x) { return '<option value="' + x + '"' + (x === f.status ? ' selected' : '') + '>' + esc((STL[x] || [x])[0]) + '</option>'; }).join('') + '</select></div>' +
      '<div class="lk-mrow" style="grid-template-columns:1fr"><div><label class="cp-lbl">' + (type === 'filing' ? 'ARN / acknowledgement no. / note' : 'Note (optional)') + '</label><input class="cp-in" id="hf-x" maxlength="380" value="' + esc(String(f.detail || '').replace(' | Return copy: Locker', '').replace('Return copy: Locker', '')) + '"></div></div></div>' +
      (type === 'filing' ? '<label style="display:flex;gap:.5rem;align-items:center;margin:.2rem 0 .6rem;font-size:.9rem;font-weight:600"><input type="checkbox" id="hf-c"' + (String(f.detail || '').indexOf('Return copy: Locker') >= 0 ? ' checked' : '') + '> Return copy client ke Document Locker mein upload kar di hai (email mein bataya jayega)</label>' : '') +
      '<div class="cp-row"><button class="cp-btn s" id="hf-go" data-type="' + type + '">' + (f.item_id ? 'Update kariye' : 'Jodiye') + '</button><button class="cp-btn o s" id="hf-x2">Band kariye</button></div><p class="cp-msg" id="hf-m"></p>' +
      (type === 'docreq' && !f.item_id ? '<p class="lk-note">Jodte hi client ko email jayega ki ye document chahiye.</p>' : '') + (type === 'filing' ? '<p class="lk-note">"Filed" karte hi client ko email jayega.</p>' : '') + '</div>';
  }
  function hubList(type, em, team) {
    var L = hubOf(type, em);
    if (type === 'filing') { L.sort(function (a, b) { var pa = (a.status === 'pending' || a.status === 'in_progress') ? 0 : 1, pb = (b.status === 'pending' || b.status === 'in_progress') ? 0 : 1; if (pa !== pb) { return pa - pb; } return pa === 0 ? String(a.due_date || '9').localeCompare(String(b.due_date || '9')) : String(b.updated).localeCompare(String(a.updated)); }); }
    if (!L.length) { return '<div class="lk-empty">' + ({ docreq: 'Koi document pending nahi hai.', filing: 'Abhi filing status nahi daala gaya.', renewal: 'Koi renewal track nahi ho raha.' }[type]) + '</div>'; }
    return L.map(function (x) {
      return '<div class="lk-row"><div style="min-width:0"><b>' + esc(x.title) + '</b>' + (x.period ? ' <span class="cp-meta">&middot; ' + esc(x.period) + '</span>' : '') + ' ' + stb(x.status) + ' ' + (type === 'renewal' ? dleft(x.days_left) : (type === 'filing' && (x.status === 'pending' || x.status === 'in_progress') && x.due_date ? dleft(x.days_left, 7, 'late') + ' <span class="cp-meta">Due: ' + esc(x.due_date) + '</span>' : (x.due_date ? '<span class="cp-meta">Due: ' + esc(x.due_date) + '</span>' : ''))) +
        (!team && x.client_name && S.ents && S.ents.length > 1 ? ' <span class="lk-who">' + esc(x.client_name) + '</span>' : '') + (type === 'filing' && x.status === 'filed' ? fxb(x) : (x.detail ? '<div class="cp-meta">' + esc(x.detail) + '</div>' : '')) + '</div>' +
        (team ? '<div class="cp-row" style="margin:0"><button class="cp-btn o s" data-hed="' + esc(x.item_id) + '">Edit</button><button class="cp-btn o s" data-hdel="' + esc(x.item_id) + '">Hataiye</button></div>' : (type === 'docreq' && x.status !== 'received' ? '<div class="cp-row" style="margin:0"><button class="cp-btn s" data-dup="' + esc(x.item_id) + '">Upload kariye</button></div>' : '')) + '</div>';
    }).join('');
  }
  function entName(em) { var e = (S.ents || []).find(function (x) { return x.email === String(em || '').toLowerCase(); }); return e ? e.name : ''; }
  function call(url, body) {
    var s = sess();
    if (!s || !s.token) { return Promise.resolve({ ok: false, auth: false, error: 'Login kariye.' }); }
    body.token = s.token;
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); });
  }
  function role() { return S.docs && S.docs.role; }
  function isTeam() { var r = role(); return r === 'admin' || r === 'senior' || r === 'staff'; }
  function isAll() { var r = role(); return r === 'admin' || r === 'senior'; }

  function secs() { return (S.docs && S.docs.sections) || [{ key: 'other', name: 'Other', icon: '', client: true, types: ['Other'] }]; }
  function secOf(t) { var L = secs(); for (var i = 0; i < L.length; i++) { if ((L[i].types || []).indexOf(t) >= 0) { return L[i]; } } return L[L.length - 1]; }
  function fyKey(d) { return d.fy || fyOf(d); }
  function bySection(D, showWho, client) {
    var L = secs(), g = {};
    D.forEach(function (d) { var k = secOf(d.type || d.category).key; (g[k] = g[k] || []).push(d); });
    var f = S.secF || '';
    var chips = '<div class="lk-secs"><button class="lk-sc' + (!f ? ' on' : '') + '" data-secf="">Sab <small>' + D.length + '</small></button>' + L.filter(function (s) { return g[s.key]; }).map(function (s) { return '<button class="lk-sc' + (f === s.key ? ' on' : '') + '" data-secf="' + esc(s.key) + '"><i>' + esc(s.icon) + '</i>' + esc(s.name) + '<small>' + g[s.key].length + '</small></button>'; }).join('') + '</div>';
    var body = L.filter(function (s) { return (!f || f === s.key) && (g[s.key] || s.key === 'kyc'); }).map(function (s) {
      var list = g[s.key] || [];
      var inner = s.key === 'kyc' ? kycBox(list, client) : '';
      if (list.length) {
        var fy = {}, o = [];
        list.forEach(function (d) { var k = /^(kyc|reg|cga)$/.test(s.key) ? '' : fyKey(d); if (!fy[k]) { fy[k] = []; o.push(k); } fy[k].push(d); });
        o.sort(function (a, b) { return a === 'Permanent' ? 1 : (b === 'Permanent' ? -1 : (a < b ? 1 : -1)); });
        inner += o.map(function (k) { return (k ? '<div class="lk-grp">' + esc(k) + '</div>' : '') + fy[k].map(function (d) { return docRow(d, showWho); }).join(''); }).join('');
      }
      if (!inner) { return ''; }
      return '<details class="lk-sec"' + (f || list.length ? ' open' : '') + '><summary><span class="lk-si">' + esc(s.icon) + '</span>' + esc(s.name) + '<span class="lk-sn">' + list.length + '</span></summary><div class="lk-secb">' + inner + '</div></details>';
    }).join('');
    return chips + body;
  }
  function kycBox(list, client) {
    var K = (S.docs && S.docs.kyc) || {}, need = (K.individual || []).concat((K.business || []).filter(function (x) { return (K.individual || []).indexOf(x) < 0 && !/resolution/i.test(x); }));
    if (!need.length) { return ''; }
    var have = {}; list.forEach(function (d) { have[d.type] = 1; });
    return '<div class="lk-kyc">' + need.map(function (t) { return have[t] ? '<span class="lk-kc ok">&#10004; ' + esc(t) + '</span>' : '<button class="lk-kc no" data-kyc="' + esc(t) + '">+ ' + esc(t) + '</button>'; }).join('') + '</div>';
  }
  function typeOpts(client, pre) {
    var h = client ? '' : '<option value="auto"' + (!pre ? ' selected' : '') + '>Auto: file ke naam se pehchaan</option>';
    secs().forEach(function (s) { if (client && !s.client) { return; } h += '<optgroup label="' + esc(s.icon + ' ' + s.name) + '">' + s.types.map(function (t) { return '<option' + (t === pre ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</optgroup>'; });
    return h;
  }
  function fyOpts() {
    var now = new Date(), y = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1, h = '<option value="">Auto (naam / date se)</option><option>Permanent</option>';
    for (var i = 0; i < 10; i++) { var a = y - i; h += '<option>FY ' + a + '-' + String(a + 1).slice(2) + '</option>'; }
    return h;
  }
  function loadAll() {
    S.loading = true;
    call(DOCS, { action: 'list' }).then(function (r) {
      S.docs = r || { ok: false, error: 'Load nahi hua.' };
      if (S.docs.ok && isTeam()) {
        return Promise.all([call(VAULT, { action: 'clients' }).then(function (v) { S.clients = (v && v.ok) ? v.clients : []; S.portals = (v && v.portals) || []; }), call(HUB, { action: 'list' }).then(function (h) { S.hubSum = (h && h.ok) ? h.summary : null; if (h && h.filing_types) { S.ftypes = h.filing_types; S.rtypes = h.renew_types; } }).catch(function () { S.hubSum = null; })]);
      }
      if (S.docs.ok && role() === 'client') {
        return Promise.all([call(VAULT, { action: 'list' }).then(function (v) { S.myCreds = (v && v.ok) ? v.creds : []; S.ents = (v && v.entities) || []; }), call(HUB, { action: 'list' }).then(function (h) { S.hub = (h && h.ok) ? h.items : []; }).catch(function () { S.hub = []; })]);
      }
    }).then(function () { S.loading = false; paint(); })
      .catch(function () { S.loading = false; S.docs = { ok: false, error: 'Load nahi ho paaya. Refresh kariye.' }; paint(); });
  }
  function loadCreds(em) {
    call(VAULT, { action: 'list', client_email: em }).then(function (v) { S.creds[em] = (v && v.ok) ? v.creds : []; if (v && v.portals) { S.portals = v.portals; } paint(); })
      .catch(function () { S.creds[em] = []; paint(); });
  }

  function catCls(c) { return c === 'Acknowledgement' || c === 'Certificate' || c === 'Final document' ? 'lk-cat ack' : (c === 'Client upload' ? 'lk-cat cli' : 'lk-cat'); }
  function docRow(d, showWho) {
    var canDel = isTeam() || d.by_role === 'client';
    var who = showWho ? entName(d.client_email) : '';
    var ap = d.approval === 'PENDING' ? '<span class="lk-ap">Admin approval baaki' + (d.by ? ' &middot; ' + esc(d.by) : '') + '</span>' : (d.approval === 'REJECTED' ? '<span class="lk-ap r">Reject hua - client ko nahi dikhega</span>' : '');
    return '<div class="lk-doc"><div class="lk-l"><span class="lk-ic">' + esc(ext(d.file_name)) + '</span><div style="min-width:0"><b>' + esc(d.title) + '</b>' +
      '<div class="cp-meta">' + ap + (who ? '<span class="lk-who">' + esc(who) + '</span>' : '') + '<span class="' + catCls(d.category) + '">' + esc(d.type || d.category || 'Document') + '</span>' + (d.fy ? esc(d.fy) + ' &middot; ' : '') + esc(d.date) + ' &middot; ' + kb(d.size) + (d.service ? ' &middot; ' + esc(d.service) : '') + '</div></div></div>' +
      '<div class="cp-row" style="margin:0"><button class="cp-btn s" data-dl="' + esc(d.doc_id) + '">Download</button>' +
      (d.approval === 'PENDING' && S.docs.approver ? '<button class="cp-btn s" style="background:#17773f;border-color:#17773f" data-apv="' + esc(d.doc_id) + '">Approve</button><button class="cp-btn o s" data-rej="' + esc(d.doc_id) + '">Reject</button>' : '') +
      (isTeam() ? '<select class="lk-rt" data-rt="' + esc(d.doc_id) + '" title="Section / type badliye">' + typeOpts(false, d.type).replace('<option value="auto">Auto: file ke naam se pehchaan</option>', '') + '</select>' : '') + (canDel ? '<button class="cp-btn o s" data-rm="' + esc(d.doc_id) + '">Hataiye</button>' : '') + '</div></div>';
  }
  function credRow(c, clientView) {
    var pw = S.revealed[c.cred_id];
    var h = '<div class="lk-cr"><div><span class="lk-k">Portal</span><span class="lk-v">' + esc(c.portal) + '</span>' + (c.extra ? '<div class="lk-note">' + esc(c.extra) + '</div>' : '') + '</div>' +
      '<div><span class="lk-k">Login ID / username</span><span class="lk-v">' + esc(c.login_id) + '</span> <button class="cp-btn o s" data-cp="' + esc(c.login_id) + '" style="padding:.15rem .5rem;font-size:.72rem">Copy</button></div>' +
      '<div><span class="lk-k">Password</span><span class="lk-pw">' + (pw != null ? esc(pw) : '&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;') + '</span> ' +
      (pw != null ? '<button class="cp-btn o s" data-cp="' + esc(pw) + '" style="padding:.15rem .5rem;font-size:.72rem">Copy</button> <button class="cp-btn o s" data-hide="' + esc(c.cred_id) + '" style="padding:.15rem .5rem;font-size:.72rem">Chhupaiye</button>' : '<button class="cp-btn s" data-rv="' + esc(c.cred_id) + '" style="padding:.15rem .55rem;font-size:.72rem">Dikhaiye</button>') + '</div>';
    if (!clientView) {
      h += '<div class="cp-row" style="margin:0;justify-content:flex-end"><label class="lk-sw' + (c.show_client ? ' on' : '') + '" title="On karne par client apne portal mein ye login dekh sakega"><input type="checkbox" data-tg="' + esc(c.cred_id) + '"' + (c.show_client ? ' checked' : '') + '>Client ko dikhe</label>' +
        '<button class="cp-btn o s" data-ed="' + esc(c.cred_id) + '">Edit</button>' + (isAll() ? '<button class="cp-btn o s" data-rc="' + esc(c.cred_id) + '">Hataiye</button>' : '') + '</div>';
      h += '<div class="lk-note" style="grid-column:1/-1">Update: ' + esc(c.updated || '-') + (c.updated_by ? ' &middot; ' + esc(c.updated_by) : '') + '</div>';
    }
    return h + '</div>';
  }

  function uploadForm(preEmail) {
    var r = role(), E = (S.docs.engagements || []).filter(function (e) { return !preEmail || String(e.email || '').toLowerCase() === preEmail; });
    var so = E.map(function (e) { return '<option value="' + esc(e.eng_id) + '">' + esc(e.service) + ' (' + esc(e.eng_id) + ')</option>'; }).join('');
    var h = '<div class="lk-up"><div class="lk-g">';
    if (r === 'client') {
      if (S.ents && S.ents.length > 1) { h += '<div><label class="cp-lbl">Kiske liye?</label><select class="cp-in" id="lk-who">' + S.ents.map(function (x) { return '<option value="' + esc(x.email) + '"' + (x.email === S.ent ? ' selected' : '') + '>' + esc(x.name) + (x.type ? ' (' + esc(x.type) + ')' : '') + '</option>'; }).join('') + '</select></div>'; }
      h += '<div><label class="cp-lbl">Kis service ke liye?</label><select class="cp-in" id="lk-eng"><option value="">General / permanent document</option>' + so + '</select></div>';
      h += '<div><label class="cp-lbl">Document kya hai?</label><select class="cp-in" id="lk-cat">' + typeOpts(true, S.preType || 'Other') + '</select></div>';
    } else {
      h += '<div><label class="cp-lbl">Service (engagement)</label><select class="cp-in" id="lk-eng"><option value="">Service nahi - seedha client ko</option>' + so + '</select></div>';
      if (!preEmail) {
        var pc = S.preCode || null;
        h += '<div style="grid-column:1/-1"><label class="cp-lbl">Client dhoondhiye (naam, client code ya mobile)</label><input class="cp-in" id="lk-cq" autocomplete="off" placeholder="kam se kam 3 akshar likhiye" value="' + (pc ? esc(pc.name + ' (' + pc.code + ')') : '') + '"><input type="hidden" id="lk-cc" value="' + (pc ? esc(pc.code) : '') + '"><div id="lk-cr" class="lk-srch"></div></div>';
        if (S.docs && S.docs.approver) { h += '<div><label class="cp-lbl">Ya naye client ka email (sirf admin)</label><input class="cp-in" id="lk-ce" type="email"></div><div><label class="cp-lbl">Client ka naam</label><input class="cp-in" id="lk-cn"></div>'; }
      }
      h += '<div><label class="cp-lbl">Document type / section</label><select class="cp-in" id="lk-cat">' + typeOpts(false, S.preType || '') + '</select></div>';
      h += '<div><label class="cp-lbl">Financial year</label><select class="cp-in" id="lk-fy">' + fyOpts() + '</select></div>';
    }
    h += '<div><label class="cp-lbl">Document ka naam (ek file ho to)</label><input class="cp-in" id="lk-t" maxlength="120" placeholder="' + (r === 'client' ? 'jaise PAN card, bank statement' : 'khaali chhodein to file ka naam') + '"></div>' +
      '<div><label class="cp-lbl">' + (r === 'client' ? 'File' : 'Files (ek saath kai chun sakte hain)') + ' &middot; PDF, photo, Word, Excel, ZIP; har file max 8 MB</label><input class="cp-in" id="lk-f" type="file"' + (r === 'client' ? '' : ' multiple') + ' accept=".pdf,.jpg,.jpeg,.png,.webp,.heic,.doc,.docx,.xls,.xlsx,.csv,.txt,.zip,.json,.xml"></div></div>' +
      (r !== 'client' && !(S.docs && S.docs.approver) ? '<p class="lk-note" style="margin:.5rem 0 0">Aapke upload kiye documents <b>admin approval ke baad</b> hi client ko dikhenge. Tab tak aapko "Admin approval baaki" dikhega.</p>' : '') +
      '<div class="cp-row"><button class="cp-btn s" id="lk-go">Upload kariye</button><button class="cp-btn o s" id="lk-x">Band kariye</button></div><p class="cp-msg" id="lk-m"></p></div>';
    return h;
  }
  function credForm() {
    var f = S.credForm || {};
    return '<div class="lk-up"><div class="lk-g">' +
      '<div><label class="cp-lbl">Portal</label><select class="cp-in" id="vf-p">' + S.portals.map(function (p) { return '<option' + (p === f.portal ? ' selected' : '') + '>' + esc(p) + '</option>'; }).join('') + '</select></div>' +
      '<div><label class="cp-lbl">Login ID / username</label><input class="cp-in" id="vf-l" maxlength="120" autocomplete="off" value="' + esc(f.login_id || '') + '"></div>' +
      '<div><label class="cp-lbl">Password' + (f.cred_id ? ' (khaali chhodein to purana rahega)' : '') + '</label><input class="cp-in" id="vf-s" type="password" maxlength="200" autocomplete="new-password"><div style="display:flex;gap:.4rem;margin-top:.35rem;flex-wrap:wrap"><button type="button" class="cp-btn o s" id="vf-gen">&#128273; Naya password banao</button><button type="button" class="cp-btn o s" id="vf-cp">Copy</button></div><p class="lk-note" style="margin:.3rem 0 0">GST portal: 8-15 akshar, bada + chhota + number + special. Pehle GST portal par yahi password set kariye, phir yahan Update dabaiye.</p></div>' +
      '<div><label class="cp-lbl">Note (optional)</label><input class="cp-in" id="vf-x" maxlength="300" placeholder="jaise GSTIN, registered mobile, security question" value="' + esc(f.extra || '') + '"></div></div>' +
      '<label class="lk-sw" style="margin-top:.6rem"><input type="checkbox" id="vf-sh"' + (f.show_client ? ' checked' : '') + '>Client ko bhi dikhe</label>' +
      '<div class="cp-row"><button class="cp-btn s" id="vf-go">' + (f.cred_id ? 'Update kariye' : 'Save kariye') + '</button><button class="cp-btn o s" id="vf-x2">Band kariye</button></div><p class="cp-msg" id="vf-m"></p>' +
      '<p class="lk-note">Password encrypted (AES-256) rakha jaata hai. Har baar dekhne ka record rehta hai.</p></div>';
  }

  function clientPage() {
    var em = S.sel, c = (S.clients || []).find(function (x) { return x.email === em; }) || { email: em, name: em };
    var D = (S.docs.docs || []).filter(function (d) { return String(d.client_email || '').toLowerCase() === em; });
    var CR = S.creds[em];
    var h = '<button class="lk-back" id="lk-back">&larr; Saare clients</button>' +
      '<div class="lk-h"><div class="lk-ct"><span class="lk-av">' + esc(initials(c.name)) + '</span><div><h3>' + esc(c.name) + '</h3><div class="cp-meta">' + esc(em) + (c.work ? ' &middot; ' + c.work + ' kaam' + (c.pending_work ? ' (' + c.pending_work + ' chal rahe)' : '') : '') + '</div></div></div>' +
      '<div class="cp-row" style="margin:0">' + (S.tab === 'docs' ? '<button class="cp-btn s" id="lk-open">Document upload kariye</button>' : '<button class="cp-btn s" id="vf-open">+ Portal login jodiye</button>') + '</div></div>';
    if (S.flash) { h += '<p class="cp-msg ' + S.flash[0] + '">' + esc(S.flash[1]) + '</p>'; }
    var HC = S.hubC[em], hn = function (t) { return HC ? HC.filter(function (x) { return x.type === t; }).length : '..'; };
    var tt = function (k, l) { return '<button class="lk-tab' + (S.tab === k ? ' on' : '') + '" data-tab="' + k + '">' + l + '</button>'; };
    h += '<div class="lk-tabs" style="flex-wrap:wrap">' + tt('docs', 'Documents (' + D.length + ')') + tt('creds', 'Portal logins (' + (CR ? CR.length : c.creds || 0) + ')') + tt('docreq', 'Documents maangiye (' + hn('docreq') + ')') + tt('filing', 'Filing status (' + hn('filing') + ')') + tt('tickets', 'Sawaal (' + hn('ticket') + ')') + tt('renewal', 'Renewals (' + hn('renewal') + ')') + '</div>';
    if (S.tab === 'docreq' || S.tab === 'filing' || S.tab === 'renewal') {
      if (!HC) { return h + '<div class="lk-empty">Load ho raha hai...</div>'; }
      if (S.tab === 'filing') { h += profPanel(HC); }
      h += '<div class="cp-row" style="margin:0 0 .6rem"><button class="cp-btn s" id="hf-open" data-type="' + S.tab + '">+ ' + ({ docreq: 'Document maangiye', filing: 'Filing status jodiye', renewal: 'Renewal jodiye' }[S.tab]) + '</button></div>';
      if (S.hform && S.hform.type === S.tab) { h += hubForm(S.tab, em); }
      return h + hubList(S.tab, em, true);
    }
    if (S.tab === 'tickets') {
      if (!HC) { return h + '<div class="lk-empty">Load ho raha hai...</div>'; }
      return h + '<div class="lk-up"><label class="cp-lbl">Client ko naya message bhejiye</label><input class="cp-in" id="tn-t" maxlength="120" placeholder="Vishay"><textarea class="cp-in" id="tn-m" maxlength="2000" style="margin-top:.4rem"></textarea><div class="cp-row"><button class="cp-btn s" id="tn-go">Bhejiye</button></div><p class="cp-msg" id="tn-msg"></p></div>' + tickets(HC.filter(function (x) { return x.type === 'ticket'; }), true);
    }
    if (S.tab === 'docs') {
      if (S.upOpen) { h += uploadForm(em); }
      h += bySection(D, false, false) + (D.length ? '' : '<div class="lk-empty">Is client ke abhi koi documents nahi hain. Upar "Document upload kariye" se ek saath kai files daal sakte hain; type apne aap pehchana jayega.</div>');
    } else {
      if (S.credForm) { h += credForm(); }
      if (!CR) { h += '<div class="lk-empty">Load ho raha hai...</div>'; }
      else { h += CR.length ? CR.map(function (x) { return credRow(x, false); }).join('') : '<div class="lk-empty">Abhi koi portal login save nahi hai. "+ Portal login jodiye" se GST, Income Tax, MCA jaise logins jodiye.</div>'; }
    }
    return h;
  }
  function teamHome() {
    var r = role(), L = (S.clients || []).filter(function (c) { return !/^(test|locker test)/i.test(String(c.name || '')) && String(c.email || '').indexOf('admin.cgaindia+') !== 0; });
    var h = '<div class="lk-h"><div><h2>Client Workspace</h2><div class="cp-meta">' + (isAll() ? 'Saare clients ke documents aur portal logins ek jagah.' : 'Aapko allot kiye gaye clients ke documents aur portal logins.') + '</div></div>' +
      '<div class="cp-row" style="margin:0"><a class="cp-btn o s" href="/kit-staff.html" style="text-decoration:none">Client Desk: services, sign &amp; documents</a>' + (isAll() ? '<button class="cp-btn o s" id="gp-open">Family / Business Groups</button>' : '') + '<button class="cp-btn s" id="lk-open">Document upload kariye</button></div></div>';
    if (S.flash) { h += '<p class="cp-msg ' + S.flash[0] + '">' + esc(S.flash[1]) + '</p>'; }
    if (S.upOpen) { h += uploadForm(''); }
    h += pendingBox();
    h += '<div class="lk-up lk-dir"><h3 style="margin:0 0 .25rem">Saare CGA clients (2,600+) &mdash; koi bhi client dhoondhiye</h3><div class="cp-meta" style="margin-bottom:.5rem">Naam, client code ya mobile ke 3 akshar likhiye. Har staff kisi bhi client ki <b>services set</b> kar sakta hai, <b>engagement sign</b> karwa sakta hai aur <b>documents upload</b> kar sakta hai (documents admin approval ke baad client ko dikhenge).</div><input class="cp-in" id="lk-dq" autocomplete="off" placeholder="jaise: aadvik, CGA-1744 ya 98019" value="' + esc(S.dq || '') + '" style="max-width:460px"><div id="lk-dr" class="lk-dr"></div></div>';
    if (S.hubSum) {
      var sm = S.hubSum;
      h += '<div class="lk-sum"><div class="lk-sb"><b>' + sm.open_tickets.length + '</b><span>Sawaal - jawab baaki</span></div><div class="lk-sb"><b>' + sm.pending_docreqs + '</b><span>Documents client se pending</span></div><div class="lk-sb"><b>' + sm.renewals_due.length + '</b><span>Renewals 30 din mein</span></div></div>';
      var urg = sm.open_tickets.map(function (t) { return '<div class="lk-row"><div><b>Sawaal:</b> ' + esc(t.title) + ' <span class="lk-who">' + esc(t.client_name || t.client_email) + '</span> <span class="cp-meta">' + esc(t.updated) + '</span></div><button class="cp-btn s" data-goc="' + esc(t.client_email) + '" data-gotab="tickets">Jawab dijiye</button></div>'; }).concat(sm.renewals_due.map(function (r) { return '<div class="lk-row"><div><b>Renewal:</b> ' + esc(r.title) + ' <span class="lk-who">' + esc(r.client_name || r.client_email) + '</span> ' + dleft(r.days_left) + '</div><button class="cp-btn o s" data-goc="' + esc(r.client_email) + '" data-gotab="renewal">Dekhiye</button></div>'; })).join('');
      if (urg) { h += '<div style="margin-top:.7rem">' + urg + '</div>'; }
    }
    h += '<div class="cp-row" style="margin:.9rem 0 0"><input class="cp-in cp-search" id="lk-q" placeholder="Client ka naam ya email dhoondhiye..." value="' + esc(S.q) + '" style="max-width:420px"><span class="cp-meta">' + L.length + ' clients</span></div>';
    var q = S.q.toLowerCase();
    var F = q ? L.filter(function (c) { return (c.name + ' ' + c.email).toLowerCase().indexOf(q) >= 0; }) : L;
    if (!F.length) { return h + '<div class="lk-empty">' + (q ? 'Is naam se koi client nahi mila.' : (r === 'staff' ? 'Abhi aapko koi client allot nahi hai. Upar "Saare CGA clients" mein kisi bhi client ko dhoondh kar kaam kariye.' : 'Abhi koi client nahi hai.')) + '</div>'; }
    h += '<div class="lk-grid">' + F.slice(0, 200).map(function (c) {
      return '<button class="lk-cc" data-cl="' + esc(c.email) + '"><div class="lk-ct"><span class="lk-av">' + esc(initials(c.name)) + '</span><div style="min-width:0"><b>' + esc(c.name) + '</b><small>' + esc(c.email) + '</small></div></div>' +
        '<div class="lk-chips"><span class="lk-chip">' + c.docs + ' documents</span><span class="lk-chip">' + c.creds + ' logins</span>' + (c.pending_work ? '<span class="lk-chip w">' + c.pending_work + ' kaam chal raha</span>' : '') + (c.groups ? '<span class="lk-chip" style="background:#eaf0ff;color:#2b4aa0">' + esc(c.groups) + '</span>' : '') + '</div></button>';
    }).join('') + '</div>';
    if (F.length > 200) { h += '<p class="cp-meta">Pehle 200 dikhaye. Search se dhoondhiye.</p>'; }
    return h;
  }
  function pendingBox() {
    var P = (S.docs && S.docs.approver && S.docs.pending) || [];
    if (!P.length) { return ''; }
    var g = {}, order = [];
    P.forEach(function (d) { var k = String(d.client_email || '').toLowerCase(); if (!g[k]) { g[k] = []; order.push(k); } g[k].push(d); });
    var h = '<div class="lk-pend"><h3>Approval ke liye documents (' + P.length + ')</h3><div class="cp-meta" style="margin:.2rem 0 .6rem">Staff ne upload kiye hain. Aapke approve karne ke baad hi client ko dikhenge aur client ko email jayega.</div>';
    order.forEach(function (k) {
      var L = g[k], nm = L[0].client || k;
      h += '<div class="cp-row" style="justify-content:space-between;margin:.6rem 0 .3rem"><b>' + esc(nm) + ' <span class="cp-meta">' + esc(k) + ' &middot; ' + L.length + ' document</span></b>' + (L.length > 1 ? '<button class="cp-btn s" style="background:#17773f;border-color:#17773f" data-apall="' + esc(L.map(function (d) { return d.doc_id; }).join(',')) + '">Sab ' + L.length + ' approve kariye</button>' : '') + '</div>';
      h += L.map(function (d) { return docRow(d, false); }).join('');
    });
    return h + '</div>';
  }
  function clientHome() {
    var D = S.docs.docs || [], E = S.ents || [], CR = S.myCreds || [];
    var multi = E.length > 1;
    if (S.ent) { D = D.filter(function (d) { return String(d.client_email || '').toLowerCase() === S.ent; }); CR = CR.filter(function (c) { return String(c.client_email || '').toLowerCase() === S.ent; }); }
    var grp = (E.find(function (x) { return x.group; }) || {}).group || '';
    var h = '<div class="lk-hero"><div><h2>' + (grp ? esc(grp) + ' &middot; ' : '') + 'Digital Locker</h2><p>Aapke saare documents aur portal logins ek surakshit jagah. CGA India.</p></div><div class="lk-stats">' +
      (multi ? '<div class="lk-stat"><b>' + E.length + '</b><span>Members</span></div>' : '') + '<div class="lk-stat"><b>' + (S.docs.docs || []).length + '</b><span>Documents</span></div><div class="lk-stat"><b>' + (S.myCreds || []).length + '</b><span>Logins</span></div></div></div>';
    if (multi) {
      h += '<div class="lk-ents"><button class="lk-ent' + (!S.ent ? ' on' : '') + '" data-ent="">Sab</button>' + E.map(function (x) { return '<button class="lk-ent' + (S.ent === x.email ? ' on' : '') + '" data-ent="' + esc(x.email) + '">' + esc(x.name) + (x.type ? '<small>' + esc(x.type) + '</small>' : '') + '</button>'; }).join('') + '</div>';
    }
    if (S.flash) { h += '<p class="cp-msg ' + S.flash[0] + '">' + esc(S.flash[1]) + '</p>'; }
    var HB = (S.hub || []).filter(function (x) { return !S.ent || String(x.client_email || '').toLowerCase() === S.ent; });
    var dq = HB.filter(function (x) { return x.type === 'docreq' && x.status !== 'received'; }), ans = HB.filter(function (x) { return x.type === 'ticket' && x.status === 'answered'; }), rn = HB.filter(function (x) { return x.type === 'renewal' && x.status !== 'done' && x.days_left != null && x.days_left <= 30; });
    if (dq.length || ans.length || rn.length) {
      h += '<div class="lk-act"><h3>Aapko kya karna hai</h3>' + dq.map(function (x) { return '<div class="lk-ai"><div><b>Document bhejiye:</b> ' + esc(x.title) + (x.due_date ? ' <span class="cp-meta">(' + esc(x.due_date) + ' tak)</span>' : '') + (x.detail ? '<div class="cp-meta">' + esc(x.detail) + '</div>' : '') + '</div><button class="cp-btn s" data-dup="' + esc(x.item_id) + '">Upload kariye</button></div>'; }).join('') +
        ans.map(function (x) { return '<div class="lk-ai"><div><b>CGA ne jawab diya:</b> ' + esc(x.title) + '</div><button class="cp-btn o s" data-goto="tickets" data-topen2="' + esc(x.item_id) + '">Padhiye</button></div>'; }).join('') +
        rn.map(function (x) { return '<div class="lk-ai"><div><b>Renewal:</b> ' + esc(x.title) + ' ' + dleft(x.days_left) + '</div><a class="cp-btn o s" href="https://wa.me/918860084000?text=' + encodeURIComponent('Renewal karna hai: ' + x.title) + '" target="_blank" rel="noopener">Renew karwaiye</a></div>'; }).join('') + '</div>';
    }
    var nF = HB.filter(function (x) { return x.type === 'filing'; }).length, nT = HB.filter(function (x) { return x.type === 'ticket'; }).length, nR = HB.filter(function (x) { return x.type === 'renewal'; }).length;
    var tb = function (k, l) { return '<button class="lk-tab' + (S.ctab === k ? ' on' : '') + '" data-ctab="' + k + '">' + l + '</button>'; };
    h += '<div class="lk-h" style="margin-top:.6rem"><div class="lk-tabs" style="margin:.4rem 0 .2rem;border:0;flex-wrap:wrap">' + tb('docs', 'Documents (' + D.length + ')') + tb('filing', 'Filing status (' + nF + ')') + tb('tickets', 'Sawaal (' + nT + ')') + tb('renewals', 'Renewals (' + nR + ')') + tb('logins', 'Portal logins (' + CR.length + ')') + '</div>' +
      (S.ctab === 'docs' ? '<div class="cp-row" style="margin:0"><button class="cp-btn s" id="lk-open">Document bhejiye</button></div>' : '') + '</div>';
    if (S.ctab === 'docs') {
      if (S.upOpen) { h += uploadForm(''); }
      h += bySection(D, multi && !S.ent, true) + (D.length ? '' : '<div class="lk-empty">Abhi yahan koi document nahi hai. CGA team document daalegi to aapko email aayega. Upar se apne KYC papers bhi bhej sakte hain.</div>');
    } else if (S.ctab === 'filing') {
      h += hubList('filing', null, false).replace(/^/, '') ;
    } else if (S.ctab === 'renewals') {
      h += hubList('renewal', null, false);
    } else if (S.ctab === 'tickets') {
      h += '<div class="lk-up"><label class="cp-lbl">Naya sawaal poochhiye</label>' + (S.ents && S.ents.length > 1 ? '<select class="cp-in" id="tn-who" style="max-width:320px;margin-bottom:.4rem">' + S.ents.map(function (x) { return '<option value="' + esc(x.email) + '">' + esc(x.name) + '</option>'; }).join('') + '</select>' : '') + '<input class="cp-in" id="tn-t" maxlength="120" placeholder="Vishay, jaise: GST refund kab aayega?"><textarea class="cp-in" id="tn-m" maxlength="2000" placeholder="Apna sawaal detail mein likhiye" style="margin-top:.4rem"></textarea><div class="cp-row"><button class="cp-btn s" id="tn-go">Sawaal bhejiye</button></div><p class="cp-msg" id="tn-msg"></p></div>' + tickets(HB.filter(function (x) { return x.type === 'ticket'; }), false);
    } else {
      h += CR.length ? '<p class="lk-note" style="margin:.2rem 0 .7rem">Ye logins CGA team ne aapke liye save kiye hain. Kisi ke saath share na kariye.</p><div class="lk-lg">' + CR.map(function (c) {
        var pw = S.revealed[c.cred_id], who = multi && !S.ent ? entName(c.client_email) : '';
        return '<div class="lk-lc"><span class="lk-pt">' + esc(c.portal) + '</span>' + (who ? ' <span class="lk-who">' + esc(who) + '</span>' : '') +
          '<span class="lk-k">Login ID</span><div class="lk-v">' + esc(c.login_id) + ' <button class="cp-btn o s" data-cp="' + esc(c.login_id) + '" style="padding:.1rem .45rem;font-size:.7rem">Copy</button></div>' +
          '<span class="lk-k" style="margin-top:.4rem">Password</span><div><span class="lk-pw">' + (pw != null ? esc(pw) : '&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;') + '</span> ' +
          (pw != null ? '<button class="cp-btn o s" data-cp="' + esc(pw) + '" style="padding:.1rem .45rem;font-size:.7rem">Copy</button> <button class="cp-btn o s" data-hide="' + esc(c.cred_id) + '" style="padding:.1rem .45rem;font-size:.7rem">Chhupaiye</button>' : '<button class="cp-btn s" data-rv="' + esc(c.cred_id) + '" style="padding:.1rem .5rem;font-size:.7rem">Dikhaiye</button>') + '</div>' +
          (c.extra ? '<div class="lk-note">' + esc(c.extra) + '</div>' : '') + '</div>';
      }).join('') + '</div>' : '<div class="lk-empty">Abhi koi portal login share nahi kiya gaya hai.</div>';
    }
    return h;
  }
  function groupsView() {
    var h = '<button class="lk-back" id="gp-back">&larr; Client Workspace</button><div class="lk-h"><div><h2>Family / Business Groups</h2><div class="cp-meta">Group ka "owner" (jaise family head) login karke poore group ke documents aur shared logins dekh sakta hai.</div></div><div class="cp-row" style="margin:0"><button class="cp-btn s" id="gp-new">+ Naya group</button></div></div>';
    if (S.flash) { h += '<p class="cp-msg ' + S.flash[0] + '">' + esc(S.flash[1]) + '</p>'; }
    if (S.gform) {
      var f = S.gform, opts = (S.clients || []).map(function (c) { return '<option value="' + esc(c.email) + '">' + esc(c.name) + '</option>'; }).join('');
      h += '<div class="lk-up"><label class="cp-lbl">Group ka naam</label><input class="cp-in" id="gf-n" maxlength="80" placeholder="jaise Jain Group" value="' + esc(f.group_name || '') + '" style="max-width:420px"><datalist id="gf-dl">' + opts + '</datalist>' +
        '<div class="lk-mrow" style="font-size:.75rem;font-weight:700;color:var(--cp-mute);margin-top:.8rem"><span>Email (client ka)</span><span>Naam</span><span>Rishta / type</span><span>Sab dekh sake</span><span></span></div>' +
        f.members.map(function (m, i) { return '<div class="lk-mrow"><input class="cp-in" data-gm="' + i + '" data-k="email" list="gf-dl" value="' + esc(m.email) + '" placeholder="client@email.com"><input class="cp-in" data-gm="' + i + '" data-k="name" value="' + esc(m.name) + '"><input class="cp-in" data-gm="' + i + '" data-k="type" value="' + esc(m.type) + '" placeholder="Head / Son / Business / HUF"><label class="lk-sw' + (m.owner ? ' on' : '') + '"><input type="checkbox" data-gm="' + i + '" data-k="owner"' + (m.owner ? ' checked' : '') + '>Owner</label><button class="cp-btn o s" data-gdel="' + i + '">Hataiye</button></div>'; }).join('') +
        '<div class="cp-row"><button class="cp-btn o s" id="gf-add">+ Member jodiye</button></div><div class="cp-row"><button class="cp-btn s" id="gf-go">' + (f.group_id ? 'Update kariye' : 'Group banaiye') + '</button><button class="cp-btn o s" id="gf-x">Band kariye</button></div><p class="cp-msg" id="gf-m"></p></div>';
    }
    var G = S.groups;
    if (!G) { return h + '<div class="lk-empty">Load ho raha hai...</div>'; }
    if (!G.length) { return h + '<div class="lk-empty">Abhi koi group nahi hai. "+ Naya group" se family ya business group banaiye.</div>'; }
    return h + G.map(function (g) {
      return '<div class="lk-gr"><div class="lk-h"><div><b style="color:var(--cp-navy)">' + esc(g.group_name) + '</b><div class="cp-meta">' + g.members.length + ' members &middot; owner: ' + esc(g.owners.join(', ')) + '</div></div><div class="cp-row" style="margin:0"><button class="cp-btn o s" data-gedit="' + esc(g.group_id) + '">Edit</button><button class="cp-btn o s" data-grm="' + esc(g.group_id) + '">Hataiye</button></div></div>' +
        '<div class="lk-chips">' + g.members.map(function (m) { return '<span class="lk-chip">' + esc(m.name || m.email) + (m.type ? ' &middot; ' + esc(m.type) : '') + (g.owners.indexOf(m.email) >= 0 ? ' &#9733;' : '') + '</span>'; }).join('') + '</div></div>';
    }).join('');
  }
  function loadGroups() { call(VAULT, { action: 'groups' }).then(function (r) { S.groups = (r && r.ok) ? r.groups : []; paint(); }).catch(function () { S.groups = []; paint(); }); }
  function html() {
    if (!S.docs) { return '<div class="lk-h"><div><h2>' + 'Client Workspace' + '</h2><div class="cp-meta">Load ho raha hai...</div></div></div>'; }
    if (!S.docs.ok) { return '<div class="lk-h"><h2>Documents</h2></div><p class="cp-msg e">' + esc(S.docs.error || 'Load nahi ho paaya.') + '</p>'; }
    if (role() === 'client') { return clientHome(); }
    if (S.gview) { return groupsView(); }
    return S.sel ? clientPage() : teamHome();
  }

  function paint() {
    var box = document.getElementById('cp-locker');
    if (!box) { return; }
    var qf = document.getElementById('lk-q'), had = qf && document.activeElement === qf, pos = had ? qf.selectionStart : 0;
    box.innerHTML = html();
    wire(box);
    if (had) { var q2 = document.getElementById('lk-q'); if (q2) { q2.focus(); q2.setSelectionRange(pos, pos); } }
  }
  function say(id, t, c) { var m = document.getElementById(id); if (m) { m.className = 'cp-msg ' + (c || ''); m.textContent = t; } }
  function b64Blob(b64, mime) { var bin = atob(b64), n = bin.length, u = new Uint8Array(n); for (var i = 0; i < n; i++) { u[i] = bin.charCodeAt(i); } return new Blob([u], { type: mime || 'application/octet-stream' }); }
  function copy(t, btn) {
    var done = function () { var o = btn.textContent; btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = o; }, 1200); };
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(done, function () {}); }
    else { var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) {} ta.remove(); }
  }
  function each(box, sel, fn) { Array.prototype.forEach.call(box.querySelectorAll(sel), fn); }

  function wire(box) {
    var el;
    if ((el = document.getElementById('lk-open'))) { el.onclick = function () { S.upOpen = !S.upOpen; S.flash = null; paint(); }; }
    if ((el = document.getElementById('lk-x'))) { el.onclick = function () { S.upOpen = false; S.preCode = null; paint(); }; }
    if ((el = document.getElementById('lk-back'))) { el.onclick = function () { S.sel = null; S.upOpen = false; S.credForm = null; S.flash = null; paint(); }; }
    if ((el = document.getElementById('lk-q'))) { el.oninput = function () { S.q = this.value; paint(); }; }
    if ((el = document.getElementById('vf-open'))) { el.onclick = function () { S.credForm = S.credForm ? null : { show_client: false }; S.flash = null; paint(); }; }
    if ((el = document.getElementById('vf-x2'))) { el.onclick = function () { S.credForm = null; paint(); }; }
    each(box, '[data-ent]', function (b) { b.onclick = function () { S.ent = b.getAttribute('data-ent'); S.upOpen = false; paint(); }; });
    each(box, '[data-ctab]', function (b) { b.onclick = function () { S.ctab = b.getAttribute('data-ctab'); S.upOpen = false; paint(); }; });
    if ((el = document.getElementById('gp-open'))) { el.onclick = function () { S.gview = true; S.flash = null; S.gform = null; paint(); loadGroups(); }; }
    if ((el = document.getElementById('gp-back'))) { el.onclick = function () { S.gview = false; S.gform = null; S.flash = null; paint(); }; }
    if ((el = document.getElementById('gp-new'))) { el.onclick = function () { S.gform = { members: [{ email: '', name: '', type: 'Head', owner: true }, { email: '', name: '', type: '', owner: false }] }; S.flash = null; paint(); }; }
    if ((el = document.getElementById('gf-x'))) { el.onclick = function () { S.gform = null; paint(); }; }
    function syncG() { if (!S.gform) { return; } var n = document.getElementById('gf-n'); if (n) { S.gform.group_name = n.value; } each(box, '[data-gm]', function (inp) { var m = S.gform.members[Number(inp.getAttribute('data-gm'))], k = inp.getAttribute('data-k'); if (!m) { return; } if (k === 'owner') { m.owner = inp.checked; } else { m[k] = inp.value; if (k === 'email') { var c = (S.clients || []).find(function (x) { return x.email === inp.value.trim().toLowerCase(); }); if (c && !m.name) { m.name = c.name; } } } }); }
    if ((el = document.getElementById('gf-add'))) { el.onclick = function () { syncG(); S.gform.members.push({ email: '', name: '', type: '', owner: false }); paint(); }; }
    each(box, '[data-gdel]', function (b) { b.onclick = function () { syncG(); S.gform.members.splice(Number(b.getAttribute('data-gdel')), 1); paint(); }; });
    each(box, '[data-gm][data-k="email"]', function (inp) { inp.onchange = function () { syncG(); paint(); }; });
    each(box, '[data-gedit]', function (b) { b.onclick = function () { var g = (S.groups || []).find(function (x) { return x.group_id === b.getAttribute('data-gedit'); }); if (g) { S.gform = { group_id: g.group_id, group_name: g.group_name, members: g.members.map(function (m) { return { email: m.email, name: m.name, type: m.type, owner: g.owners.indexOf(m.email) >= 0 }; }) }; S.flash = null; paint(); } }; });
    each(box, '[data-grm]', function (b) { b.onclick = function () { if (!confirm('Ye group hata dein? Members ke apne documents waise hi rahenge.')) { return; } call(VAULT, { action: 'group_delete', group_id: b.getAttribute('data-grm') }).then(function (r) { S.flash = r && r.ok ? ['k', r.msg] : ['e', (r && r.error) || 'Nahi hua.']; loadGroups(); S.clients = null; call(VAULT, { action: 'clients' }).then(function (v) { S.clients = (v && v.ok) ? v.clients : []; }); }); }; });
    if ((el = document.getElementById('gf-go'))) {
      el.onclick = function () {
        syncG(); var f = S.gform, btn = this;
        var mem = f.members.map(function (m) { return { email: String(m.email || '').trim().toLowerCase(), name: String(m.name || '').trim(), type: String(m.type || '').trim() }; }).filter(function (m) { return m.email; });
        var own = f.members.filter(function (m) { return m.owner && m.email; }).map(function (m) { return String(m.email).trim().toLowerCase(); });
        btn.disabled = true; say('gf-m', 'Save ho raha hai...');
        call(VAULT, { action: 'group_save', group_id: f.group_id || '', group_name: f.group_name || '', members: mem, owners: own }).then(function (r) {
          btn.disabled = false;
          if (r && r.ok) { S.gform = null; S.flash = ['k', r.msg]; loadGroups(); call(VAULT, { action: 'clients' }).then(function (v) { if (v && v.ok) { S.clients = v.clients; } }); }
          else { say('gf-m', (r && r.error) || 'Save nahi hua.', 'e'); }
        }).catch(function () { btn.disabled = false; say('gf-m', 'Network error.', 'e'); });
      };
    }
    each(box, '[data-topen]', function (b) { b.onclick = function () { var id = b.getAttribute('data-topen'); S.openT = S.openT === id ? '' : id; paint(); }; });
    each(box, '[data-topen2]', function (b) { b.onclick = function () { S.ctab = 'tickets'; S.openT = b.getAttribute('data-topen2'); paint(); }; });
    each(box, '[data-goc]', function (b) { b.onclick = function () { S.sel = b.getAttribute('data-goc'); S.tab = b.getAttribute('data-gotab'); S.flash = null; S.hform = null; paint(); if (!S.creds[S.sel]) { loadCreds(S.sel); } loadHubC(S.sel); }; });
    function hubCall(body, msgId, after) { call(HUB, body).then(function (r) { if (r && r.ok) { S.flash = ['k', r.msg]; S.hform = null; after(r); } else { if (msgId) { say(msgId, (r && r.error) || 'Nahi hua.', 'e'); } else { S.flash = ['e', (r && r.error) || 'Nahi hua.']; paint(); } } }).catch(function () { if (msgId) { say(msgId, 'Network error.', 'e'); } }); }
    function refreshHub() { if (role() === 'client') { call(HUB, { action: 'list' }).then(function (h) { S.hub = (h && h.ok) ? h.items : S.hub; paint(); }); } else { loadHubC(S.sel); call(HUB, { action: 'list' }).then(function (h) { if (h && h.ok) { S.hubSum = h.summary; } }); } }
    if ((el = document.getElementById('tn-go'))) { el.onclick = function () { var t = (document.getElementById('tn-t').value || '').trim(), m = (document.getElementById('tn-m').value || '').trim(), w = document.getElementById('tn-who'); if (t.length < 3 || m.length < 3) { say('tn-msg', 'Vishay aur sawaal dono likhiye.', 'e'); return; } this.disabled = true; say('tn-msg', 'Bhej rahe hain...'); hubCall({ action: 'ticket_new', title: t, message: m, client_email: role() === 'client' ? (w ? w.value : '') : S.sel }, 'tn-msg', refreshHub); }; }
    each(box, '[data-trep]', function (b) { b.onclick = function () { var id = b.getAttribute('data-trep'), ta = document.getElementById('tr-' + id), m = ta ? ta.value.trim() : ''; if (m.length < 2) { return; } b.disabled = true; hubCall({ action: 'ticket_reply', item_id: id, message: m }, null, refreshHub); }; });
    each(box, '[data-tclose]', function (b) { b.onclick = function () { b.disabled = true; hubCall({ action: 'ticket_close', item_id: b.getAttribute('data-tclose') }, null, refreshHub); }; });
    if ((el = document.getElementById('pf-go'))) { el.onclick = function () { var g = function (k) { var x = document.getElementById('pf-' + k); return x ? (x.type === 'checkbox' ? x.checked : x.value) : ''; }; this.disabled = true; say('pf-m', 'Save ho raha hai...'); hubCall({ action: 'save', type: 'profile', client_email: S.sel, profile: { gst: g('gst'), itr: g('itr'), tds: g('tds'), adv: g('adv'), gstr9: g('gstr9'), roc: g('roc'), pf: g('pf') } }, 'pf-m', refreshHub); }; }
    if ((el = document.getElementById('hf-open'))) { el.onclick = function () { S.hform = S.hform ? null : { type: this.getAttribute('data-type') }; S.flash = null; paint(); }; }
    if ((el = document.getElementById('hf-x2'))) { el.onclick = function () { S.hform = null; paint(); }; }
    each(box, '[data-hed]', function (b) { b.onclick = function () { var x = (S.hubC[S.sel] || []).find(function (i) { return i.item_id === b.getAttribute('data-hed'); }); if (x) { S.hform = { type: x.type, item_id: x.item_id, title: x.title, period: x.period, due_date: x.due_date, status: x.status, detail: x.detail }; S.flash = null; paint(); } }; });
    each(box, '[data-hdel]', function (b) { b.onclick = function () { if (!confirm('Ye item hata dein?')) { return; } hubCall({ action: 'delete', item_id: b.getAttribute('data-hdel') }, null, refreshHub); }; });
    if ((el = document.getElementById('hf-go'))) { el.onclick = function () { var f = S.hform || {}, g = function (i) { var x = document.getElementById(i); return x ? x.value.trim() : ''; }; var body = { action: 'save', type: this.getAttribute('data-type'), item_id: f.item_id || '', client_email: S.sel, title: g('hf-t'), period: g('hf-p'), due_date: g('hf-d'), status: g('hf-s'), detail: g('hf-x'), copy: !!(document.getElementById('hf-c') && document.getElementById('hf-c').checked) }; if (body.title.length < 2) { say('hf-m', 'Title bhariye.', 'e'); return; } this.disabled = true; say('hf-m', 'Save ho raha hai...'); hubCall(body, 'hf-m', refreshHub); }; }
    each(box, '[data-rcopy]', function (b) { b.onclick = function () { S.ctab = 'docs'; S.tab = 'docs'; S.upOpen = false; paint(); }; });
    each(box, '[data-dup]', function (b) { b.onclick = function () { var x = (S.hub || []).find(function (i) { return i.item_id === b.getAttribute('data-dup'); }); S.upFor = x || null; S.ctab = 'docs'; S.upOpen = true; S.flash = null; paint(); var t = document.getElementById('lk-t'); if (t && x) { t.value = x.title; } var w = document.getElementById('lk-who'); if (w && x) { w.value = String(x.client_email || '').toLowerCase(); } }; });
    each(box, '[data-cl]', function (b) { b.onclick = function () { S.sel = b.getAttribute('data-cl'); S.tab = 'docs'; S.upOpen = false; S.credForm = null; S.flash = null; S.hform = null; paint(); if (!S.creds[S.sel]) { loadCreds(S.sel); } loadHubC(S.sel); }; });
    each(box, '[data-tab]', function (b) { b.onclick = function () { S.tab = b.getAttribute('data-tab'); S.upOpen = false; S.credForm = null; S.hform = null; S.openT = ''; paint(); }; });
    each(box, '[data-cp]', function (b) { b.onclick = function () { copy(b.getAttribute('data-cp'), b); }; });
    each(box, '[data-hide]', function (b) { b.onclick = function () { delete S.revealed[b.getAttribute('data-hide')]; paint(); }; });
    each(box, '[data-rv]', function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-rv'); b.disabled = true; b.textContent = '...';
        call(VAULT, { action: 'reveal', cred_id: id }).then(function (r) {
          if (r && r.ok) { S.revealed[id] = r.secret; setTimeout(function () { delete S.revealed[id]; paint(); }, 60000); paint(); }
          else { b.disabled = false; b.textContent = 'Dikhaiye'; alert((r && r.error) || 'Nahi hua.'); }
        }).catch(function () { b.disabled = false; b.textContent = 'Dikhaiye'; });
      };
    });
    each(box, '[data-tg]', function (cb) {
      cb.onchange = function () {
        var id = cb.getAttribute('data-tg'), on = cb.checked;
        cb.disabled = true;
        call(VAULT, { action: 'toggle', cred_id: id, show_client: on }).then(function (r) {
          if (r && r.ok) { (S.creds[S.sel] || []).forEach(function (x) { if (x.cred_id === id) { x.show_client = on; } }); S.flash = ['k', r.msg]; }
          else { S.flash = ['e', (r && r.error) || 'Nahi hua.']; }
          paint();
        }).catch(function () { cb.disabled = false; cb.checked = !on; });
      };
    });
    each(box, '[data-ed]', function (b) { b.onclick = function () { var id = b.getAttribute('data-ed'); var c = (S.creds[S.sel] || []).find(function (x) { return x.cred_id === id; }); if (c) { S.credForm = { cred_id: c.cred_id, portal: c.portal, login_id: c.login_id, extra: c.extra, show_client: c.show_client }; S.flash = null; paint(); } }; });
    each(box, '[data-rc]', function (b) {
      b.onclick = function () {
        if (!confirm('Ye portal login hata dein?')) { return; }
        call(VAULT, { action: 'delete', cred_id: b.getAttribute('data-rc') }).then(function (r) { S.flash = r && r.ok ? ['k', r.msg] : ['e', (r && r.error) || 'Nahi hua.']; loadCreds(S.sel); bumpClient(S.sel, 'creds', -1); });
      };
    });
    if ((el = document.getElementById('vf-go'))) {
      el.onclick = function () {
        var f = S.credForm || {}, btn = this;
        var body = { action: 'save', client_email: S.sel, cred_id: f.cred_id || '', portal: document.getElementById('vf-p').value, login_id: document.getElementById('vf-l').value.trim(), secret: document.getElementById('vf-s').value, extra: document.getElementById('vf-x').value.trim(), show_client: document.getElementById('vf-sh').checked };
        if (!body.login_id) { say('vf-m', 'Login ID bhariye.', 'e'); return; }
        if (!f.cred_id && !body.secret) { say('vf-m', 'Password bhariye.', 'e'); return; }
        btn.disabled = true; say('vf-m', 'Save ho raha hai...');
        call(VAULT, body).then(function (r) {
          btn.disabled = false;
          if (r && r.ok) { S.credForm = null; S.flash = ['k', r.msg]; if (!f.cred_id) { bumpClient(S.sel, 'creds', 1); } loadCreds(S.sel); }
          else { say('vf-m', (r && r.error) || 'Save nahi hua.', 'e'); }
        }).catch(function () { btn.disabled = false; say('vf-m', 'Network error.', 'e'); });
      };
    }
    if ((el = document.getElementById('lk-go'))) {
      el.onclick = function () {
        var go = this, fi = document.getElementById('lk-f'), files = fi && fi.files ? Array.prototype.slice.call(fi.files) : [], eng = document.getElementById('lk-eng');
        if (!files.length) { say('lk-m', 'File chuniye.', 'e'); return; }
        var big = files.filter(function (f) { return f.size > MAX; });
        if (big.length) { say('lk-m', big.map(function (f) { return f.name; }).join(', ') + ': 8 MB se badi hai. Chhoti karke dobara chuniye.', 'e'); return; }
        if (files.length > 50) { say('lk-m', 'Ek baar mein 50 tak files chuniye.', 'e'); return; }
        var base = { action: 'upload', eng_id: eng ? eng.value : '' };
        var ct = document.getElementById('lk-cat'); if (ct) { base.category = ct.value; }
        var fyEl = document.getElementById('lk-fy'); if (fyEl) { base.fy = fyEl.value; }
        var wh = document.getElementById('lk-who'); if (wh) { base.client_email = wh.value; }
        if (role() !== 'client' && !base.eng_id) {
          if (S.sel) { base.client_email = S.sel; var cc = (S.clients || []).find(function (x) { return x.email === S.sel; }); base.client_name = cc ? cc.name : ''; }
          else {
            var ccEl = document.getElementById('lk-cc'); base.client_code = ccEl ? ccEl.value : '';
            var ce = document.getElementById('lk-ce'); var cn = document.getElementById('lk-cn');
            if (!base.client_code) { base.client_email = ce ? ce.value.trim().toLowerCase() : ''; base.client_name = cn ? cn.value.trim() : ''; }
          }
          if (!base.client_email && !base.client_code) { say('lk-m', 'Client dhoondh kar chuniye ya service chuniye.', 'e'); return; }
          if (base.client_email && !/^[^@ ]+@[^@ ]+\.[^@ ]+$/.test(base.client_email || '')) { say('lk-m', 'Client ka sahi email daaliye.', 'e'); return; }
        }
        var tIn = (document.getElementById('lk-t').value || '').trim();
        var total = files.length, done = 0, fail = [], types = {}, pend = false;
        go.disabled = true;
        function next(i) {
          if (i >= total) {
            go.disabled = false;
            var tl = Object.keys(types).map(function (k) { return k + ' (' + types[k] + ')'; }).join(', ');
            if (!fail.length) { S.upOpen = false; S.preType = ''; S.preCode = null; S.flash = ['k', (total > 1 ? total + ' documents upload ho gaye' : 'Document upload ho gaya') + (tl ? ': ' + tl : '') + (role() === 'client' ? '. CGA team ko alert chala gaya.' : (pend ? '. Admin approval ke baad client ko dikhenge (admin ko email gaya).' : '. Client ko ek email gaya.'))]; if (S.upFor) { var q = S.upFor; S.upFor = null; call(HUB, { action: 'docreq_done', item_id: q.item_id }).then(function () { loadAll(); }); } else { loadAll(); } }
            else { say('lk-m', done + ' upload hue, ' + fail.length + ' nahi hue: ' + fail.join('; '), 'e'); if (done) { loadAll(); } }
            return;
          }
          var f = files[i];
          say('lk-m', 'Upload ho raha hai ' + (i + 1) + ' / ' + total + ': ' + f.name + ' (' + kb(f.size) + ')');
          var rd = new FileReader();
          rd.onerror = function () { fail.push(f.name + ': padh nahi paaye'); next(i + 1); };
          rd.onload = function () {
            var body = {}; Object.keys(base).forEach(function (k) { body[k] = base[k]; });
            body.file_name = f.name; body.mime = f.type || ''; body.title = (total === 1 && tIn) ? tIn : f.name.replace(/\.[^.]+$/, '');
            body.b64 = String(rd.result).split(',')[1] || '';
            body.notify = (i === total - 1); body.batch_total = total;
            call(DOCS, body).then(function (r) {
              if (r && r.ok) { done++; if (r.pending) { pend = true; } if (r.type) { types[r.type] = (types[r.type] || 0) + 1; } }
              else { fail.push(f.name + ': ' + ((r && r.error) || 'nahi hua')); }
              next(i + 1);
            }).catch(function () { fail.push(f.name + ': network error'); next(i + 1); });
          };
          rd.readAsDataURL(f);
        }
        next(0);
      };
    }
    each(box, '[data-secf]', function (b) { b.onclick = function () { S.secF = b.getAttribute('data-secf'); paint(); }; });
    each(box, '[data-kyc]', function (b) { b.onclick = function () { S.preType = b.getAttribute('data-kyc'); S.upOpen = true; S.flash = null; paint(); var f = document.getElementById('lk-f'); if (f) { f.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }; });
    each(box, '[data-rt]', function (sel) {
      sel.onchange = function () {
        var v = sel.value; sel.disabled = true;
        call(DOCS, { action: 'retype', doc_id: sel.getAttribute('data-rt'), category: v }).then(function (r) { S.flash = r && r.ok ? ['k', 'Section badal diya: ' + v] : ['e', (r && r.error) || 'Nahi hua.']; loadAll(); }).catch(function () { sel.disabled = false; });
      };
    });
    each(box, '[data-dl]', function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-dl'), t = b.textContent; b.disabled = true; b.textContent = 'Aa raha hai...';
        call(DOCS, { action: 'download', doc_id: id }).then(function (r) {
          b.disabled = false; b.textContent = t;
          if (!r || !r.ok || !r.b64) { alert((r && r.error) || 'Download nahi hua.'); return; }
          var url = URL.createObjectURL(b64Blob(r.b64, r.mime)), a = document.createElement('a');
          a.href = url; a.download = r.name || 'document'; document.body.appendChild(a); a.click();
          setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 15000);
        }).catch(function () { b.disabled = false; b.textContent = t; });
      };
    });
    var dq = box.querySelector('#lk-dq');
    if (dq) {
      var dt = null, dseq = 0;
      var drun = function () {
        var q = dq.value.trim(), outd = box.querySelector('#lk-dr');
        S.dq = q; clearTimeout(dt);
        if (q.length < 3) { outd.innerHTML = ''; return; }
        dt = setTimeout(function () {
          var my = ++dseq;
          outd.innerHTML = '<div class="cp-meta">Dhoondh rahe hain...</div>';
          call(DOCS, { action: 'clients', q: q }).then(function (r) {
            if (my !== dseq) { return; }
            var L = (r && r.ok && r.clients) || [];
            if (!L.length) { outd.innerHTML = '<div class="cp-meta">' + esc((r && r.error) || 'Koi client nahi mila.') + '</div>'; return; }
            outd.innerHTML = L.map(function (c) { return '<div class="lk-drow"><div><b>' + esc(c.name) + '</b> <span class="cp-meta">' + esc(c.code) + '</span><small>' + esc(c.mob || 'mobile record mein nahi') + '</small></div><div class="cp-row" style="margin:0"><a class="cp-btn o s" style="text-decoration:none" href="/kit-staff.html?q=' + encodeURIComponent(c.code) + '">Services &amp; Sign</a>' + (c.ok ? '<button class="cp-btn s" data-dsel="' + esc(c.code) + '" data-dnm="' + esc(c.name) + '">Documents upload</button>' : '<span class="cp-meta">mobile / email record update karwaiye</span>') + '</div></div>'; }).join('');
            each(outd, '[data-dsel]', function (bt) { bt.onclick = function () { S.preCode = { code: bt.getAttribute('data-dsel'), name: bt.getAttribute('data-dnm') }; S.upOpen = true; S.flash = null; paint(); var f = document.getElementById('lk-f'); if (f) { f.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }; });
          }).catch(function () { outd.innerHTML = '<div class="cp-meta">Network problem.</div>'; });
        }, 350);
      };
      dq.oninput = drun;
      if ((S.dq || '').length >= 3) { drun(); }
    }
    var cq = box.querySelector('#lk-cq');
    if (cq) {
      var tmr = null, seq = 0;
      cq.oninput = function () {
        var q = cq.value.trim(), out = box.querySelector('#lk-cr'), cc = box.querySelector('#lk-cc');
        cc.value = '';
        clearTimeout(tmr);
        if (q.length < 3) { out.innerHTML = ''; return; }
        tmr = setTimeout(function () {
          var my = ++seq;
          out.innerHTML = '<button disabled>Dhoondh rahe hain...</button>';
          call(DOCS, { action: 'clients', q: q }).then(function (r) {
            if (my !== seq) { return; }
            var L = (r && r.ok && r.clients) || [];
            if (!L.length) { out.innerHTML = '<button disabled>' + esc((r && r.error) || 'Koi client nahi mila.') + '</button>'; return; }
            out.innerHTML = L.map(function (c) { return '<button type="button" data-cc="' + esc(c.code) + '"' + (c.ok ? '' : ' disabled') + '><b>' + esc(c.name) + '</b> &middot; ' + esc(c.code) + '<small>' + esc(c.mob || 'mobile nahi') + (c.ok ? '' : ' &middot; mobile / email record mein nahi, pehle record update karwaiye') + '</small></button>'; }).join('');
            each(out, '[data-cc]', function (bt) { bt.onclick = function () { cc.value = bt.getAttribute('data-cc'); cq.value = bt.querySelector('b').textContent + ' (' + cc.value + ')'; out.innerHTML = ''; }; });
          }).catch(function () { out.innerHTML = '<button disabled>Network problem.</button>'; });
        }, 350);
      };
    }
    function apCall(ids, act, btn, reason) {
      if (btn) { btn.disabled = true; }
      call(DOCS, { action: act, doc_ids: ids, reason: reason || '' }).then(function (r) { S.flash = r && r.ok ? ['k', r.msg] : ['e', (r && r.error) || 'Nahi hua.']; loadAll(); }).catch(function () { if (btn) { btn.disabled = false; } });
    }
    each(box, '[data-apv]', function (b) { b.onclick = function () { apCall([b.getAttribute('data-apv')], 'approve', b); }; });
    each(box, '[data-apall]', function (b) { b.onclick = function () { apCall(b.getAttribute('data-apall').split(','), 'approve', b); }; });
    each(box, '[data-rej]', function (b) { b.onclick = function () { var why = window.prompt('Reject ka kaaran (upload karne wale staff ko email jayega):', ''); if (why === null) { return; } apCall([b.getAttribute('data-rej')], 'reject', b, why); }; });
    each(box, '[data-rm]', function (b) {
      b.onclick = function () {
        if (!confirm('Ye document locker se hata dein?')) { return; }
        b.disabled = true;
        call(DOCS, { action: 'delete', doc_id: b.getAttribute('data-rm') }).then(function (r) { S.flash = r && r.ok ? ['k', r.msg] : ['e', (r && r.error) || 'Nahi hua.']; loadAll(); });
      };
    });
  }
  function bumpClient(em, k, n) { (S.clients || []).forEach(function (c) { if (c.email === em) { c[k] = Math.max(0, (c[k] || 0) + n); } }); }

  function inject() {
    var top = app.querySelector('.cp-top') || app.querySelector('.cp-hero');
    if (!top) { if (!sess()) { S.docs = null; S.clients = null; S.sel = null; S.creds = {}; S.revealed = {}; S.myCreds = null; } return; }
    if (document.getElementById('cp-locker')) { return; }
    var box = document.createElement('div');
    box.id = 'cp-locker'; box.className = 'cp-card';
    var anchor = app.querySelector('.cp-kpis') || top;
    anchor.parentNode.insertBefore(box, anchor.nextSibling);
    paint();
    if (!S.docs && !S.loading) { loadAll(); }
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (t && (t.id === 'cp-ref' || t.id === 'cp-out')) { S.docs = null; S.clients = null; S.creds = {}; S.revealed = {}; S.myCreds = null; S.ents = null; S.groups = null; S.hub = null; S.hubC = {}; S.hubSum = null; S.flash = null; S.upOpen = false; if (t.id === 'cp-out') { S.sel = null; S.ent = ''; S.gview = false; } }
  }, true);
  new MutationObserver(inject).observe(app, { childList: true });
  inject();
})();

/* Password generator for the vault form (24 Nov 2026): two random Hindi words + digit + symbol + digits, 10-15 chars, GST portal rules. */
(function () {
  var W = ['Neem', 'Kaju', 'Gulab', 'Tawa', 'Patang', 'Doodh', 'Aam', 'Badal', 'Chand', 'Dhoop', 'Gamla', 'Hira', 'Imli', 'Jamun', 'Kela', 'Lassi', 'Mitti', 'Nadi', 'Pankh', 'Ret', 'Sagar', 'Tara', 'Ullu', 'Van', 'Yatra', 'Zeera', 'Ganna', 'Moti', 'Sona', 'Chai', 'Diya', 'Ghanti', 'Jhula', 'Kalam', 'Lattu', 'Mor', 'Naav', 'Pul', 'Rang', 'Suraj', 'Tota', 'Bagh', 'Dhol', 'Gaadi', 'Haldi', 'Kesar', 'Lauki', 'Methi', 'Palak', 'Raja', 'Seb', 'Til', 'Anaar', 'Bel', 'Chhata', 'Dhaga', 'Ghoda', 'Joota', 'Kursi', 'Mela'];
  var SY = '@#!$%&*';
  function rnd(n) { var a = new Uint32Array(1); (window.crypto || window.msCrypto).getRandomValues(a); return a[0] % n; }
  function gen() {
    for (var t = 0; t < 50; t++) {
      var p = W[rnd(W.length)] + rnd(10) + W[rnd(W.length)] + SY.charAt(rnd(SY.length)) + (10 + rnd(90));
      if (p.length >= 10 && p.length <= 15 && /[A-Z]/.test(p) && /[a-z]/.test(p) && /[0-9]/.test(p) && /[^A-Za-z0-9]/.test(p)) { return p; }
    }
    return 'Neem7Kaju#42';
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('#vf-gen, #vf-cp') : null;
    if (!b) { return; }
    e.preventDefault();
    var inp = document.getElementById('vf-s');
    if (!inp) { return; }
    if (b.id === 'vf-gen') { inp.value = gen(); inp.type = 'text'; inp.focus(); }
    else if (inp.value) { try { navigator.clipboard.writeText(inp.value); b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1500); } catch (x) { inp.type = 'text'; inp.select(); } }
  });
})();
