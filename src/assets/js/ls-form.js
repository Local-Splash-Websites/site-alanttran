/* VibeSite lead forms (maintained by Local Splash Deploy): submits form[data-ls-form] to the shared lead service
   (same domain, POST /v1/lead) and shows the form's success block. Without JavaScript the plain POST still works (the
   service answers with a 303). Success and error blocks: [data-ls-success] / [data-ls-error], or Duda's .dmform-success /
   .dmform-error on migrated pages. */
(function () {
  'use strict';
  function box(form, kind) {
    var scope = form.closest('[class*="dmform"]') || form.parentNode || form;
    var sel = '[data-ls-' + kind + '], .dmform-' + kind;
    return form.querySelector(sel) || (scope && scope.querySelector(sel));
  }
  document.querySelectorAll('form[data-ls-form]').forEach(function (form) {
    var ts = form.querySelector('input[name="ts"]');
    if (ts) ts.value = String(Date.now());
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var btn = form.querySelector('[type="submit"], button:not([type])');
      if (btn) btn.disabled = true;
      fetch(form.getAttribute('action') || '/v1/lead', {
        method: 'POST', headers: { 'Accept': 'application/json' }, credentials: 'same-origin',
        body: new URLSearchParams(new FormData(form))
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok && d != null && d.ok === true, message: d == null ? undefined : d.message }; });
      }).catch(function () {
        return { ok: false, message: 'That didn\u2019t work. Please try again.' };
      }).then(function (res) {
        if (btn) btn.disabled = false;
        var ok = box(form, 'success'), bad = box(form, 'error');
        if (res.ok) {
          try { document.dispatchEvent(new CustomEvent('vibesite:lead', { detail: { source: 'form' } })); } catch (e) { /* old browser */ }
          if (bad) { bad.hidden = true; bad.style.display = 'none'; }
          if (ok) { ok.hidden = false; ok.style.display = 'block'; }
          form.reset();
          form.style.display = ok && !form.contains(ok) ? 'none' : form.style.display;
          return;
        }
        if (!bad) {
          bad = document.createElement('p');
          bad.className = 'ls-form-error';
          bad.setAttribute('data-ls-error', '');
          bad.setAttribute('role', 'alert');
          form.appendChild(bad);
        }
        bad.hidden = false; bad.style.display = 'block';
        if (res.message) bad.textContent = res.message;
      });
    });
  });
})();
