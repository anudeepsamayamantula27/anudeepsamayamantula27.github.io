/* 3D page turn between the thesis (index) and the full plan (case.html). Loaded by both pages. */
/* ===== 3D page turn between the thesis and the full plan (7 Dec) ===== */
  (function () {
    var root = document.documentElement;
    var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (RM) { root.classList.remove('xfer-pre'); try { sessionStorage.removeItem('xfer'); } catch (_) {} return; }
    var ov = document.createElement('div'); ov.className = 'xfer'; ov.setAttribute('aria-hidden', 'true');
    ov.innerHTML = '<div class="xfer-door"><span class="xfer-eb">Anudeep Gupta · One Orange Army</span><b class="xfer-t">The full plan</b></div>';
    document.body.appendChild(ov);
    var onCase = /case\.html$/.test(location.pathname);
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download')) return;
      var u; try { u = new URL(a.getAttribute('href'), location.href); } catch (_) { return; }
      if (u.origin !== location.origin || u.pathname === location.pathname) return;
      var toCase = /case\.html$/.test(u.pathname), toHome = onCase && /\/srh\/(index\.html)?$/.test(u.pathname);
      if (!toCase && !toHome) return;
      e.preventDefault();
      try { sessionStorage.setItem('xfer', '1'); sessionStorage.setItem('xfer-t', toCase ? 'The full plan' : 'Back to the thesis'); } catch (_) {}
      ov.querySelector('.xfer-t').textContent = toCase ? 'The full plan' : 'Back to the thesis';
      ov.className = 'xfer in'; root.classList.add('xfer-leaving');
      setTimeout(function () { location.href = a.href; }, 640);
    });
    var arrived = false, label = '';
    try { arrived = sessionStorage.getItem('xfer') === '1'; label = sessionStorage.getItem('xfer-t') || ''; sessionStorage.removeItem('xfer'); } catch (_) {}
    if (arrived) {
      if (label) ov.querySelector('.xfer-t').textContent = label;
      ov.className = 'xfer on'; root.classList.remove('xfer-pre');
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        ov.className = 'xfer out'; root.classList.add('xfer-arrive');
        setTimeout(function () { ov.className = 'xfer'; root.classList.remove('xfer-arrive'); }, 1000);
      }); });
    } else root.classList.remove('xfer-pre');
    addEventListener('pageshow', function (ev) { if (ev.persisted) { ov.className = 'xfer'; root.classList.remove('xfer-leaving', 'xfer-pre'); } });
  })();
