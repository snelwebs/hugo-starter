// Sketchfront Hugo starter: the menu closes after a click, tab panels become tabs, CMS forms post to the Websites API.
(() => {
  document.querySelectorAll('.nav a').forEach((a) => a.addEventListener('click', () => {
    const toggle = document.getElementById('nav-toggle');
    if (toggle) toggle.checked = false;
  }));

  // Tabs: [data-tabs] with .tab-panel[data-tab-title] children.
  document.querySelectorAll('[data-tabs]').forEach((box, n) => {
    const panels = [...box.querySelectorAll(':scope > .tab-panel')];
    if (panels.length < 2) return;
    const list = document.createElement('div');
    list.className = 'tab-list';
    list.setAttribute('role', 'tablist');
    panels.forEach((panel, i) => {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.id = `tab-${n}-${i}`;
      tab.textContent = panel.dataset.tabTitle || `Tab ${i + 1}`;
      tab.setAttribute('role', 'tab');
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      panel.querySelector(':scope > h3')?.remove();
      tab.addEventListener('click', () => select(i));
      list.append(tab);
    });
    panels[0].before(list);
    const select = (i) => panels.forEach((panel, j) => {
      panel.hidden = i !== j;
      list.children[j].setAttribute('aria-selected', String(i === j));
    });
    select(0);
  });

  // CMS forms: POST {api}/forms/submit, the website named in X-Auth-API-Website-Id (it stores the message).
  document.querySelectorAll('form.cms-form').forEach((form) => {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const d = form.dataset;
      const errorBox = form.querySelector('.form-error');
      form.querySelectorAll('.field-error').forEach((el) => { el.textContent = ''; });
      errorBox.textContent = '';
      const values = {};
      let missing = false;
      form.querySelectorAll('[data-field]').forEach((field) => {
        const input = field.querySelector('input, textarea, select');
        if (!input) return;
        const value = input.dataset.kind === 'check' ? input.checked : input.value.trim();
        values[field.dataset.field] = value;
        if (input.required && (value === '' || value === false)) {
          field.querySelector('.field-error').textContent = d.required;
          missing = true;
        }
      });
      if (missing) return;
      const button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      try {
        const response = await fetch(`${d.api}/forms/submit`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Auth-API-Website-Id': d.site, 'X-Content-Locale': d.locale },
          body: JSON.stringify({ uid: d.uid, revision: Number(d.revision) || 0, values, honeypot: form.elements.__website?.value || '', sourceUrl: location.href }),
        });
        const body = await response.json().catch(() => null);
        if (response.ok && body?.data) {
          if (body.data.result === 'redirect' && body.data.redirectUrl) { location.assign(body.data.redirectUrl); return; }
          const done = document.createElement('p');
          done.className = 'form-done';
          done.setAttribute('role', 'status');
          done.textContent = body.data.message || 'Thank you!';
          form.replaceWith(done);
          return;
        }
        const fieldErrors = body?.error?.fieldErrors || {};
        Object.entries(fieldErrors).forEach(([name, message]) => {
          const el = form.querySelector(`[data-field="${CSS.escape(name)}"] .field-error`);
          if (el) el.textContent = message;
        });
        errorBox.textContent = body?.error?.error || d.error;
      } catch {
        errorBox.textContent = d.error;
      } finally {
        button.disabled = false;
      }
    });
  });
})();
