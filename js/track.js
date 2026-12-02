/* Britland: coleta anonima de acessos (sem cookies, sem IP guardado). Usada no site e no app.
   Grava 1 linha por visita em public.site_visits pela funcao "track": pais, cidade, aparelho, origem,
   tempo, rolagem e cliques. Respeita "Do Not Track" e nao roda nas telas do professor. */
(function () {
  'use strict';
  try {
    var P = location.pathname;
    if (/admin|payments|pagamentos|verify/.test(P) || navigator.doNotTrack === '1') return;
    var SB = 'https://isrvmwebubjcvzxkorpf.supabase.co', KEY = 'sb_publishable_cIRcz6EVh4m_rfv_e5hrEg_1-4Y92FL';
    var me = document.currentScript, area = (me && me.getAttribute('data-area')) || (/\/espanol\//.test(P) ? 'espanol' : 'app');
    var ss = window.sessionStorage, sid = null;
    try { sid = ss.getItem('bl_sid'); if (!sid) { sid = (self.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()); ss.setItem('bl_sid', sid); } } catch (e) { sid = String(Math.random()).slice(2) + Date.now(); }
    var q = new URLSearchParams(location.search), origin = '';
    try { origin = (q.get('o') || q.get('utm_source') || ss.getItem('bl_o') || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 30); if (origin) ss.setItem('bl_o', origin); } catch (e) { }
    var ref = ''; try { if (document.referrer) { var h = new URL(document.referrer).hostname.replace(/^www\./, ''); if (h && h !== location.hostname.replace(/^www\./, '')) ref = h; } } catch (e) { }
    var ua = navigator.userAgent || '';
    if (/bot|crawl|spider|headless|lighthouse|preview|facebookexternalhit/i.test(ua)) return;
    var device = /Mobi|Android|iPhone|iPad/i.test(ua) ? 'celular' : 'pc';
    var browser = /Edg\//.test(ua) ? 'Edge' : /OPR\/|Opera/.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox' : /SamsungBrowser/.test(ua) ? 'Samsung' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'outro';
    var os = /Android/.test(ua) ? 'Android' : /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'outro';
    var logged = false; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^sb-.*-auth-token$/.test(k)) { logged = true; break; } } } catch (e) { }
    var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { }
    var dur = 0, last = Date.now(), vis = !document.hidden, scroll = 0, clicks = [], sent = '';
    function tick() { var n = Date.now(); if (vis) dur += Math.round((n - last) / 1000); last = n; }
    function sc() { var d = document.documentElement, h = Math.max(d.scrollHeight - window.innerHeight, 1), p = Math.round(100 * (window.scrollY || d.scrollTop || 0) / h); if (p > scroll) scroll = Math.min(p, 100); }
    window.addEventListener('scroll', sc, { passive: true }); sc();
    document.addEventListener('visibilitychange', function () { tick(); vis = !document.hidden; if (!vis) send(true); });
    document.addEventListener('click', function (ev) {
      try {
        var t = ev.target.closest && ev.target.closest('a,button,[data-track]'); if (!t) return;
        var dt = t.getAttribute('data-track'), href = t.getAttribute('href') || '', txt = (t.textContent || t.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 40), lab;
        if (dt) lab = dt;
        else if (/wa\.me|whatsapp/i.test(href)) lab = 'whatsapp';
        else if (t.closest('#planos,.plans,.plan,[class*=plano]')) lab = 'plano: ' + txt;
        else if (/^mailto:/.test(href)) lab = 'e-mail';
        else lab = (t.id ? '#' + t.id + ' ' : '') + txt;
        if (lab && clicks.length < 60) clicks.push(lab.slice(0, 60));
      } catch (e) { }
    }, true);
    function body() { tick(); return JSON.stringify({ sid: sid, area: area, path: P.slice(0, 120), tz: tz, lang: (navigator.language || '').slice(0, 12), device: device, browser: browser, os: os, ref: ref, origin: origin, logged: logged, dur: dur, scroll: scroll, clicks: clicks }); }
    function send(end) {
      var b = body(); if (b === sent) return; sent = b;
      try {
        if (end && navigator.sendBeacon && navigator.sendBeacon(SB + '/functions/v1/track', new Blob([b], { type: 'text/plain' }))) return;
        fetch(SB + '/functions/v1/track', { method: 'POST', body: b, keepalive: true, headers: { 'content-type': 'text/plain' } }).catch(function () {
          fetch(SB + '/rest/v1/rpc/track_visit', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json', apikey: KEY, authorization: 'Bearer ' + KEY }, body: JSON.stringify({ p: JSON.parse(b) }) }).catch(function () { });
        });
      } catch (e) { }
    }
    setTimeout(function () { send(false); }, 1500);
    setInterval(function () { if (vis) send(false); }, 15000);
    window.addEventListener('pagehide', function () { send(true); });
  } catch (e) { }
})();
