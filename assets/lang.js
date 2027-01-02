/* Google Analytics 4 (CGA India) — loaded once on every page via lang.js */
(function () {
  if (window.__cgaGA) { return; }
  window.__cgaGA = 1;
  var id = 'G-RELRD3NTXG';
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  (document.head || document.documentElement).appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', id);
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!a) { return; }
    var h = a.getAttribute('href') || '';
    if (h.indexOf('wa.me') > -1 || h.indexOf('whatsapp.com') > -1) { window.gtag('event', 'whatsapp_click', { link_url: h }); }
    else if (h.indexOf('tel:') === 0) { window.gtag('event', 'phone_click', { link_url: h }); }
    else if (h.indexOf('pay.html') > -1) { window.gtag('event', 'begin_checkout', { method: 'pay_page' }); }
  }, true);
})();

/* CGA lead tracking: one place that tells GA4 when a form really reached our server.
   Watches fetch() calls to the n8n webhooks; fires generate_lead / sign_up / begin_checkout / tool_use
   only after a successful reply, never twice for the same submit, and not if the page already sent it. */
(function () {
  if (window.__cgaLeadHook || !window.fetch) { return; }
  window.__cgaLeadHook = 1;
  var g0 = window.gtag;
  if (typeof g0 === 'function' && !g0.__cga) {
    window.gtag = function () { if (arguments[0] === 'event' && arguments[1] === 'generate_lead') { window.__cgaLastLead = Date.now(); } return g0.apply(this, arguments); };
    window.gtag.__cga = 1;
  }
  var LEAD = { 'lead': 'form', 'cga-enquiry': 'enquiry', 'cga-booking': 'booking', 'cga-helpdesk': 'tax_help_desk', 'cga-coupon': 'coupon', 'cga-coupon-x': 'coupon', 'cga-associate-apply': 'associate_apply' };
  var SIGN = { 'cga-samvaad': 'newsletter', 'cga-onboard': 'client_onboard', 'cga-signup': 'portal_signup' };
  var SKIP = /^(slots|check|status|list|get|seats|otp|verify|unsubscribe|login|dashboard)$/;
  var last = {};
  function send(name, p) { try { if (window.gtag) { window.gtag('event', name, p); } } catch (x) {} }
  var f0 = window.fetch;
  window.fetch = function (input, init) {
    var url = '', body = {}, hook = '';
    try {
      url = typeof input === 'string' ? input : (input && input.url) || '';
      var m = /cga\.app\.n8n\.cloud\/webhook\/([a-z0-9-]+)/.exec(url);
      hook = m ? m[1] : '';
      if (hook && init && typeof init.body === 'string') { try { body = JSON.parse(init.body) || {}; } catch (x) { body = {}; } }
    } catch (x) { hook = ''; }
    var p = f0.apply(this, arguments);
    if (!hook || !(LEAD[hook] || SIGN[hook] || hook === 'cga-pay-order' || hook === 'cga-notice-decoder')) { return p; }
    var act = String(body.action || '');
    if (act && SKIP.test(act) && !(hook === 'cga-samvaad' && act === 'subscribe')) { return p; }
    if (hook === 'cga-samvaad' && act !== 'subscribe') { return p; }
    if (hook === 'cga-onboard' && act !== 'submit') { return p; }
    if (hook === 'cga-booking' && act !== 'book') { return p; }
    var t0 = Date.now();
    var page = location.pathname.replace(/^\//, '').replace(/\.html$/, '') || 'home';
    p.then(function (r) {
      if (!r || !r.ok) { return; }
      if (last[hook] && Date.now() - last[hook] < 10000) { return; }
      last[hook] = Date.now();
      if (LEAD[hook]) {
        setTimeout(function () {
          if (window.__cgaLastLead && window.__cgaLastLead >= t0) { return; }
          send('generate_lead', { method: LEAD[hook], service: String(body.service || body.plan || '').slice(0, 90), form_page: page });
        }, 1500);
        try { if (window.__cgaAdLead) { window.__cgaAdLead(LEAD[hook] + ':' + page); } } catch (x) {}
      } else if (SIGN[hook]) {
        send('sign_up', { method: SIGN[hook], form_page: page });
      } else if (hook === 'cga-pay-order') {
        var v = Math.round(Number(body.amount || 0)) || 0;
        send('begin_checkout', { currency: 'INR', value: v, items: [{ item_name: String(body.service || 'CGA service').slice(0, 90), price: v, quantity: 1 }] });
      } else if (hook === 'cga-notice-decoder' && !window.__cgaNdSent) {
        window.__cgaNdSent = 1;
        send('tool_use', { tool: 'notice_decoder', form_page: page });
      }
    }, function () {});
    return p;
  };
})();

/* CGA layout guard: long words (e.g. ACIT/ITO) never push a page sideways */
(function () { var st = document.createElement('style'); st.textContent = 'h1,h2,h3,h4{overflow-wrap:break-word}@media(max-width:760px){footer a,.ft-cities a,.ft-legal a,.ft-mail,a[href^="tel:"]:not(.topbar a),a[href^="mailto:"]:not(.topbar a),.crumb a{display:inline-block;padding-top:6px;padding-bottom:6px;min-height:32px}}'; (document.head || document.documentElement).appendChild(st); })();

/* CGA mega menu v2 — rebuilds the Services dropdown on English pages (one place for every service) */
(function () {
  var seg = location.pathname.split('/').filter(Boolean);
  if (seg.length > 1 && /^(hi|pa|mr|gu|bn|te|ta|ur|kn|or|ml|as)$/.test(seg[0])) { return; }
  var G = [
    ['tax', 'Tax &amp; GST', 'Income tax, GST aur notices', [
      ['itr-filing.html', 'ITR Filing', 'Salary, business, capital gains'],
      ['income-tax-notice.html', 'Income Tax Notice Reply', 'Scrutiny, reassessment, demand'],
      ['tds-returns.html', 'TDS Returns', '24Q, 26Q, 27Q, Form 16'],
      ['capital-gains-tax.html', 'Capital Gains Tax', 'Property, shares, Sec 54/54F'],
      ['gst-registration.html', 'GST Registration', 'Naya GSTIN, amendment'],
      ['gst-return-filing.html', 'GST Return Filing', 'GSTR-1, 3B monthly'],
      ['gst-annual-return.html', 'GST Annual Return', 'GSTR-9 aur 9C'],
      ['gst-refund.html', 'GST Refund', 'Export, LUT, inverted duty'],
      ['crypto-tax.html', 'Crypto / VDA Tax', '30% tax, 1% TDS'],
      ['foreign-income.html', 'NRI &amp; Foreign Income', 'NRI return, foreign assets'],
      ['international-tax.html', 'International Tax', 'Transfer pricing, DTAA'],
      ['ecommerce-sellers.html', 'E-commerce Sellers', 'Amazon, Flipkart GST'],
      ['tax-litigation.html', 'Tax Litigation &amp; Appeals', 'CIT(A), ITAT, High Court']
    ]],
    ['co', 'Company &amp; Startup', 'Registration se compliance tak', [
      ['pvt-ltd-incorporation.html', 'Pvt Ltd Registration', 'SPICe+, DIN, PAN, TAN'],
      ['nri-company-registration.html', 'NRI / OCI Company Setup', 'Videsh se India mein company'],
      ['llp-partnership.html', 'LLP &amp; Partnership', 'Deed, LLP agreement'],
      ['business-registrations.html', 'Udyam, IEC, DSC', 'Shop Act, professional tax'],
      ['roc-annual-compliance.html', 'ROC Annual Compliance', 'AOC-4, MGT-7, DIR-3 KYC'],
      ['company-secretarial.html', 'Company Secretarial', 'Director, share transfer, MCA'],
      ['company-closure.html', 'Company Closure', 'STK-2, LLP Form 24'],
      ['company-buy-sell.html', 'Company Takeover', 'Buy / sell, share transfer', 'Naya'],
      ['ngo-registration.html', 'NGO &middot; 12AB &middot; 80G', 'Trust, society, exemption'],
      ['section-8-company.html', 'Section 8 Company', 'Licence, CSR-1'],
      ['society-compliance.html', 'Society &amp; Co-operative', 'Registration, annual return', 'Naya'],
      ['producer-company.html', 'Producer Company (FPO)', 'Farmer producer org'],
      ['startup.html', 'Startup Services', 'Incorporation se funding'],
      ['startup-india.html', 'Startup India &amp; Grants', 'DPIIT, 80-IAC, seed fund'],
      ['trademark-ip.html', 'Trademark &amp; IP', 'Search, filing, objection'],
      ['iso-certification.html', 'ISO Certification', '9001, 14001, 45001, 22000'],
      ['fssai-licence.html', 'FSSAI Licence', 'Basic, state, central'],
      ['fema-rbi-compliance.html', 'FEMA &amp; RBI', 'FDI, FC-GPR, ODI, FLA']
    ]],
    ['fin', 'Audit, Bank &amp; Finance', 'Audit, loan file aur books', [
      ['bank-loan-documents.html', 'Bank Loan Documents', 'Provisional, projected, CMA', 'Rate list'],
      ['project-report-loan.html', 'Project Report &amp; CMA', 'Term loan, Mudra, PMEGP'],
      ['ca-certificates.html', 'CA Certificates', 'Net worth, turnover, UDIN'],
      ['audit-assurance.html', 'Audit &amp; Assurance', 'Tax, statutory, internal audit'],
      ['secretarial-audit.html', 'Secretarial Audit', 'Section 204, MR-3'],
      ['stock-audit.html', 'Stock Audit', 'Bank, inventory valuation'],
      ['cost-audit.html', 'Cost Audit (CMA)', 'Cost records, costing'],
      ['due-diligence.html', 'Due Diligence', 'Financial, tax, legal'],
      ['business-valuation.html', 'Business Valuation', 'Rule 11UA, FEMA, ESOP'],
      ['accounting-bookkeeping.html', 'Accounting &amp; Bookkeeping', 'Tally, Zoho, Busy'],
      ['virtual-cfo.html', 'Virtual CFO', 'MIS, cash flow, budget'],
      ['nbfc-nidhi-microfinance.html', 'NBFC, Nidhi &amp; Microfinance', 'RBI, NDH-4, credit society', 'Naya']
    ]],
    ['law', 'Legal &amp; Disputes', 'Advocate-led, court tak', [
      ['kanooni-samasya.html', 'Kanooni Samasya', 'Udhaar, kabza, dhamki, fraud', 'Naya'],
      ['legal-notice.html', 'Legal Notice', 'Drafting aur reply'],
      ['cheque-bounce.html', 'Cheque Bounce', 'Section 138 NI Act'],
      ['civil-litigation.html', 'Civil Litigation', 'Recovery, property, injunction'],
      ['criminal-law.html', 'Criminal Law', 'Bail, FIR quashing'],
      ['family-law.html', 'Family Law', 'Divorce, maintenance, custody'],
      ['property-legal.html', 'Property Legal', 'Title search, sale deed, will'],
      ['succession-certificate.html', 'Succession Certificate', 'Probate, legal heir'],
      ['legal-heir-estate-settlement.html', 'Parivaar Ka Kaam', 'Death ke baad claims, property', 'Naya'],
      ['rera-complaint.html', 'RERA Complaint', 'Possession delay, refund'],
      ['consumer-complaint.html', 'Consumer Complaint', 'Consumer commission'],
      ['drt-sarfaesi.html', 'DRT &amp; SARFAESI', 'Bank notice, Section 17'],
      ['insolvency-ibc.html', 'Insolvency &amp; NCLT', 'Section 7, 9, claims'],
      ['arbitration-mediation.html', 'Arbitration &amp; Mediation', 'MSME Samadhaan'],
      ['agreement-drafting.html', 'Agreement Drafting', 'Rent, partnership, NDA']
    ]],
    ['ppl', 'Business &amp; People', 'Payroll, plans aur sector', [
      ['retainers.html', 'Compliance Retainers', 'Monthly plans, ek team'],
      ['payroll-hr.html', 'Payroll &amp; HR', 'PF, ESI, salary TDS'],
      ['labour-code-restructuring.html', 'Labour Code Restructuring', '50% wage rule'],
      ['manufacturing.html', 'Manufacturing Compliance', 'GST, job work, MSME'],
      ['poultry-industry.html', 'Poultry &amp; Hatchery', 'Integration business'],
      ['subsidy.html', 'Government Subsidy', 'Kaunsi subsidy, kaun eligible'],
      ['msme-funding.html', 'MSME Funding', 'PMEGP, collateral-free loan']
    ]]
  ];
  var ICON = {
    tax: '<path d="M7 3h10l4 4v14H3V3h4zM8 12h8M8 16h5"/>',
    co: '<path d="M3 21V8l9-5 9 5v13M9 21v-6h6v6"/>',
    fin: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
    law: '<path d="M12 3v18M5 7h14M5 7l-3 7h6zM19 7l-3 7h6zM8 21h8"/>',
    ppl: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16 4.5a3 3 0 0 1 0 6M21 20c0-2.6-1.5-4.4-3.6-5.1"/>'
  };
  var CSS = ''
  + '.nav-links .dropdown.mega.cm-on{padding:0;min-width:0;border-radius:18px;overflow:hidden}'
  + '.cm-rail,.cm-feat{display:none}'
  + '.cm-pan h5{margin:14px 0 4px;padding:0 14px;font-size:.7rem;letter-spacing:.12em;text-transform:uppercase;color:#0e7ea0;font-weight:700}'
  + '.cm-pan .cm-sub,.cm-pan .cm-head p,.cm-pan .cm-all{display:none}'
  + '.cm-pan .cm-head h4{margin:14px 0 4px;padding:0 14px;font-size:.72rem;letter-spacing:.12em;text-transform:uppercase;color:#0e7ea0;font-weight:700}'
  + '.cm-pan a.cm-l{display:block}'
  + '.cm-grid{display:grid;grid-template-columns:1fr 1fr;gap:0 6px}'
  + '.nav-links .cm-pan a.cm-l{padding:9px 10px!important;font-size:.86rem;line-height:1.3}'
  + '.cm-pan a.cm-l b{font-weight:600}'
  + '.cm-badge{display:inline-block;margin-left:6px;font-size:.62rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;background:#e8a317;color:#00293d;border-radius:99px;padding:1px 7px;vertical-align:2px}'
  + '.cm-quick{display:flex;flex-wrap:wrap;gap:6px;padding:10px 14px 4px}'
  + '.cm-quick a{width:auto!important;padding:7px 12px!important;border-radius:99px;background:rgba(0,81,118,.07);font-weight:600;font-size:.82rem}'
  + '.cm-quick a.cm-sos{background:#fdecea;color:#b3261e}'
  + '@media(min-width:1021px){'
  + '.nav-links .dropdown.mega.cm-on{display:flex;align-items:stretch;width:min(1000px,calc(100vw - 32px));right:0;left:auto;box-shadow:0 30px 80px -24px rgba(0,41,61,.45);border:1px solid rgba(0,81,118,.14)}'
  + '.cm-quick{display:none}'
  + '.cm-rail{display:flex;flex-direction:column;gap:2px;width:236px;flex:0 0 236px;background:linear-gradient(180deg,#00293d,#005176);padding:16px 12px}'
  + '.cm-rail .cm-k{font-size:.66rem;letter-spacing:.14em;text-transform:uppercase;color:#7fd3e8;font-weight:700;padding:4px 10px 10px}'
  + '.cm-tab{display:flex!important;align-items:center;gap:10px;width:100%;border:0;background:transparent;color:#d8eef6;text-align:left;padding:10px 10px!important;border-radius:11px;font:inherit;font-size:.9rem;font-weight:600;cursor:pointer;transition:background .15s,color .15s}'
  + '.cm-tab svg{width:20px;height:20px;flex:0 0 20px;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}'
  + '.cm-tab small{margin-left:auto;font-size:.72rem;opacity:.7;font-weight:600}'
  + '.cm-tab:hover,.cm-tab.on{background:rgba(255,255,255,.12);color:#fff}'
  + '.cm-tab.on{box-shadow:inset 3px 0 0 #4bbdd8}'
  + '.cm-rail .cm-x{margin-top:auto;padding-top:14px;display:flex;flex-direction:column;gap:6px}'
  + '.cm-rail .cm-x a{color:#fff!important;font-size:.84rem;font-weight:600;padding:9px 11px!important;border-radius:10px;background:rgba(255,255,255,.08);display:block}'
  + '.cm-rail .cm-x a:hover{background:rgba(255,255,255,.18)}'
  + '.cm-rail .cm-x a.cm-sos{background:#b3261e}'
  + '.cm-body{flex:1;min-width:0;padding:20px 22px 18px;background:#fff}'
  + '.cm-pan{display:none}.cm-pan.on{display:block}'
  + '.cm-pan .cm-head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;border-bottom:1px solid rgba(0,81,118,.12);padding-bottom:10px;margin-bottom:8px}'
  + '.cm-pan .cm-head h4{margin:0;padding:0;font-family:inherit;font-size:1.12rem;letter-spacing:-.01em;text-transform:none;color:#00293d}'
  + '.cm-pan .cm-head p{display:block;margin:3px 0 0;font-size:.82rem;color:#46626f}'
  + '.cm-pan .cm-all{display:inline-block;width:auto!important;padding:0!important;font-size:.8rem;font-weight:700;color:#0e7ea0!important;white-space:nowrap}'
  + '.cm-grid{display:grid;grid-template-columns:1fr 1fr;gap:2px 10px}'
  + '.cm-pan a.cm-l{padding:8px 10px!important;border-radius:10px;line-height:1.25}'
  + '.cm-pan a.cm-l b{display:block;font-weight:600;font-size:.88rem;color:#00293d}'
  + '.cm-pan .cm-sub{display:block;font-size:.74rem;color:#5a7380;margin-top:2px}'
  + '.cm-pan a.cm-l:hover{background:#eef7fb}'
  + '.cm-pan a.cm-l.cur{background:#e3f2f8}'
  + '.cm-feat{display:flex;flex-direction:column;gap:10px;width:228px;flex:0 0 228px;padding:20px 16px;background:#f3f9fc;border-left:1px solid rgba(0,81,118,.1)}'
  + '.cm-card{display:block!important;width:auto!important;padding:14px!important;border-radius:14px;background:#fff;border:1px solid rgba(0,81,118,.12);line-height:1.35}'
  + '.cm-card:hover{border-color:#0e7ea0;background:#fff!important}'
  + '.cm-card i{font-style:normal;font-size:.64rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#0e7ea0}'
  + '.cm-card b{display:block;font-size:.92rem;color:#00293d;margin:4px 0}'
  + '.cm-card span{display:block;font-size:.76rem;color:#46626f}'
  + '.cm-card.hot{background:linear-gradient(135deg,#00293d,#005176);border:0}'
  + '.cm-card.hot i{color:#e8a317}.cm-card.hot b{color:#fff}.cm-card.hot span{color:#cfe3ee}'
  + '.cm-card.hot:hover{background:linear-gradient(135deg,#00394f,#0a6489)!important}'
  + '}';
  function build(mega) {
    var page = (seg[seg.length - 1] || 'index.html');
    var curG = 0;
    G.forEach(function (g, i) { g[3].forEach(function (l) { if (l[0] === page) { curG = i; } }); });
    var rail = '<div class="cm-rail" role="tablist"><span class="cm-k">Services</span>';
    var body = '<div class="cm-body">';
    G.forEach(function (g, i) {
      rail += '<button type="button" class="cm-tab' + (i === curG ? ' on' : '') + '" data-cm="' + i + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[g[0]] + '</svg>' + g[1] + '<small>' + g[3].length + '</small></button>';
      body += '<div class="cm-pan' + (i === curG ? ' on' : '') + '" data-cm="' + i + '"><div class="cm-head"><div><h4>' + g[1] + '</h4><p>' + g[2] + '</p></div><a class="cm-all" href="services.html">Saari services &rarr;</a></div><div class="cm-grid">';
      g[3].forEach(function (l) {
        body += '<a class="cm-l' + (l[0] === page ? ' cur' : '') + '" href="' + l[0] + '"><b>' + l[1] + (l[3] ? '<span class="cm-badge">' + l[3] + '</span>' : '') + '</b><span class="cm-sub">' + l[2] + '</span></a>';
      });
      body += '</div></div>';
    });
    rail += '<div class="cm-x"><a class="cm-sos" href="gst-notice-sos.html">&#9201; GST Notice SOS</a><a href="documents-checklist.html">Documents checklist</a><a href="services.html">Saari services dekhiye</a></div></div>';
    body += '</div>';
    var feat = '<div class="cm-feat">'
      + '<a class="cm-card hot" href="bank-loan-documents.html"><i>Naya &middot; Rate list</i><b>Bank loan documents</b><span>Provisional balance sheet &#8377;1,999 se, CMA data &#8377;4,999 se (+ GST)</span></a>'
      + '<a class="cm-card" href="health-check.html"><i>Free tool</i><b>Compliance Health Check</b><span>2 minute mein jaaniye kya pending hai</span></a>'
      + '<a class="cm-card" href="tax-calculators.html"><i>Free</i><b>Tax Calculators</b><span>New vs old regime, GST, HRA</span></a>'
      + '</div>';
    var quick = '<div class="cm-quick"><a href="services.html">Saari services</a><a class="cm-sos" href="gst-notice-sos.html">&#9201; GST Notice SOS</a><a href="documents-checklist.html">Documents checklist</a><a href="bank-loan-documents.html">Loan documents rate list</a><a href="health-check.html">Free Health Check</a></div>';
    mega.innerHTML = quick + rail + body + feat;
    mega.classList.add('cm-on');
    function show(i) {
      var t = mega.querySelectorAll('.cm-tab'), p = mega.querySelectorAll('.cm-pan');
      for (var k = 0; k < t.length; k++) { t[k].classList.toggle('on', String(k) === String(i)); }
      for (var j = 0; j < p.length; j++) { p[j].classList.toggle('on', String(j) === String(i)); }
    }
    var tabs = mega.querySelectorAll('.cm-tab');
    for (var k = 0; k < tabs.length; k++) {
      (function (b) {
        b.addEventListener('mouseenter', function () { show(b.getAttribute('data-cm')); });
        b.addEventListener('focus', function () { show(b.getAttribute('data-cm')); });
        b.addEventListener('click', function (e) { e.stopPropagation(); show(b.getAttribute('data-cm')); });
      })(tabs[k]);
    }
    var li = mega.parentElement;
    function place() {
      if (window.innerWidth < 1021) { mega.style.right = ''; return; }
      mega.style.right = '0px';
      var r = mega.getBoundingClientRect();
      if (r.left < 16) { mega.style.right = Math.round(r.left - 16) + 'px'; }
    }
    if (li) { li.addEventListener('mouseenter', place); li.addEventListener('focusin', place); }
    window.addEventListener('resize', place);
    place();
  }
  /* ---- site search (header button, Ctrl+K or /) ---- */
  function cmSearch(mega) {
    var X = [
      ['health-check.html', 'Free Compliance Health Check', 'Tool', 'risk pending check gst tds roc'],
      ['tax-calculators.html', 'Tax Calculators', 'Tool', 'new old regime hra gst calculator income tax'],
      ['gst-notice-sos.html', 'GST Notice SOS', 'Urgent', 'notice reply asmt drc reg-17 gstr-3a decoder'],
      ['compliance-calendar.html', 'Compliance Calendar', 'Learn', 'due date deadline calendar'],
      ['case-laws.html', 'Latest Case Laws', 'Learn', 'judgment itat high court ruling'],
      ['updates.html', 'Daily Tax Updates', 'Learn', 'news circular notification'],
      ['govt-updates.html', 'Govt Updates', 'Learn', 'state central scheme notification'],
      ['events.html', 'Events & Webinars', 'Learn', 'seminar webinar conference event cpe icai workshop summit'],
      ['bank-finance-news.html', 'Bank & Finance News', 'Learn', 'rbi bank loan news'],
      ['insights.html', 'Insights & Articles', 'Learn', 'blog article guide'],
      ['videos.html', 'Videos', 'Learn', 'youtube video'],
      ['problems-solutions.html', 'Common Problems', 'Learn', 'problem solution'],
      ['about.html', 'About CGA', 'Firm', 'firm about ca advocate'],
      ['team.html', 'Our Team', 'Firm', 'team partner ca cs'],
      ['gallery.html', 'Offices & Gallery', 'Firm', 'office address burari noida rohtak safidon'],
      ['contact.html', 'Contact & Offices', 'Firm', 'contact phone address whatsapp email office'],
      ['clients.html', 'Clients', 'Firm', 'clients'],
      ['pay.html', 'Pay Online', 'Pay', 'payment upi razorpay fee pay'],
      ['portal.html', 'Client Login', 'Portal', 'login portal'],
      ['praceasy.html', 'PracEasy', 'Product', 'software practice management'],
      ['careers.html', 'Careers & Training', 'Firm', 'job internship articleship training career join apply resume naukri vacancy'],
      ['documents-checklist.html', 'Documents Checklist', 'Tool', 'documents kaagaz papers list required checklist kya chahiye'],
      ['partners.html', 'Partner with CGA', 'Firm', 'partner referral refer bank dsa loan agent builder property dealer ca associate network']
    ];
    var KW = {
      'bank-loan-documents.html': 'cma provisional projected estimated balance sheet loan cc od net worth turnover certificate',
      'ca-certificates.html': 'net worth certificate visa embassy student visa sponsor udin turnover certificate ca certificate',
      'foreign-income.html': 'nri visa abroad foreign income overseas',
      'project-report-loan.html': 'project report mudra pmegp dscr term loan',
      'society-compliance.html': 'society co-operative cooperative credit society annual return projections multi state',
      'company-buy-sell.html': 'company kharid bech buy sell takeover share transfer ready company old company',
      'nbfc-nidhi-microfinance.html': 'nbfc nidhi microfinance mfi lending finance company credit society rbi',
      'ngo-registration.html': 'ngo trust 12a 12ab 80g society registration',
      'income-tax-notice.html': 'income tax notice 143 148 scrutiny demand',
      'cheque-bounce.html': 'cheque bounce 138',
      'pvt-ltd-incorporation.html': 'company registration incorporation private limited',
      'nri-company-registration.html': 'nri oci foreign national videsh usa uk canada uae company registration india apostille fdi fc-gpr subsidiary',
      'gst-registration.html': 'gst number gstin registration',
      'itr-filing.html': 'itr income tax return filing',
      'trademark-ip.html': 'trademark brand logo copyright',
      'fssai-licence.html': 'food licence fssai',
      'business-registrations.html': 'udyam msme iec import export dsc'
    };
    var IDX = [];
    G.forEach(function (g) { g[3].forEach(function (l) { IDX.push([l[0], l[1].replace(/&amp;/g, '&').replace(/&middot;/g, '·'), g[1].replace(/&amp;/g, '&'), l[2] + ' ' + (KW[l[0]] || ''), l[2]]); }); });
    X.forEach(function (x) { IDX.push(x); });
    var css = ''
      + '.cms-btn{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:50%;border:1.5px solid rgba(0,81,118,.25);background:#fff;color:#005176;cursor:pointer;flex:0 0 40px;margin-left:10px;padding:0}'
      + '.cms-btn:hover{background:#eef7fb}.cms-btn svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round}'
      + '@media(max-width:1020px){.cms-btn{margin-left:auto;margin-right:8px}}'
      + '.cms-ov{position:fixed;inset:0;z-index:2147483646;background:rgba(0,26,40,.55);backdrop-filter:blur(3px);display:none;align-items:flex-start;justify-content:center;padding:9vh 14px 14px}'
      + '.cms-ov.on{display:flex}'
      + '.cms-box{width:min(640px,100%);background:#fff;border-radius:18px;box-shadow:0 30px 80px -20px rgba(0,0,0,.5);overflow:hidden;display:flex;flex-direction:column;max-height:78vh}'
      + '.cms-top{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid rgba(0,81,118,.12)}'
      + '.cms-top svg{width:20px;height:20px;stroke:#0e7ea0;fill:none;stroke-width:2;stroke-linecap:round;flex:0 0 20px}'
      + '.cms-in{flex:1;border:0;outline:0;font:inherit;font-size:1.05rem;color:#00293d;background:transparent;min-width:0}'
      + '.cms-x{border:0;background:#eef3f6;color:#46626f;border-radius:8px;padding:5px 9px;font:inherit;font-size:.75rem;cursor:pointer}'
      + '.cms-res{overflow-y:auto;padding:6px}'
      + '.cms-res a{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:11px;text-decoration:none;color:#00293d}'
      + '.cms-res a b{font-weight:600;font-size:.95rem}.cms-res a small{display:block;color:#5a7380;font-size:.78rem;margin-top:1px}'
      + '.cms-res a i{margin-left:auto;font-style:normal;font-size:.68rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#0e7ea0;background:#eef7fb;border-radius:99px;padding:3px 8px;white-space:nowrap}'
      + '.cms-res a.sel,.cms-res a:hover{background:#eef7fb}'
      + '.cms-empty{padding:18px;color:#46626f;font-size:.92rem}'
      + '.cms-empty a{color:#0e7ea0;font-weight:700}'
      + '.cms-hint{padding:8px 16px;border-top:1px solid rgba(0,81,118,.1);font-size:.74rem;color:#5a7380}'
      + '@media(max-width:600px){.cms-res a i,.cms-hint{display:none}.cms-ov{padding-top:12px}}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var ov = document.createElement('div');
    ov.className = 'cms-ov';
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Search');
    ov.innerHTML = '<div class="cms-box"><div class="cms-top"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input class="cms-in" type="search" placeholder="Service dhundhiye: GST notice, CMA, ITR, NBFC..." aria-label="Search services" autocomplete="off"><button type="button" class="cms-x">Esc</button></div><div class="cms-res"></div><div class="cms-hint">&uarr; &darr; se chuniye, Enter se kholiye. Shortcut: Ctrl + K</div></div>';
    document.body.appendChild(ov);
    var inp = ov.querySelector('.cms-in'), res = ov.querySelector('.cms-res'), sel = 0, cur = [];
    function norm(s) { return String(s).toLowerCase().replace(/[^a-z0-9\u0900-\u097f ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
    function score(it, toks) {
      var t = norm(it[1]), all = norm(it[1] + ' ' + it[2] + ' ' + it[3]), s = 0;
      for (var i = 0; i < toks.length; i++) {
        var k = toks[i];
        if ((k.length < 4 ? (' ' + all).indexOf(' ' + k) : all.indexOf(k)) < 0) { return -1; }
        if (t.indexOf(k) === 0) { s += 6; } else if ((' ' + t).indexOf(' ' + k) > -1) { s += 4; } else if (t.indexOf(k) > -1) { s += 2; } else { s += 1; }
      }
      return s;
    }
    function draw() {
      var q = norm(inp.value), toks = q ? q.split(' ') : [];
      if (!toks.length) {
        cur = IDX.filter(function (x) { return /bank-loan-documents|gst-notice-sos|itr-filing|pvt-ltd-incorporation|health-check|company-buy-sell/.test(x[0]); });
      } else {
        cur = IDX.map(function (x) { return [score(x, toks), x]; }).filter(function (p) { return p[0] > 0; })
          .sort(function (a, b) { return b[0] - a[0]; }).map(function (p) { return p[1]; });
        var seen = {}; cur = cur.filter(function (x) { if (seen[x[0] + x[1]]) { return false; } seen[x[0] + x[1]] = 1; return true; }).slice(0, 9);
      }
      sel = 0;
      if (!cur.length) {
        res.innerHTML = '<div class="cms-empty">Kuch nahi mila. <a href="services.html">Saari services dekhiye</a> ya <a href="https://wa.me/918860084000?text=BIZ" target="_blank" rel="noopener">WhatsApp par poochiye</a>.</div>';
        return;
      }
      res.innerHTML = cur.map(function (x, i) {
        return '<a href="' + x[0] + '"' + (i === 0 ? ' class="sel"' : '') + '><span><b>' + x[1].replace(/</g, '&lt;') + '</b>' + (x[4] ? '<small>' + x[4].replace(/</g, '&lt;') + '</small>' : '') + '</span><i>' + x[2].replace(/</g, '&lt;') + '</i></a>';
      }).join('');
    }
    function mark() { var a = res.querySelectorAll('a[href]'); for (var i = 0; i < a.length; i++) { a[i].classList.toggle('sel', i === sel); } if (a[sel] && a[sel].scrollIntoView) { a[sel].scrollIntoView({ block: 'nearest' }); } }
    function open() { ov.classList.add('on'); inp.value = ''; draw(); setTimeout(function () { inp.focus(); }, 30); document.documentElement.style.overflow = 'hidden'; }
    function close() { ov.classList.remove('on'); document.documentElement.style.overflow = ''; }
    inp.addEventListener('input', draw);
    inp.addEventListener('keydown', function (e) {
      var n = res.querySelectorAll('.cms-res > a').length;
      if (e.key === 'ArrowDown') { e.preventDefault(); if (n) { sel = (sel + 1) % n; mark(); } }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (n) { sel = (sel - 1 + n) % n; mark(); } }
      else if (e.key === 'Enter') { e.preventDefault(); if (cur[sel]) { location.href = cur[sel][0]; } }
      else if (e.key === 'Escape') { close(); }
    });
    ov.addEventListener('click', function (e) { if (e.target === ov) { close(); } });
    ov.querySelector('.cms-x').addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) || '';
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); open(); }
      else if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(tag) && !e.target.isContentEditable) { e.preventDefault(); open(); }
      else if (e.key === 'Escape' && ov.classList.contains('on')) { close(); }
    });
    var nav = document.querySelector('.nav-in');
    if (nav) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'cms-btn'; b.setAttribute('aria-label', 'Search services'); b.title = 'Search (Ctrl + K)';
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
      b.addEventListener('click', function (e) { e.stopPropagation(); open(); });
      var mb = nav.querySelector('.menu-btn');
      if (window.matchMedia('(max-width:1020px)').matches && mb) { nav.insertBefore(b, mb); } else { nav.appendChild(b); }
      window.addEventListener('resize', function () {
        var m = window.matchMedia('(max-width:1020px)').matches;
        if (m && mb && b.nextSibling !== mb) { nav.insertBefore(b, mb); }
        else if (!m && b.parentNode === nav && nav.lastElementChild !== b) { nav.appendChild(b); }
      });
    }
  }
  /* ---- welcome coupon (one per mobile, 10% off up to Rs 500) ---- */
  function cmCoupon() {
    var path = location.pathname;
    if (/(careers|portal|pay|review|engagement|404|offline)\.html$/.test(path) || /\/(lp-[a-z0-9-]+|ibsea-agm-2026)\.html$/.test(path)) { return; }
    var LS = window.localStorage;
    function get(k) { try { return LS.getItem(k); } catch (e) { return null; } }
    function set(k, v) { try { LS.setItem(k, v); } catch (e) {} }
    if (get('cga_cpn')) { return; }
    var force = /[?&]coupon=1/.test(location.search);
    var x = Number(get('cga_cpn_x') || 0);
    if (!force && x && Date.now() - x < 7 * 86400000) { return; }
    var shown = false, busy = 0;
    document.addEventListener('focusin', function (e) { var t = e.target; if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName) && !(t.closest && t.closest('.cpn-ov'))) { busy = Date.now(); } });
    document.addEventListener('submit', function (e) { var f = e.target; if (f && !(f.closest && f.closest('.cpn-ov'))) { set('cga_cpn_x', String(Date.now())); shown = true; } }, true);
    var css = ''
      + '.cpn-ov{position:fixed;inset:0;z-index:2147483647;background:rgba(0,26,40,.55);display:flex;align-items:center;justify-content:center;padding:16px;opacity:0;transition:opacity .25s}'
      + '.cpn-ov.on{opacity:1}'
      + '.cpn-box{position:relative;width:min(420px,100%);background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 30px 80px -20px rgba(0,0,0,.5);font-family:inherit}'
      + '.cpn-top{background:linear-gradient(135deg,#00293d,#005176);color:#fff;padding:22px 22px 18px;text-align:center}'
      + '.cpn-top small{display:block;font-size:.72rem;letter-spacing:.14em;text-transform:uppercase;color:#7fd3e8;font-weight:700}'
      + '.cpn-top b{display:block;font-size:2.4rem;line-height:1.1;margin:6px 0 2px;color:#e8a317}'
      + '.cpn-top span{font-size:.95rem;color:#d8eef6}'
      + '.cpn-x{position:absolute;top:10px;right:12px;border:0;background:rgba(255,255,255,.15);color:#fff;width:30px;height:30px;border-radius:50%;font-size:18px;line-height:30px;cursor:pointer;padding:0}'
      + '.cpn-body{padding:18px 22px 20px}'
      + '.cpn-body p{margin:0 0 12px;font-size:.92rem;color:#2c4552}'
      + '.cpn-body input{width:100%;box-sizing:border-box;border:1px solid #c9dbe4;border-radius:10px;padding:11px 12px;font:inherit;font-size:1rem;margin-bottom:10px;color:#00293d;background:#fbfdfe}'
      + '.cpn-body input:focus{outline:2px solid #4bbdd8;border-color:#4bbdd8}'
      + '.cpn-btn{display:block;width:100%;border:0;background:#005176;color:#fff;font:inherit;font-weight:700;font-size:1rem;padding:13px;border-radius:999px;cursor:pointer;text-align:center;text-decoration:none;box-sizing:border-box}'
      + '.cpn-btn:disabled{opacity:.6;cursor:wait}'
      + '.cpn-btn.wa{background:#25d366;margin-top:10px}'
      + '.cpn-btn.ln{background:transparent;color:#005176;border:1.5px solid #c9dbe4;margin-top:10px}'
      + '.cpn-code{display:flex;align-items:center;justify-content:space-between;gap:10px;border:2px dashed #e8a317;border-radius:12px;padding:12px 14px;margin:4px 0 8px;background:#fffaf0}'
      + '.cpn-code b{font-size:1.5rem;letter-spacing:.08em;color:#00293d}'
      + '.cpn-code button{border:0;background:#00293d;color:#fff;border-radius:8px;padding:7px 12px;font:inherit;font-size:.8rem;cursor:pointer}'
      + '.cpn-t{font-size:.72rem!important;color:#6b8290!important;margin:12px 0 0!important;line-height:1.45}'
      + '.cpn-err{color:#b3261e!important;font-size:.85rem!important;display:none}'
      + '.cpn-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}';
    var TERMS = 'Sirf pehle order par &middot; min order &#8377;999 &middot; zyada se zyada &#8377;500 off &middot; 30 din valid &middot; ek mobile par ek coupon &middot; government fee, stamp duty, audit aur certificate (UDIN) kaam par lagu nahi.';
    function close(ov) { set('cga_cpn_x', String(Date.now())); ov.classList.remove('on'); setTimeout(function () { if (ov.parentNode) { ov.parentNode.removeChild(ov); } }, 250); document.documentElement.style.overflow = ''; }
    function fmt(d) { var M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; var p = String(d || '').split('-'); return p.length === 3 ? Number(p[2]) + ' ' + M[Number(p[1]) - 1] + ' ' + p[0] : d; }
    function show() {
      if (shown || get('cga_cpn')) { return; }
      if (document.querySelector('.cms-ov.on') || Date.now() - busy < 60000) { setTimeout(show, 30000); return; }
      shown = true;
      var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
      var ov = document.createElement('div');
      ov.className = 'cpn-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Welcome coupon');
      ov.innerHTML = '<div class="cpn-box"><button type="button" class="cpn-x" aria-label="Band kariye">&times;</button>'
        + '<div class="cpn-top"><small>Welcome coupon</small><b>10% OFF</b><span>pehli service par, &#8377;500 tak ki bachat</span></div>'
        + '<div class="cpn-body"><form class="cpn-f" novalidate><p>Apna mobile number daaliye, coupon code turant yahin mil jayega.</p>'
        + '<input class="cpn-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">'
        + '<input name="name" maxlength="60" placeholder="Aapka naam" autocomplete="name">'
        + '<input name="mobile" type="tel" inputmode="numeric" maxlength="13" placeholder="Mobile number (10 digit)" autocomplete="tel" required>'
        + '<p class="cpn-err" role="alert"></p>'
        + '<button type="submit" class="cpn-btn">Coupon paiye</button>'
        + '<p class="cpn-t">' + TERMS + '</p></form></div></div>';
      document.body.appendChild(ov);
      document.documentElement.style.overflow = 'hidden';
      setTimeout(function () { ov.classList.add('on'); }, 20);
      ov.querySelector('.cpn-x').addEventListener('click', function () { close(ov); });
      ov.addEventListener('click', function (e) { if (e.target === ov) { close(ov); } });
      document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape' && ov.parentNode) { close(ov); document.removeEventListener('keydown', esc); } });
      var f = ov.querySelector('.cpn-f'), err = ov.querySelector('.cpn-err'), btn = f.querySelector('.cpn-btn');
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var m = f.mobile.value.replace(/[^0-9]/g, '').slice(-10);
        if (m.length !== 10 || /^[0-5]/.test(m)) { err.textContent = 'Sahi 10 digit mobile number daaliye.'; err.style.display = 'block'; return; }
        err.style.display = 'none'; btn.disabled = true; btn.textContent = 'Coupon ban raha hai...';
        fetch('https://cga.app.n8n.cloud/webhook/cga-coupon', { method: 'POST', body: JSON.stringify({ name: f.name.value.trim(), mobile: m, page: path, website: f.website.value }) })
          .then(function (r) { return r.json(); })
          .then(function (d) {
            if (!d || !d.ok || !d.code) { throw new Error('x'); }
            var code = String(d.code).replace(/[^A-Z0-9]/g, '');
            set('cga_cpn', JSON.stringify({ code: code, exp: d.expires_on, m: m }));
            try { if (window.gtag) { window.gtag('event', 'generate_lead', { method: 'coupon' }); } } catch (x) {}
            var wa = 'https://wa.me/918860084000?text=' + encodeURIComponent('Namaste CGA, mera coupon code ' + code + ' hai. Mujhe is service ke liye madad chahiye: ');
            ov.querySelector('.cpn-body').innerHTML = '<p><b>Badhai ho!</b> Aapka coupon taiyaar hai' + (d.isNew === false ? ' (is number par pehle se bana hua)' : '') + ':</p>'
              + '<div class="cpn-code"><b>' + code + '</b><button type="button" class="cpn-cp">Copy</button></div>'
              + '<p style="font-size:.85rem;color:#46626f">Valid: ' + fmt(d.expires_on) + ' tak. Online payment ke form mein ye code daaliye, ya WhatsApp / call par order karte waqt bataiye.</p>'
              + '<button type="button" class="cpn-btn" data-rw style="background:#e8a317;color:#00293d">3 dost ko share kariye, coupon 15% banaiye</button>'
              + '<a class="cpn-btn wa" href="' + wa + '" target="_blank" rel="noopener">WhatsApp par coupon use kariye</a>'
              + '<a class="cpn-btn ln" href="services.html">Services aur rates dekhiye</a>'
              + '<p class="cpn-t">' + TERMS + '</p>';
            var rw = ov.querySelector('[data-rw]');
            if (rw) { rw.addEventListener('click', function () { close(ov); if (window.CGARewards) { window.CGARewards.open(); } }); }
            var cp = ov.querySelector('.cpn-cp');
            cp.addEventListener('click', function () { try { navigator.clipboard.writeText(code); cp.textContent = 'Copied'; } catch (x) { cp.textContent = code; } });
          })
          .catch(function () { btn.disabled = false; btn.textContent = 'Coupon paiye'; err.innerHTML = 'Abhi coupon nahi ban paaya. <a href="https://wa.me/918860084000?text=' + encodeURIComponent('Namaste CGA, mujhe website wala 10% welcome coupon chahiye.') + '" target="_blank" rel="noopener">WhatsApp par maangiye</a>.'; err.style.display = 'block'; });
      });
    }
    setTimeout(show, force ? 800 : 25000);
    window.addEventListener('scroll', function onS() {
      var h = document.documentElement.scrollHeight - innerHeight;
      if (h > 0 && scrollY / h > 0.5) { window.removeEventListener('scroll', onS); show(); }
    }, { passive: true });
  }
  /* ---- Team CGA ki zubaani: approved staff quotes, one featured per day ---- */
  function cmTeamQuotes() {
    var p = location.pathname.split('/').pop() || 'index.html';
    if (['index.html', 'about.html', 'team.html', 'careers.html', 'services.html', 'contact.html'].indexOf(p) < 0) { return; }
    var foot = document.querySelector('footer');
    if (!foot || document.getElementById('cgaTeamQ')) { return; }
    var KEY = 'cga_tq', TTL = 6 * 3600000;
    function render(list) {
      if (!list || !list.length) { return; }
      var css = ''
        + '.tq{padding:56px 16px;background:linear-gradient(180deg,#f3f9fc,#fff)}'
        + '.tq-in{max-width:880px;margin:0 auto;text-align:center}'
        + '.tq-k{font-size:.72rem;letter-spacing:.16em;text-transform:uppercase;color:#0e7ea0;font-weight:700}'
        + '.tq h2{margin:6px 0 22px;font-size:clamp(1.4rem,3vw,1.9rem);color:#00293d}'
        + '.tq-card{position:relative;background:#fff;border:1px solid rgba(0,81,118,.14);border-radius:20px;padding:34px clamp(18px,4vw,44px) 26px;box-shadow:0 24px 60px -36px rgba(0,41,61,.45);min-height:190px}'
        + '.tq-card:before{content:"\\201C";position:absolute;top:-8px;left:22px;font-size:6rem;line-height:1;color:#e8a317;font-family:Georgia,serif;opacity:.55}'
        + '.tq-q{font-size:clamp(1.02rem,2.1vw,1.22rem);line-height:1.6;color:#1d3340;margin:0 0 20px;transition:opacity .35s}'
        + '.tq-who{display:inline-flex;align-items:center;gap:12px;text-align:left;transition:opacity .35s}'
        + '.tq-av{width:46px;height:46px;border-radius:50%;background:linear-gradient(135deg,#005176,#4bbdd8);color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center;font-size:1rem;flex:0 0 46px}'
        + '.tq-who b{display:block;color:#00293d}.tq-who small{color:#5a7380;font-size:.84rem}'
        + '.tq-nav{display:flex;justify-content:center;align-items:center;gap:10px;margin-top:18px}'
        + '.tq-nav button{width:36px;height:36px;border-radius:50%;border:1.5px solid #c9dbe4;background:#fff;color:#005176;font-size:1rem;cursor:pointer}'
        + '.tq-dots{display:flex;gap:6px}.tq-dots i{width:8px;height:8px;border-radius:50%;background:#c9dbe4;display:block}.tq-dots i.on{background:#005176}'
        + '.tq-foot{margin-top:16px;font-size:.84rem;color:#5a7380}.tq-foot a{color:#0e7ea0;font-weight:700}';
      var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
      var day = Math.floor((Date.now() + 19800000) / 86400000);
      var idx = day % list.length;
      var sec = document.createElement('section');
      sec.className = 'tq'; sec.id = 'cgaTeamQ';
      sec.innerHTML = '<div class="tq-in"><span class="tq-k">Team CGA ki zubaani</span><h2>Aaj ka vichaar, hamari team se</h2><div class="tq-card"><p class="tq-q"></p><div class="tq-who"><span class="tq-av"></span><span><b></b><small></small></span></div></div>'
        + (list.length > 1 ? '<div class="tq-nav"><button type="button" class="tq-p" aria-label="Pichhla vichaar">&#8249;</button><span class="tq-dots"></span><button type="button" class="tq-n" aria-label="Agla vichaar">&#8250;</button></div>' : '')
        + '<p class="tq-foot">CGA team members ke apne shabd. <a href="careers.html">Team join kariye &rarr;</a></p></div>';
      foot.parentNode.insertBefore(sec, foot);
      var q = sec.querySelector('.tq-q'), av = sec.querySelector('.tq-av'), nm = sec.querySelector('.tq-who b'), rl = sec.querySelector('.tq-who small'), who = sec.querySelector('.tq-who'), dots = sec.querySelector('.tq-dots');
      var shown = Math.min(list.length, 7);
      if (dots) { for (var i = 0; i < shown; i++) { dots.appendChild(document.createElement('i')); } }
      function initials(n) { return String(n).split(' ').filter(Boolean).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join(''); }
      function show(k) {
        idx = (k + list.length) % list.length;
        var it = list[idx];
        q.style.opacity = 0; who.style.opacity = 0;
        setTimeout(function () {
          q.textContent = it.q; nm.textContent = it.n; rl.textContent = [it.r, it.o].filter(Boolean).join(' \u00b7 '); av.textContent = initials(it.n);
          q.style.opacity = 1; who.style.opacity = 1;
          if (dots) { var d = dots.children; for (var j = 0; j < d.length; j++) { d[j].className = (j === idx % shown) ? 'on' : ''; } }
        }, 180);
      }
      show(idx);
      if (list.length > 1) {
        var timer = setInterval(function () { show(idx + 1); }, 9000);
        sec.querySelector('.tq-p').addEventListener('click', function () { clearInterval(timer); show(idx - 1); });
        sec.querySelector('.tq-n').addEventListener('click', function () { clearInterval(timer); show(idx + 1); });
      }
    }
    var cached = null;
    try { cached = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (cached && cached.t && Date.now() - cached.t < TTL) { render(cached.q); return; }
    fetch('https://cga.app.n8n.cloud/webhook/cga-team-quotes').then(function (r) { return r.json(); }).then(function (d) {
      var list = (d && d.quotes) || [];
      try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), q: list })); } catch (e) {}
      render(list);
    }).catch(function () { if (cached && cached.q) { render(cached.q); } });
  }
  function init() {
    var mega = document.querySelector('.nav-links .dropdown.mega');
    if (!mega || mega.classList.contains('cm-on')) { return; }
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
    try { build(mega); } catch (e) { mega.classList.remove('cm-on'); }
    try { cmSearch(mega); } catch (e) {}
    try { cmCoupon(); } catch (e) {}
    try { cmTeamQuotes(); } catch (e) {}
    try { var fa = document.querySelector('.nav-links .dropdown a[href="about.html"]'); if (fa && !fa.parentNode.querySelector('a[href="careers.html"]')) { var ca = document.createElement('a'); ca.href = 'careers.html'; ca.textContent = 'Careers \u00b7 Join CGA'; fa.parentNode.appendChild(ca); } if (fa && !fa.parentNode.querySelector('a[href="partners.html"]')) { var pa = document.createElement('a'); pa.href = 'partners.html'; pa.textContent = 'Partner with CGA'; fa.parentNode.appendChild(pa); } } catch (e) {}
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();

/* CGA language switcher — folder based. Each language lives at /<code>/<page>. English is the root. */
(function () {
  var LANGS = [
    ['en', 'Hinglish'],
    ['english', 'English'],
    ['hi', 'हिंदी'],
    ['bn', 'বাংলা'],
    ['mr', 'मराठी'],
    ['te', 'తెలుగు'],
    ['ta', 'தமிழ்'],
    ['gu', 'ગુજરાતી'],
    ['ur', 'اردو'],
    ['kn', 'ಕನ್ನಡ'],
    ['or', 'ଓଡ଼ିଆ'],
    ['ml', 'മലയാളം'],
    ['pa', 'ਪੰਜਾਬੀ'],
    ['as', 'অসমীয়া']
  ];
  var LIVE = 'en,hi,pa,mr,gu,bn';
  /* Full English pages live in /english/ (added 24 Nov 2026, built by n8n "CGA Translate Page to English"). Kept outside DONE/LIVE because Language Sync rewrites those lines. */
  var EN_DONE = 'index.html,about.html,services.html,team.html,contact.html,health-check.html,free-tools.html,nri-company-registration.html,pvt-ltd-incorporation.html,gst-registration.html,gst-return-filing.html,itr-filing.html,notice-decoder.html,fema-rbi-compliance.html,praceasy.html,trademark-ip.html,virtual-cfo.html'; window.CGA_EN_DONE = EN_DONE;
  /* pages already translated, per language; empty string means all pages */
  var DONE = { hi: 'about.html,accounting-bookkeeping.html,achievements.html,agreement-drafting.html,arbitration-mediation.html,article-12ab-80g.html,article-itr-notice.html,article-pvtltd-vs-llp.html,audit-assurance.html,bank-finance-news.html,business-registrations.html,business-valuation.html,ca-certificates.html,ca-in-delhi.html,ca-in-jind.html,ca-in-safidon.html,capital-gains-tax.html,case-laws.html,cga.html,cheque-bounce.html,civil-litigation.html,clients.html,company-closure.html,company-secretarial.html,compliance-calendar.html,consumer-complaint.html,contact.html,cost-audit.html,criminal-law.html,crypto-tax.html,drt-sarfaesi.html,due-diligence.html,ecommerce-sellers.html,family-law.html,fema-rbi-compliance.html,foreign-income.html,fssai-licence.html,gallery.html,govt-updates.html,gst-annual-return.html,gst-notice-sos.html,gst-refund.html,gst-registration.html,gst-return-filing.html,gujarat-startup-funding.html,health-check.html,income-tax-notice.html,index.html,insights.html,insolvency-ibc.html,international-tax.html,iso-certification.html,istart-rajasthan.html,itr-filing.html,labour-code-restructuring.html,legal-notice.html,llp-partnership.html,maharashtra-startup-grant.html,manufacturing.html,msme-funding.html,ngo-registration.html,nidhi-sss-higher-support.html,nidhi-sss-seed-support.html,payroll-hr.html,poultry-industry.html,praceasy.html,privacy.html,problems-solutions.html,producer-company.html,project-report-loan.html,property-legal.html,pvt-ltd-incorporation.html,refund.html,rera-complaint.html,retainers.html,review.html,roc-annual-compliance.html,secretarial-audit.html,section-8-company.html,services.html,social-impact.html,startup-india-certificate.html,startup-india.html,startup-tax-exemption-80iac.html,startup.html,stock-audit.html,subsidy.html,succession-certificate.html,tax-calculators.html,tax-litigation.html,tds-returns.html,team.html,terms.html,tide-2-funding.html,trademark-ip.html,updates.html,videos.html,virtual-cfo.html', pa: 'about.html,accounting-bookkeeping.html,achievements.html,agreement-drafting.html,arbitration-mediation.html,article-12ab-80g.html,article-itr-notice.html,article-pvtltd-vs-llp.html,audit-assurance.html,bank-finance-news.html,business-registrations.html,business-valuation.html,ca-certificates.html,ca-in-delhi.html,ca-in-jind.html,ca-in-safidon.html,capital-gains-tax.html,case-laws.html,cga.html,cheque-bounce.html,civil-litigation.html,clients.html,company-closure.html,company-secretarial.html,compliance-calendar.html,consumer-complaint.html,contact.html,cost-audit.html,criminal-law.html,crypto-tax.html,drt-sarfaesi.html,due-diligence.html,ecommerce-sellers.html,family-law.html,fema-rbi-compliance.html,foreign-income.html,fssai-licence.html,gallery.html,govt-updates.html,gst-annual-return.html,gst-notice-sos.html,gst-refund.html,gst-registration.html,gst-return-filing.html,gujarat-startup-funding.html,health-check.html,income-tax-notice.html,index.html,insights.html,insolvency-ibc.html,international-tax.html,iso-certification.html,istart-rajasthan.html,itr-filing.html,labour-code-restructuring.html,legal-notice.html,llp-partnership.html,maharashtra-startup-grant.html,manufacturing.html,msme-funding.html,ngo-registration.html,nidhi-sss-higher-support.html,nidhi-sss-seed-support.html,payroll-hr.html,poultry-industry.html,praceasy.html,privacy.html,problems-solutions.html,producer-company.html,project-report-loan.html,property-legal.html,pvt-ltd-incorporation.html,refund.html,rera-complaint.html,retainers.html,review.html,roc-annual-compliance.html,secretarial-audit.html,section-8-company.html,services.html,social-impact.html,startup-india-certificate.html,startup-india.html,startup-tax-exemption-80iac.html,startup.html,stock-audit.html,subsidy.html,succession-certificate.html,tax-calculators.html,tax-litigation.html,tds-returns.html,team.html,terms.html,tide-2-funding.html,trademark-ip.html,updates.html,videos.html,virtual-cfo.html', mr: 'about.html,accounting-bookkeeping.html,achievements.html,agreement-drafting.html,arbitration-mediation.html,article-12ab-80g.html,article-itr-notice.html,article-pvtltd-vs-llp.html,audit-assurance.html,bank-finance-news.html,business-registrations.html,business-valuation.html,ca-certificates.html,ca-in-delhi.html,ca-in-jind.html,ca-in-safidon.html,capital-gains-tax.html,case-laws.html,cga.html,cheque-bounce.html,civil-litigation.html,clients.html,company-closure.html,company-secretarial.html,compliance-calendar.html,consumer-complaint.html,contact.html,cost-audit.html,criminal-law.html,crypto-tax.html,drt-sarfaesi.html,due-diligence.html,ecommerce-sellers.html,family-law.html,fema-rbi-compliance.html,foreign-income.html,fssai-licence.html,gallery.html,govt-updates.html,gst-annual-return.html,gst-notice-sos.html,gst-refund.html,gst-registration.html,gst-return-filing.html,gujarat-startup-funding.html,health-check.html,income-tax-notice.html,index.html,insights.html,insolvency-ibc.html,international-tax.html,iso-certification.html,istart-rajasthan.html,itr-filing.html,labour-code-restructuring.html,legal-notice.html,llp-partnership.html,maharashtra-startup-grant.html,manufacturing.html,msme-funding.html,ngo-registration.html,nidhi-sss-higher-support.html,nidhi-sss-seed-support.html,payroll-hr.html,poultry-industry.html,praceasy.html,privacy.html,problems-solutions.html,producer-company.html,project-report-loan.html,property-legal.html,pvt-ltd-incorporation.html,refund.html,rera-complaint.html,retainers.html,review.html,roc-annual-compliance.html,secretarial-audit.html,section-8-company.html,services.html,social-impact.html,startup-india-certificate.html,startup-india.html,startup-tax-exemption-80iac.html,startup.html,stock-audit.html,subsidy.html,succession-certificate.html,tax-calculators.html,tax-litigation.html,tds-returns.html,team.html,terms.html,tide-2-funding.html,trademark-ip.html,updates.html,videos.html,virtual-cfo.html', gu: 'about.html,accounting-bookkeeping.html,achievements.html,agreement-drafting.html,arbitration-mediation.html,article-12ab-80g.html,article-itr-notice.html,article-pvtltd-vs-llp.html,audit-assurance.html,bank-finance-news.html,business-registrations.html,business-valuation.html,ca-certificates.html,ca-in-delhi.html,ca-in-jind.html,ca-in-safidon.html,capital-gains-tax.html,case-laws.html,cga.html,cheque-bounce.html,civil-litigation.html,clients.html,company-closure.html,company-secretarial.html,compliance-calendar.html,consumer-complaint.html,contact.html,cost-audit.html,criminal-law.html,crypto-tax.html,drt-sarfaesi.html,due-diligence.html,ecommerce-sellers.html,family-law.html,fema-rbi-compliance.html,foreign-income.html,fssai-licence.html,gallery.html,govt-updates.html,gst-annual-return.html,gst-notice-sos.html,gst-refund.html,gst-registration.html,gst-return-filing.html,gujarat-startup-funding.html,health-check.html,income-tax-notice.html,index.html,insights.html,insolvency-ibc.html,international-tax.html,iso-certification.html,istart-rajasthan.html,itr-filing.html,labour-code-restructuring.html,legal-notice.html,llp-partnership.html,maharashtra-startup-grant.html,manufacturing.html,msme-funding.html,ngo-registration.html,nidhi-sss-higher-support.html,nidhi-sss-seed-support.html,payroll-hr.html,poultry-industry.html,praceasy.html,privacy.html,problems-solutions.html,producer-company.html,project-report-loan.html,property-legal.html,pvt-ltd-incorporation.html,refund.html,rera-complaint.html,retainers.html,review.html,roc-annual-compliance.html,secretarial-audit.html,section-8-company.html,services.html,social-impact.html,startup-india-certificate.html,startup-india.html,startup-tax-exemption-80iac.html,startup.html,stock-audit.html,subsidy.html,succession-certificate.html,tax-calculators.html,tax-litigation.html,tds-returns.html,team.html,terms.html,tide-2-funding.html,trademark-ip.html,updates.html,videos.html,virtual-cfo.html', bn: 'about.html,accounting-bookkeeping.html,achievements.html,agreement-drafting.html,arbitration-mediation.html,article-12ab-80g.html,article-itr-notice.html,article-pvtltd-vs-llp.html,audit-assurance.html,bank-finance-news.html,business-registrations.html,business-valuation.html,ca-certificates.html,ca-in-delhi.html,ca-in-jind.html,ca-in-safidon.html,capital-gains-tax.html,case-laws.html,cga.html,cheque-bounce.html,civil-litigation.html,clients.html,company-closure.html,company-secretarial.html,compliance-calendar.html,consumer-complaint.html,contact.html,cost-audit.html,criminal-law.html,crypto-tax.html,drt-sarfaesi.html,due-diligence.html,ecommerce-sellers.html,family-law.html,fema-rbi-compliance.html,foreign-income.html,fssai-licence.html,gallery.html,govt-updates.html,gst-annual-return.html,gst-notice-sos.html,gst-refund.html,gst-registration.html,gst-return-filing.html,gujarat-startup-funding.html,health-check.html,income-tax-notice.html,index.html,insights.html,insolvency-ibc.html,international-tax.html,iso-certification.html,istart-rajasthan.html,itr-filing.html,labour-code-restructuring.html,legal-notice.html,llp-partnership.html,maharashtra-startup-grant.html,manufacturing.html,msme-funding.html,ngo-registration.html,nidhi-sss-higher-support.html,nidhi-sss-seed-support.html,payroll-hr.html,poultry-industry.html,praceasy.html,privacy.html,problems-solutions.html,producer-company.html,project-report-loan.html,property-legal.html,pvt-ltd-incorporation.html,refund.html,rera-complaint.html,retainers.html,review.html,roc-annual-compliance.html,secretarial-audit.html,section-8-company.html,services.html,social-impact.html,startup-india-certificate.html,startup-india.html,startup-tax-exemption-80iac.html,startup.html,stock-audit.html,subsidy.html,succession-certificate.html,tax-calculators.html,tax-litigation.html,tds-returns.html,team.html,terms.html,tide-2-funding.html,trademark-ip.html,updates.html,videos.html,virtual-cfo.html' };
  var RTL_LANGS = ',ur,'; (function () { var p = location.pathname.split('/').filter(Boolean); if (p.length > 1 && RTL_LANGS.indexOf(',' + p[0] + ',') >= 0) document.documentElement.setAttribute('dir', 'rtl'); })();
  var live = LIVE.split(',');
  var codes = {}; for (var i = 0; i < LANGS.length; i++) codes[LANGS[i][0]] = LANGS[i];

  var parts = location.pathname.split('/').filter(Boolean);
  var cur = 'en', page = parts.length ? parts[parts.length - 1] : '';
  if (parts.length > 1 && codes[parts[0]]) cur = parts[0];
  if (!page || page.indexOf('.') < 0) page = 'index.html';

  function has(code) {
    if (code === 'en') return true;
    if (code === 'english') return (',' + EN_DONE + ',').indexOf(',' + page + ',') >= 0;
    var d = DONE[code];
    if (d == null || d === '') return true;
    return (',' + d + ',').indexOf(',' + page + ',') >= 0;
  }
  function urlFor(code) { return (code === 'en' ? '/' : '/' + code + '/') + page; }

  /* Link guard: on a translated page, a link to a page not yet translated opens the
     English page (no 404); a link to a translated page stays in the language folder.
     The click handler also covers links added later by scripts (health-check). */
  function fixLink(a) {
    if (cur === 'en' || !a || !a.getAttribute) return;
    var h = a.getAttribute('href');
    if (!h || h.indexOf(':') >= 0 || h.charAt(0) === '/' || h.charAt(0) === '#') return;
    if (h.indexOf('../') === 0) h = h.slice(3);
    var cut = h.search(/[#?]/), pg = cut < 0 ? h : h.slice(0, cut), tail = cut < 0 ? '' : h.slice(cut);
    if (!/^[A-Za-z0-9_-]+[.]html$/.test(pg)) return;
    var d = cur === 'english' ? EN_DONE : DONE[cur], ok = (d == null || d === '') || (',' + d + ',').indexOf(',' + pg + ',') >= 0;
    var want = (ok ? '/' + cur + '/' : '/') + pg + tail;
    if (a.getAttribute('href') !== want) a.setAttribute('href', want);
  }
  if (cur !== 'en') {
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (a) fixLink(a);
    }, true);
    var fixAll = function () { var as = document.querySelectorAll('a[href]'); for (var k = 0; k < as.length; k++) fixLink(as[k]); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fixAll); else fixAll();
  }

  var css = document.createElement('style');
  css.textContent = '.cga-lang{display:inline-flex;align-items:center;gap:.3rem;margin-left:auto;flex:0 0 auto}'
    + '.cga-lang select{appearance:none;background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.35);'
    + 'border-radius:4px;font:inherit;font-size:.78rem;font-weight:600;padding:.12rem 1.4rem .12rem .5rem;cursor:pointer}'
    + '.cga-lang select option{color:#111;background:#fff}'
    + '.cga-lang svg{margin-left:-1.25rem;pointer-events:none;opacity:.8}'
    + '@media(max-width:700px){.topbar .tb-left a:nth-child(3){display:none}}';
  document.head.appendChild(css);

  var box = document.createElement('div');
  box.className = 'cga-lang';
  var sel = document.createElement('select');
  sel.setAttribute('aria-label', 'Choose language / भाषा चुनें');
  var shown = 0;
  for (var j = 0; j < LANGS.length; j++) {
    var L = LANGS[j];
    if (live.indexOf(L[0]) < 0 && L[0] !== 'english') continue;
    if (!has(L[0]) && L[0] !== cur) continue;
    var o = document.createElement('option');
    o.value = L[0]; o.textContent = L[1];
    if (L[0] === cur) o.selected = true;
    sel.appendChild(o); shown++;
  }
  if (shown < 2) return;
  sel.onchange = function () {
    try { localStorage.setItem('cga_lang', sel.value); } catch (e) {}
    location.href = urlFor(sel.value);
  };
  box.appendChild(sel);
  var arrow = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  arrow.setAttribute('width', '10'); arrow.setAttribute('height', '10'); arrow.setAttribute('viewBox', '0 0 10 10');
  arrow.innerHTML = '<path d="M1 3l4 4 4-4" fill="none" stroke="#fff" stroke-width="1.6"/>';
  box.appendChild(arrow);

  function mount() {
    var bar = document.querySelector('.topbar .wrap');
    if (bar) bar.appendChild(box);
    else { box.style.position = 'fixed'; box.style.top = '8px'; box.style.right = '8px'; box.style.zIndex = 99; document.body.appendChild(box); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();

/* English pages (/english/) are for NRI clients, foreign founders and award judges: no Hinglish popups, toasts or promo strips there (24 Nov 2026). */
(function () { try { if (/^\/english\//.test(location.pathname)) { document.documentElement.setAttribute('data-site', 'english'); var st = document.createElement('style'); st.textContent = 'html[data-site=english] #cgaFest,html[data-site=english] .cpn-ov,html[data-site=english] .cgb-card,html[data-site=english] #rwChip,html[data-site=english] .cga-strip,html[data-site=english] #cgaTicker{display:none!important}'; (document.head || document.documentElement).appendChild(st); document.addEventListener('click', function (ev) { var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null; if (!a) { return; } var h = a.getAttribute('href') || ''; if (!/^[a-z0-9][a-z0-9-]*\.html([?#].*)?$/i.test(h)) { return; } var pg = h.split(/[?#]/)[0]; if ((',' + (window.CGA_EN_DONE || '') + ',').indexOf(',' + pg + ',') < 0) { a.setAttribute('href', '../' + h); } }, true); } } catch (e) {} })();
/* Accessibility: footer column titles are h4 but follow h2 sections, so screen readers saw a skipped level. Expose them as level-2 headings (24 Nov 2026). */
(function () { try { var go = function () { document.querySelectorAll('footer h4, .ft h4').forEach(function (h) { if (!h.hasAttribute('aria-level')) { h.setAttribute('aria-level', '2'); } }); document.querySelectorAll('.how-step h4').forEach(function (h) { if (!h.hasAttribute('aria-level')) { h.setAttribute('aria-level', '3'); } }); }; if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', go); } else { go(); } } catch (e) {} })();
/* Events & Webinars link next to Govt Updates in the Learn menu and footer (added 22 Nov 2026). Runs before nav polish so it gets an icon. */
(function () { try {
  var add = function (sel) { document.querySelectorAll(sel).forEach(function (x) { if (x.parentNode.querySelector('a[href$="events.html"]')) { return; } var a = document.createElement('a'); a.href = '/events.html'; a.textContent = 'Events & Webinars'; x.parentNode.insertBefore(a, x.nextSibling); }); };
  var go = function () { add('.nav-links .dropdown a[href$="govt-updates.html"]'); add('.ft-links a[href$="govt-updates.html"]'); };
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', go); } else { go(); }
} catch (e) {} })();
/* CGA nav polish (15 Nov 2026): The Firm / Founder / Learn menus get an icon and a one-line description per link (two columns on desktop when long); on phones the Services menu becomes five tappable group cards that open one at a time. */
(function () {
  try {
    if (window.__cgaNx) { return; }
    window.__cgaNx = 1;
    var seg = location.pathname.split('/').filter(Boolean);
    var EN = !(seg.length > 1 && /^(hi|pa|mr|gu|bn|te|ta|ur|kn|or|ml|as)$/.test(seg[0]));
    var I = {
      'about.html': 'M3 21h18M5 21V5l7-2 7 2v16M9 9h1M14 9h1M9 13h1M14 13h1M10 21v-4h4v4',
      'cga.html': 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3zM9 12l2 2 4-4',
      'team.html': 'M16 20v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 20v-1a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
      'clients.html': 'M3 7h18v13H3zM8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18',
      'gallery.html': 'M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
      'achievements.html': 'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 14L7 21l5-3 5 3-1.5-7',
      'careers.html': 'M12 3l10 5-10 5L2 8l10-5zM6 10.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-5.5',
      'partners.html': 'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1',
      'nj': 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1',
      'praceasy.html': 'M3 4h18v12H3zM8 20h8M12 16v4',
      'social-impact.html': 'M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z',
      'videos.html': 'M4 5h16v14H4zM10 9l5 3-5 3z',
      'insights.html': 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21a2 2 0 0 1 2-2h13M9 7h6',
      'updates.html': 'M6 16v-5a6 6 0 1 1 12 0v5l2 2H4l2-2zM10 20a2 2 0 0 0 4 0',
      'case-laws.html': 'M12 3v18M7 21h10M5 7h14M5 7l-3 7a3.5 3.5 0 0 0 6 0L5 7zM19 7l-3 7a3.5 3.5 0 0 0 6 0l-3-7z',
      'problems-solutions.html': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01',
      'compliance-calendar.html': 'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4',
      'bank-finance-news.html': 'M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18',
      'govt-updates.html': 'M5 21V4M5 4h12l-2 4 2 4H5',
      'events.html': 'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5M8 14h3M8 17h6',
      '_': 'M5 12h14M13 6l6 6-6 6'
    };
    var D = {
      'about.html': 'Firm ki kahani aur kaam ka tareeka',
      'cga.html': 'Tax aur legal, ek hi desk par',
      'team.html': 'Kaun aapka kaam sambhalta hai',
      'clients.html': 'Kin logon ke saath kaam kiya',
      'gallery.html': 'Delhi, Noida, Rohtak, Safidon',
      'achievements.html': 'Milestones aur registrations',
      'careers.html': 'Training aur jobs, poore India se',
      'partners.html': 'Banks, DSA aur professionals ke liye',
      'nj': 'Founder ka personal profile',
      'praceasy.html': 'CA firms ke liye practice software',
      'social-impact.html': 'Samaj ke liye kaam',
      'videos.html': 'Tax aur GST, aasaan bhasha mein',
      'insights.html': 'Articles aur guides',
      'updates.html': 'Roz subah tax aur compliance',
      'case-laws.html': 'ITAT, High Court, Supreme Court',
      'problems-solutions.html': 'Aam dikkatein, seedha hal',
      'compliance-calendar.html': 'Is mahine ki due dates',
      'bank-finance-news.html': 'Loan, subsidy aur RBI updates',
      'events.html': 'Seminar, webinar aur CPE events',
      'govt-updates.html': 'Central aur har state ke updates'
    };
    var PI = ['M7 3h8l4 4v14H5V3h2zM9 12h6M9 16h4', I['about.html'], 'M4 20V10M10 20V4M16 20v-8M22 20H2', I['case-laws.html'], I['team.html']];
    function svg(p) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + p + '"/></svg>'; }
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
    var st = document.createElement('style');
    st.textContent = '.nx-ic{flex:none;width:38px;height:38px;border-radius:11px;background:#e9f7fb;color:#005176;display:grid;place-items:center;transition:background .15s,color .15s}'
      + '.nx-ic svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'
      + '.nav-links .dropdown.nx a.nx-i{display:flex!important;align-items:center;justify-content:flex-start;text-align:left;gap:12px;padding:9px 10px!important;border-radius:12px;text-decoration:none;white-space:normal}'
      + '.nx-t{min-width:0;flex:1}.nx-t b{display:block;font-weight:650;color:#00293d;font-size:.93rem;line-height:1.25}'
      + '.nx-t small{display:block;color:#5b6b75;font-size:.78rem;line-height:1.3;margin-top:2px;font-weight:400}'
      + '.nav-links .dropdown.nx a.nx-i:hover{background:#f1f8fb}.nav-links .dropdown.nx a.nx-i:hover .nx-ic{background:#005176;color:#fff}'
      + '.nx-mi{display:none}'
      + '@media(min-width:1021px){.nav-links .dropdown.nx{padding:10px;border-radius:16px;min-width:300px;box-shadow:0 24px 60px -24px rgba(0,41,61,.45)}'
      + '.nav-links .dropdown.nx.nx-2{display:grid;grid-template-columns:1fr 1fr;gap:2px 6px;min-width:580px}}'
      + '@media(max-width:1020px){.cm-on .cm-pan{margin:8px 10px 0;border:1px solid #dbe8ee;border-radius:14px;background:#fff;overflow:hidden}'
      + '.cm-on .cm-pan .cm-head{display:flex;align-items:center;gap:12px;padding:12px;cursor:pointer;-webkit-tap-highlight-color:transparent}'
      + '.cm-on .cm-pan .cm-head>div{flex:1;min-width:0}'
      + '.cm-on .cm-pan .cm-head h4{margin:0;padding:0;font-size:.98rem;letter-spacing:0;text-transform:none;color:#00293d;font-weight:700}'
      + '.cm-on .cm-pan .cm-head p{display:block;margin:2px 0 0;font-size:.78rem;color:#5b6b75;line-height:1.3}'
      + '.cm-on .cm-pan .cm-head .nx-ic.nx-mi{display:grid}.cm-on .cm-pan .cm-head .nx-ch.nx-mi{display:flex}'
      + '.nx-ch{align-items:center;gap:8px;color:#5b6b75}.nx-ch i{font-style:normal;font-size:.72rem;font-weight:700;background:#e9f7fb;color:#005176;border-radius:99px;padding:2px 8px}'
      + '.nx-ch svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transition:transform .2s}.nx-open .nx-ch svg{transform:rotate(180deg)}'
      + '.cm-on .cm-pan .cm-grid{display:none;grid-template-columns:1fr;gap:0;padding:4px 6px 8px}.cm-on .cm-pan.nx-open .cm-grid{display:grid}'
      + '.cm-on .cm-pan.nx-open .cm-head{border-bottom:1px solid #eef3f6}'
      + '.nav-links .cm-on .cm-pan a.cm-l{padding:10px!important;font-size:.92rem;border-radius:10px}'
      + '.cm-on .cm-pan .cm-sub{display:block;font-size:.78rem;color:#5b6b75;font-weight:400;margin-top:1px}}';
    (document.head || document.documentElement).appendChild(st);
    function place(d) {
      if (window.innerWidth < 1021) { d.style.left = ''; d.style.right = ''; return; }
      d.style.left = ''; d.style.right = '';
      var r = d.getBoundingClientRect();
      if (r.right > window.innerWidth - 12) { d.style.left = 'auto'; d.style.right = '0'; r = d.getBoundingClientRect(); }
      if (r.left < 12) { d.style.right = (r.left - 12) + 'px'; }
    }
    function simple() {
      var dds = document.querySelectorAll('.nav-links > li > .dropdown');
      for (var i = 0; i < dds.length; i++) {
        var d = dds[i];
        if (d.className.indexOf('mega') > -1) { if (!d.getAttribute('data-px')) { d.setAttribute('data-px', '1'); (function (dd) { var li = dd.parentNode; li.addEventListener('mouseenter', function () { place(dd); }); li.addEventListener('focusin', function () { place(dd); }); })(d); } place(d); continue; }
        var as = d.querySelectorAll('a');
        if (!as.length) { continue; }
        if (d.className.indexOf('nx') < 0) {
          d.className += ' nx';
          (function (dd) { var li = dd.parentNode; li.addEventListener('mouseenter', function () { place(dd); }); li.addEventListener('focusin', function () { place(dd); }); })(d);
        }
        if (as.length > 5 && d.className.indexOf('nx-2') < 0) { d.className += ' nx-2'; }
        for (var j = 0; j < as.length; j++) {
          var a = as[j];
          if (a.querySelector('.nx-ic')) { continue; }
          var href = a.getAttribute('href') || '';
          var key = href.indexOf('neerajjain.in') > -1 ? 'nj' : href.split('#')[0].split('?')[0].split('/').pop();
          var t = String(a.textContent).replace(/\s+/g, ' ').trim();
          a.className = (a.className ? a.className + ' ' : '') + 'nx-i';
          a.innerHTML = '<span class="nx-ic">' + svg(I[key] || I._) + '</span><span class="nx-t"><b>' + esc(t) + '</b>' + (EN && D[key] ? '<small>' + D[key] + '</small>' : '') + '</span>';
        }
        place(d);
      }
    }
    function mob() {
      var mega = document.querySelector('.nav-links .dropdown.mega.cm-on');
      if (!mega) { return false; }
      var pans = mega.querySelectorAll('.cm-pan');
      for (var i = 0; i < pans.length; i++) {
        var head = pans[i].querySelector('.cm-head');
        if (!head || head.querySelector('.nx-mi')) { continue; }
        var ic = document.createElement('span');
        ic.className = 'nx-ic nx-mi';
        ic.innerHTML = svg(PI[i] || I._);
        head.insertBefore(ic, head.firstChild);
        var ch = document.createElement('span');
        ch.className = 'nx-ch nx-mi';
        ch.innerHTML = '<i>' + pans[i].querySelectorAll('a.cm-l').length + '</i>' + svg('M6 9l6 6 6-6');
        head.appendChild(ch);
        head.addEventListener('click', function (e) {
          if (window.innerWidth > 1020) { return; }
          if (e.target && e.target.closest && e.target.closest('a')) { return; }
          e.stopPropagation();
          var p = this.parentNode;
          var was = p.className.indexOf('nx-open') > -1;
          var all = p.parentNode.querySelectorAll('.cm-pan');
          for (var k = 0; k < all.length; k++) { all[k].className = all[k].className.replace(/\s*nx-open/g, ''); }
          if (!was) { p.className += ' nx-open'; }
        });
      }
      return true;
    }
    simple();
    var tries = 0;
    (function go() { if (!mob() && tries++ < 20) { setTimeout(go, 300); } })();
    setTimeout(simple, 1500);
    setTimeout(simple, 4000);
    var rsz;
    window.addEventListener('resize', function () { clearTimeout(rsz); rsz = setTimeout(function () { var a = document.querySelectorAll('.nav-links > li > .dropdown'); for (var i = 0; i < a.length; i++) { place(a[i]); } }, 150); });
  } catch (e) {}
})();

/* CGA services page polish (15 Nov 2026): on services.html the category chips move into a bar that stays under the menu while scrolling, with a live search box; each section gets a counter pill; cards lift on hover and the whole card is clickable. */
(function () {
  try {
    if (window.__cgaSv) { return; }
    window.__cgaSv = 1;
    var seg = location.pathname.split('/').filter(Boolean);
    var file = (seg.length ? seg[seg.length - 1] : '').toLowerCase();
    if (file !== 'services.html') { return; }
    var L = (seg.length > 1 && /^(hi|pa|mr|gu|bn)$/.test(seg[0])) ? seg[0] : 'en';
    var T = { en: ['Service dhundhiye: GST, trademark, notice', 'Is naam ki service nahi mili. Doosra shabd likhiye ya WhatsApp par pooch lijiye.', ' services'], hi: ['सेवा खोजें', 'इस नाम की सेवा नहीं मिली।', ''], pa: ['ਸੇਵਾ ਖੋਜੋ', 'ਇਸ ਨਾਂ ਦੀ ਸੇਵਾ ਨਹੀਂ ਮਿਲੀ।', ''], mr: ['सेवा शोधा', 'या नावाची सेवा सापडली नाही.', ''], gu: ['સેવા શોધો', 'આ નામની સેવા મળી નથી.', ''], bn: ['পরিষেবা খুঁজুন', 'এই নামের পরিষেবা পাওয়া যায়নি।', ''] }[L];
    var groups = document.querySelectorAll('.svc-grp');
    var hero = document.querySelector('.page-hero');
    var jump = document.querySelector('.svc-jump');
    if (!groups.length || !hero || !jump) { return; }
    var st = document.createElement('style');
    st.textContent = '.svc-grp{scroll-margin-top:150px}.page-hero .svc-jump{display:none}'
      + '.svc-grp .card.reveal{opacity:1!important;transform:none!important}'
      + '.svc-grp .card{position:relative;border-radius:18px;overflow:hidden;transition:transform .18s ease,box-shadow .18s ease,border-color .18s ease}'
      + '.svc-grp .card:before{content:"";position:absolute;left:0;top:0;height:3px;width:100%;background:linear-gradient(90deg,#005176,#4bbdd8);transform:scaleX(0);transform-origin:left;transition:transform .25s ease}'
      + '.svc-grp .card:hover{transform:translateY(-4px);box-shadow:0 22px 44px -26px rgba(0,41,61,.5);border-color:#bfe3ee}'
      + '.svc-grp .card:hover:before{transform:scaleX(1)}'
      + '.svc-grp .card .svc-ico{border-radius:14px;transition:transform .18s ease}.svc-grp .card:hover .svc-ico{transform:scale(1.06)}'
      + '.svc-grp .card h3 a{text-decoration:none}.svc-grp .card h3 a:before{content:"";position:absolute;left:0;top:0;right:0;bottom:0}'
      + '.svc-grp .card p a,.svc-grp .card p button{position:relative;z-index:2}'
      + '.svc-grp.sv-hide,.svc-grp .card.sv-hide{display:none!important}'
      + '.sv-n{display:inline-flex;align-items:center;gap:8px;font-size:.72rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#0e7ea0;background:#e9f7fb;border-radius:99px;padding:6px 12px;margin-bottom:10px}'
      + '.sv-n b{color:#005176}'
      + '.sv-bar{position:sticky;z-index:40;background:rgba(255,255,255,.94);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-bottom:1px solid #e3ecf1;box-shadow:0 10px 24px -22px rgba(0,41,61,.6)}'
      + '.sv-bar .sv-in{max-width:1280px;margin:0 auto;padding:10px clamp(16px,4vw,32px);display:flex;align-items:center;gap:14px}'
      + '.sv-chips{flex:1;min-width:0;display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}.sv-chips::-webkit-scrollbar{display:none}'
      + '.sv-chips a{flex:none;font-size:.84rem;font-weight:600;color:#33505d;text-decoration:none;border:1px solid #d5e3ea;border-radius:99px;padding:7px 13px;white-space:nowrap;transition:background .15s,color .15s,border-color .15s}'
      + '.sv-chips a:hover{border-color:#005176;color:#005176}.sv-chips a.on{background:#005176;border-color:#005176;color:#fff}'
      + '.sv-q{flex:none;position:relative;width:270px}.sv-q svg{position:absolute;left:13px;top:50%;margin-top:-8px;width:16px;height:16px;fill:none;stroke:#5b6b75;stroke-width:2;stroke-linecap:round}'
      + '.sv-q input{width:100%;font:inherit;font-size:.88rem;color:#00293d;background:#fff;border:1px solid #cfe0e8;border-radius:99px;padding:9px 14px 9px 36px;outline:none}.sv-q input:focus{border-color:#005176;box-shadow:0 0 0 3px rgba(75,189,216,.25)}'
      + '.sv-none{display:none;margin:40px auto;max-width:560px;text-align:center;color:#33505d;background:#f3f9fc;border:1px dashed #bfe3ee;border-radius:16px;padding:22px}'
      + '@media(max-width:760px){.sv-bar .sv-in{flex-direction:column;align-items:stretch;gap:8px;padding:8px 14px}.sv-q{width:100%;order:-1}.sv-q input{padding:7px 12px 7px 34px;font-size:.84rem}.sv-chips a{padding:5px 11px;font-size:.8rem}.svc-grp{scroll-margin-top:175px}}';
    (document.head || document.documentElement).appendChild(st);
    var bar = document.createElement('div');
    bar.className = 'sv-bar';
    var chips = '';
    var ja = jump.querySelectorAll('a');
    for (var i = 0; i < ja.length; i++) { chips += '<a href="' + ja[i].getAttribute('href') + '">' + ja[i].innerHTML + '</a>'; }
    bar.innerHTML = '<div class="sv-in"><div class="sv-chips">' + chips + '</div><label class="sv-q"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input type="search" autocomplete="off" aria-label="' + T[0] + '" placeholder="' + T[0] + '"></label></div>';
    hero.parentNode.insertBefore(bar, hero.nextSibling);
    var nav = document.querySelector('nav');
    function setTop() { var h = 0; if (nav) { var p = window.getComputedStyle(nav).position; if (p === 'sticky' || p === 'fixed') { h = nav.offsetHeight; } } bar.style.top = h + 'px'; }
    setTop();
    window.addEventListener('resize', setTop);
    var none = document.createElement('div');
    none.className = 'sv-none';
    none.textContent = T[1];
    groups[0].parentNode.appendChild(none);
    var total = groups.length;
    for (var g = 0; g < groups.length; g++) {
      var hd = groups[g].querySelector('header');
      if (hd && !hd.querySelector('.sv-n')) {
        var n = groups[g].querySelectorAll('.card').length;
        var pill = document.createElement('div');
        pill.className = 'sv-n';
        pill.innerHTML = '<b>' + (g < 9 ? '0' : '') + (g + 1) + '</b> / ' + (total < 10 ? '0' : '') + total + ' · ' + n + T[2];
        hd.insertBefore(pill, hd.firstChild);
      }
    }
    var links = bar.querySelectorAll('.sv-chips a');
    function go(e) {
      var id = (this.getAttribute('href') || '').split('#')[1];
      var el = id ? document.getElementById(id) : null;
      if (!el) { return; }
      e.preventDefault();
      var inp = bar.querySelector('input');
      if (inp.value) { inp.value = ''; filter(); }
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    for (var k = 0; k < links.length; k++) { links[k].addEventListener('click', go); }
    var ticking = false;
    function spy() {
      ticking = false;
      var line = (parseInt(bar.style.top, 10) || 0) + bar.offsetHeight + 30;
      var cur = -1;
      for (var i = 0; i < groups.length; i++) { if (groups[i].offsetParent !== null && groups[i].getBoundingClientRect().top <= line) { cur = i; } }
      for (var j = 0; j < links.length; j++) {
        var id = (links[j].getAttribute('href') || '').split('#')[1];
        var on = cur > -1 && groups[cur].id === id;
        if (on !== (links[j].className === 'on')) {
          links[j].className = on ? 'on' : '';
          if (on) { var c = links[j].parentNode; c.scrollLeft = Math.max(0, links[j].offsetLeft - c.offsetLeft - 20); }
        }
      }
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; window.setTimeout(spy, 80); } }, { passive: true });
    function filter() {
      var q = String(bar.querySelector('input').value || '').toLowerCase().replace(/\s+/g, ' ').trim();
      var shown = 0;
      for (var i = 0; i < groups.length; i++) {
        var cs = groups[i].querySelectorAll('.card');
        var vis = 0;
        for (var j = 0; j < cs.length; j++) {
          var hit = !q || String(cs[j].textContent).toLowerCase().indexOf(q) > -1;
          cs[j].className = cs[j].className.replace(/\s*sv-hide/g, '') + (hit ? '' : ' sv-hide');
          if (hit) { vis++; }
        }
        groups[i].className = groups[i].className.replace(/\s*sv-hide/g, '') + (vis ? '' : ' sv-hide');
        shown += vis;
      }
      none.style.display = shown ? 'none' : 'block';
      spy();
    }
    bar.querySelector('input').addEventListener('input', filter);
    spy();
  } catch (e) {}
})();

/* CGA enquiry buttons (14 Nov 2026): WhatsApp + Call buttons under the hero intro on service pages, and a fixed WhatsApp/Call bar on phones. Skips tool, login and payment pages. */
(function () {
  try {
    if (window.__cgaCta) { return; }
    window.__cgaCta = 1;
    var seg = location.pathname.split('/').filter(Boolean);
    var L = (seg.length > 1 && /^(hi|pa|mr|gu|bn)$/.test(seg[0])) ? seg[0] : 'en';
    var file = (seg.length ? seg[seg.length - 1] : 'index.html').toLowerCase();
    if (/^(portal|pay|engagement|review|careers|associate|partners|samvaad[a-z0-9-]*|privacy|terms|refund|contact|notice-decoder|tax-calculators|gst-2b-reconciliation|interest-late-fee-calculator|case-law-search|ais-mismatch-checker|tax-help-desk|fee-quote|book-consultation|health-check|recovery-desk|notice-cover|templates|documents-checklist|compliance-calendar|free-tools|ibsea-agm-2026|lp-[a-z0-9-]+)[.]html$/.test(file)) { return; }
    var T = { en: ['WhatsApp par baat kariye', 'Call kariye'], hi: ['WhatsApp पर बात करें', 'कॉल करें'], pa: ['WhatsApp ਉੱਤੇ ਗੱਲ ਕਰੋ', 'ਕਾਲ ਕਰੋ'], mr: ['WhatsApp वर बोला', 'कॉल करा'], gu: ['WhatsApp પર વાત કરો', 'કોલ કરો'], bn: ['WhatsApp-এ কথা বলুন', 'কল করুন'] }[L];
    var topic = String(document.title || '').split('|')[0].split(' — ')[0].split(' – ')[0].replace(/\s+/g, ' ').trim().slice(0, 60);
    var wa = 'https://wa.me/918860084000?text=' + encodeURIComponent('Namaste CGA, mujhe is baare mein baat karni hai: ' + topic);
    var tel = 'tel:+918860084000';
    var CB = { en: 'Callback maangiye', hi: 'कॉल बैक माँगें', pa: 'ਕਾਲ ਬੈਕ ਮੰਗੋ', mr: 'कॉल बॅक मागा', gu: 'કૉલ બૅક માંગો', bn: 'কল ব্যাক চান' }[L];
    var cbOpen = function () {
      if (document.getElementById('cgaCb')) { document.getElementById('cgaCb').style.display = 'flex'; return; }
      var cs = document.createElement('style');
      cs.textContent = '#cgaCb{position:fixed;inset:0;z-index:2147483600;background:rgba(0,26,40,.6);display:flex;align-items:center;justify-content:center;padding:14px}#cgaCb .bx{background:#fff;color:#13303d;border-radius:16px;max-width:380px;width:100%;padding:22px;font-family:inherit;box-shadow:0 30px 70px -20px rgba(0,0,0,.5);position:relative}#cgaCb h3{margin:0 0 4px;color:#005176;font-size:1.2rem}#cgaCb p{margin:0 0 12px;font-size:.9rem;color:#46626f}#cgaCb label{display:block;font-weight:700;font-size:.85rem;margin:10px 0 4px}#cgaCb input,#cgaCb select{width:100%;box-sizing:border-box;padding:10px;border:1px solid #b9c4cc;border-radius:8px;font-size:15px;font-family:inherit}#cgaCb button{margin-top:14px;width:100%;padding:12px;border:0;border-radius:999px;background:#005176;color:#fff;font-weight:700;font-size:1rem;cursor:pointer}#cgaCb .x{position:absolute;right:10px;top:8px;background:none;border:0;font-size:1.5rem;color:#46626f;cursor:pointer;width:auto;margin:0;padding:4px}#cgaCb .er{color:#b3261e;display:none;font-size:.85rem;margin-top:6px}#cgaCb .ok{display:none;text-align:center;padding:10px 0}#cgaCb .ok b{display:block;color:#1d7a4f;font-size:1.1rem;margin-bottom:6px}';
      document.head.appendChild(cs);
      var o = document.createElement('div');
      o.id = 'cgaCb';
      o.setAttribute('role', 'dialog');
      o.setAttribute('aria-label', 'Callback');
      o.innerHTML = '<div class="bx"><button type="button" class="x" aria-label="Band kariye">&times;</button><div class="fm"><h3>Free callback</h3><p>Number chhodiye, CGA team aapke bataye time par call karegi. Koi charge nahi.</p>'
        + '<label for="cbN">Aapka naam</label><input id="cbN" type="text" autocomplete="name">'
        + '<label for="cbM">Mobile</label><input id="cbM" type="tel" inputmode="numeric" autocomplete="tel">'
        + '<label for="cbT">Kab call karein</label><select id="cbT"><option>Jitna jaldi ho sake</option><option>Aaj dopahar (12-3)</option><option>Aaj shaam (3-7)</option><option>Kal subah (10-1)</option><option>Kal shaam (3-7)</option></select>'
        + '<label for="cbW">Kis kaam ke liye (optional)</label><input id="cbW" type="text" maxlength="200">'
        + '<input id="cbH" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">'
        + '<p class="er">Naam aur 10 digit ka mobile number daal dijiye.</p><button type="button" class="go">Callback book kariye</button>'
        + '<p style="margin:10px 0 0;font-size:.78rem">Office time: Mon-Sat, 10 AM - 7 PM. Aapka number sirf is call ke liye use hoga.</p></div>'
        + '<div class="ok"><b>Ho gaya! Team aapko call karegi.</b><span>Jaldi baat karni ho to WhatsApp par likhiye: +91 88600 84000</span></div></div>';
      document.body.appendChild(o);
      var close = function () { o.style.display = 'none'; };
      o.addEventListener('click', function (ev) { if (ev.target === o) { close(); } });
      o.querySelector('.x').addEventListener('click', close);
      o.querySelector('.go').addEventListener('click', function () {
        var v = function (id) { return String(document.getElementById(id).value || '').trim(); };
        var nm = v('cbN'), mb = v('cbM').replace(/\D/g, '');
        if (nm.length < 2 || mb.length < 10) { o.querySelector('.er').style.display = 'block'; return; }
        o.querySelector('.er').style.display = 'none';
        if (v('cbH') !== '') { return; }
        var when = v('cbT');
        var lead = { name: nm, mobile: mb, email: '', city: '', service: 'CALLBACK - ' + when, message: 'Callback: ' + when + ' | Page: ' + topic + (v('cbW') ? ' | Kaam: ' + v('cbW') : ''), page: location.pathname, at: new Date().toISOString() };
        try { fetch('https://cga.app.n8n.cloud/webhook/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead) }).catch(function () {}); } catch (x) {}
        try { if (window.gtag) { window.gtag('event', 'generate_lead', { method: 'callback' }); } } catch (x) {}
        o.querySelector('.fm').style.display = 'none';
        o.querySelector('.ok').style.display = 'block';
      });
    };
    document.addEventListener('click', function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest('[data-cga-cb]') : null;
      if (t) { ev.preventDefault(); cbOpen(); }
    });
    var st = document.createElement('style');
    st.textContent = '.cga-hcta{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0 8px}.cga-hcta a{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:12px 20px;border-radius:999px;font-weight:700;font-size:.98rem;text-decoration:none;line-height:1.2}.cga-hcta .w{background:#25D366;color:#fff}.cga-hcta .c{border:1.5px solid currentColor}.cga-mbar{display:none}@media(max-width:760px){.cga-mbar{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:70;background:#00293d;padding:10px 14px;gap:10px;align-items:center;box-shadow:0 -10px 30px -12px rgba(0,0,0,.5)}.cga-mbar .w{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;background:#25D366;color:#fff;font-weight:700;font-size:.95rem;padding:13px 14px;border-radius:999px;text-decoration:none}.cga-mbar .c{flex:none;width:48px;height:48px;border-radius:50%;background:rgba(255,255,255,.14);display:grid;place-items:center;color:#fff;text-decoration:none;font-size:1.15rem}body.cga-has-mbar{padding-bottom:70px}body.cga-has-mbar .wa-float{display:none}}';
    (document.head || document.documentElement).appendChild(st);
    var lede = document.querySelector('.tm-hero .tm-lede');
    if (lede && lede.parentNode && !lede.parentNode.querySelector('a[href*="wa.me"],a[href^="tel:"]')) {
      var h = document.createElement('div');
      h.className = 'cga-hcta';
      h.style.color = window.getComputedStyle(lede).color;
      h.innerHTML = '<a class="w" href="' + wa + '" target="_blank" rel="noopener">💬 ' + T[0] + '</a><a class="c" href="' + tel + '" style="color:inherit">📞 ' + T[1] + '</a><a class="c" href="#callback" data-cga-cb style="color:inherit">🕐 ' + CB + '</a>';
      lede.parentNode.insertBefore(h, lede.nextSibling);
    }
    if (!document.querySelector('.sticky-cta')) {
      var b = document.createElement('div');
      b.className = 'cga-mbar';
      b.innerHTML = '<a class="w" href="' + wa + '" target="_blank" rel="noopener">💬 ' + T[0] + '</a><a class="c" href="' + tel + '" aria-label="Call">📞</a><a class="c" href="#callback" data-cga-cb aria-label="' + CB + '">🕐</a>';
      document.body.appendChild(b);
      document.body.classList.add('cga-has-mbar');
    }
  } catch (e) {}
})();

/* CGA visitor analytics (first-party, no cookies, no raw IP stored).
   Sends one small beacon per page view + WhatsApp / call / pay clicks to n8n.
   Team members can exclude their own visits by opening any page with ?notrack=1 (undo: ?notrack=0). */
(function () {
  try {
    /* re-enabled 31 Dec 2026 for the daily 11:50 PM visitor report */
    var API = 'https://cga.app.n8n.cloud/webhook/cga-track';
    if (navigator.webdriver || /bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent || '')) { return; }
    var q = location.search || '';
    if (/[?&]notrack=1/.test(q)) { localStorage.setItem('cga_notrack', '1'); }
    if (/[?&]notrack=0/.test(q)) { localStorage.removeItem('cga_notrack'); }
    if (localStorage.getItem('cga_notrack') === '1') { return; }
    var rnd = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 10); };
    var vid = localStorage.getItem('cga_vid'), nv = 0;
    if (!vid) { vid = rnd(); localStorage.setItem('cga_vid', vid); nv = 1; }
    var sid = sessionStorage.getItem('cga_sid'), ns = 0;
    if (!sid) { sid = rnd(); sessionStorage.setItem('cga_sid', sid); ns = 1; }
    var n = Number(sessionStorage.getItem('cga_pv') || 0) + 1;
    sessionStorage.setItem('cga_pv', String(n));
    var p = new URLSearchParams(q);
    var ref = document.referrer || '';
    if (ref.indexOf(location.host) >= 0) { ref = ''; }
    var send = function (d) {
      d.v = vid; d.s = sid;
      try { fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d), keepalive: true }).catch(function () {}); } catch (e) {}
    };
    send({ e: 'pageview', nv: nv, ns: ns, n: n, p: location.pathname, t: (document.title || '').slice(0, 120), r: ref.slice(0, 200), us: p.get('utm_source') || '', um: p.get('utm_medium') || '', uc: p.get('utm_campaign') || '', l: navigator.language || '' });
    document.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest('a,button') : null;
      if (!a) { return; }
      var href = a.getAttribute('href') || '';
      var type = '';
      if (href.indexOf('wa.me') >= 0 || href.indexOf('whatsapp') >= 0) { type = 'whatsapp'; }
      else if (href.indexOf('tel:') === 0) { type = 'call'; }
      else if (href.indexOf('mailto:') === 0) { type = 'email'; }
      else if (a.classList.contains('cga-paybtn') || href.indexOf('pay.html') >= 0) { type = 'pay_click'; }
      if (type) { send({ e: type, ns: 0, p: location.pathname, t: (a.textContent || '').trim().slice(0, 80) }); }
    }, true);
  } catch (e) {}
})();
/* Ad conversion tracking: Meta Pixel Contact/Lead + Google Ads conversion (set CGA_AW_SEND_TO once the Ads tag label is known) */
(function () {
  try {
    var AW = window.CGA_AW_SEND_TO || 'AW-18487504160/sd0BCOD3lLgdEKDaw-9E';
    try { if (window.gtag) { window.gtag('config', 'AW-18487504160'); } } catch (x) {}
    var done = {};
    function fire(kind, meta) {
      if (done[kind]) { return; } done[kind] = 1;
      try { if (window.fbq) { window.fbq('track', kind, meta || {}); } } catch (x) {}
      try { if (AW && window.gtag) { window.gtag('event', 'conversion', { send_to: AW, value: 500, currency: 'INR' }); } } catch (x) {}
    }
    var priv = /portal|draft/.test(location.pathname);
    document.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null; if (!a || priv) { return; }
      var h = a.getAttribute('href') || '';
      if (h.indexOf('wa.me') > -1 || h.indexOf('whatsapp.com') > -1) { fire('Contact', { content_name: 'whatsapp' }); }
      else if (h.indexOf('tel:') === 0) { fire('Contact', { content_name: 'phone' }); }
    }, true);
    /* Lead: fired by the CGA lead hook only after the form actually reached our server (not on a bare submit click) */
    window.__cgaAdLead = function (name) { if (!priv) { fire('Lead', { content_name: name || location.pathname }); } };
  } catch (e) {}
})();
/* Festival greeting popup loader (assets/festival.js) */
(function () { try { if (document.getElementById('cga-fest-js')) { return; } var s = document.createElement('script'); s.id = 'cga-fest-js'; s.src = '/assets/festival.js?v=1'; s.defer = true; document.head.appendChild(s); } catch (e) {} })();

/* PracEasy links: nav, footer (added 20 Nov 2026) */
(function () { try {
  var PE = 'https://praceasy.in/portal/login', done = function () {
    if (document.getElementById('pe-ft')) { return; }
    var mk = function (id, txt) { var a = document.createElement('a'); if (id) { a.id = id; } a.href = PE; a.target = '_blank'; a.rel = 'noopener'; a.innerHTML = txt; return a; };
    document.querySelectorAll('.ft-links a[href="praceasy.html"]').forEach(function (x, i) { x.parentNode.insertBefore(mk(i ? '' : 'pe-ft', 'PracEasy Client Login &#8599;'), x.nextSibling); });
    document.querySelectorAll('.nav-links .dropdown a[href="praceasy.html"]').forEach(function (x) { x.parentNode.insertBefore(mk('', 'PracEasy Client Login &#8599;'), x.nextSibling); });
    var fb = document.querySelector('.ft-bottom .ft-legal');
    if (fb && !document.getElementById('pe-pw')) { var s = document.createElement('a'); s.id = 'pe-pw'; s.href = 'praceasy.html'; s.textContent = 'Practice managed on PracEasy'; fb.appendChild(s); }
  };
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', done); } else { done(); }
} catch (e) {} })();
/* NRI / OCI company page link in the static nav mega menu and footer (added 21 Nov 2026) */
(function () { try {
  var done = function () {
    if (document.getElementById('nri-nav') || /nri-company-registration\.html$/.test(location.pathname) && document.querySelector('a.nri-lk')) { return; }
    var mk = function (id) { var a = document.createElement('a'); if (id) { a.id = id; } a.className = 'nri-lk'; a.href = '/nri-company-registration.html'; a.textContent = 'NRI / OCI Company Setup'; return a; };
    document.querySelectorAll('.nav-links .mega-col a[href$="pvt-ltd-incorporation.html"]').forEach(function (x, i) { if (!x.parentNode.querySelector('a.nri-lk')) { x.parentNode.insertBefore(mk(i ? '' : 'nri-nav'), x.nextSibling); } });
    document.querySelectorAll('.ft-links a[href$="pvt-ltd-incorporation.html"]').forEach(function (x) { if (!x.parentNode.querySelector('a.nri-lk')) { x.parentNode.insertBefore(mk(''), x.nextSibling); } });
  };
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', done); } else { done(); }
} catch (e) {} })();
/* Lead boost loader (assets/lead-boost.js) */
(function () { try { if (document.getElementById('cga-boost-js')) { return; } var s = document.createElement('script'); s.id = 'cga-boost-js'; s.src = '/assets/lead-boost.js?v=1'; s.defer = true; document.head.appendChild(s); } catch (e) {} })();
/* Refer & Earn loader (assets/cga-rewards.js) */
(function () { try { if (document.getElementById('cga-rw-js')) { return; } var s = document.createElement('script'); s.id = 'cga-rw-js'; s.src = '/assets/cga-rewards.js?v=1'; s.defer = true; document.head.appendChild(s); } catch (e) {} })();
/* Motion layer loader (assets/cga-motion.js) */
(function () { try { if (document.getElementById('cga-motion-js')) { return; } var s = document.createElement('script'); s.id = 'cga-motion-js'; s.src = '/assets/cga-motion.js?v=3'; s.defer = true; document.head.appendChild(s); } catch (e) {} })();
