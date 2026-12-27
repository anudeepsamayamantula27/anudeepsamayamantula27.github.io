/* Devices with animations turned off get the calm version by default, plus a one-click choice to turn effects on. */
(function () {
  var mm = window.matchMedia, Q = '(prefers-reduced-motion: reduce)';
  if (!mm || !mm.call(window, Q).matches) return;
  var on = false; try { on = localStorage.getItem('fx') === 'on'; } catch (_) {}
  if (/[?&]fx=on\b/.test(location.search)) on = true;
  if (on) {
    window.matchMedia = function (q) { return mm.call(window, /prefers-reduced-motion\s*:\s*reduce/.test(q) ? 'not all' : q); };
    var fix = function () {
      [].forEach.call(document.styleSheets, function (s) {
        var rules; try { rules = s.cssRules; } catch (_) { return; }
        [].forEach.call(rules || [], function (r) { if (r.media && /prefers-reduced-motion\s*:\s*reduce/.test(r.media.mediaText)) r.media.mediaText = 'not all'; });
      });
    };
    fix(); document.addEventListener('DOMContentLoaded', fix);
  }
  document.addEventListener('DOMContentLoaded', function () {
    var b = document.createElement('div'), t = document.createElement('span'), k = document.createElement('button');
    b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Animation choice');
    b.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px 14px;justify-content:center;align-items:center;padding:9px 16px;background:#16181c;color:#eef2f6;font:500 14px/1.4 system-ui,sans-serif;position:relative;z-index:60';
    k.type = 'button'; k.style.cssText = 'font:600 14px/1.2 system-ui,sans-serif;padding:8px 14px;border-radius:999px;border:0;background:#eef2f6;color:#111;cursor:pointer';
    t.textContent = on ? 'Effects are on for this site.' : 'Animations are off on your device.';
    k.textContent = on ? 'Turn off' : 'Turn on effects';
    k.onclick = function () {
      try { if (on) localStorage.removeItem('fx'); else localStorage.setItem('fx', 'on'); } catch (_) {}
      var u = new URL(location.href); u.searchParams.delete('fx');
      var kept = false; try { kept = localStorage.getItem('fx') === 'on'; } catch (_) {}
      if (!on && !kept) u.searchParams.set('fx', 'on');
      u.hash = ''; location.replace(u.href);
    };
    b.append(t, k); document.body.insertBefore(b, document.body.firstChild);
  });
})();
