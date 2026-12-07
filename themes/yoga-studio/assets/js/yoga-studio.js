// The header's appearance control: Site default, Light or Dark, remembered in the browser ("Site default" clears it).
(() => {
  const root = document.documentElement;
  const control = document.querySelector('[data-appearance-control]');
  if (!control) return;
  control.value = root.dataset.appearance || 'site';
  control.hidden = false;
  control.addEventListener('change', () => {
    const mode = control.value;
    if (mode === 'site') delete root.dataset.appearance;
    else root.dataset.appearance = mode;
    try {
      if (mode === 'site') localStorage.removeItem('sketchfront-appearance');
      else localStorage.setItem('sketchfront-appearance', mode);
    } catch {}
  });
})();

// The menu row or the menu button, by what fits: <header data-nav-layout="wide"> when the brand and the whole menu fit
// on one line, "compact" (the phone menu) when they do not. It measures the real menu (pages, labels, logo, fonts);
// 860px and less always get the button. yoga-studio.css styles both, and a fixed width before this runs.
(() => {
  const header = document.querySelector('.site-header');
  const bar = header?.querySelector('.nav-bar');
  const brand = bar?.querySelector('.brand');
  const nav = bar?.querySelector('.nav');
  if (!header || !bar || !brand || !nav) return;
  const phone = matchMedia('(max-width: 860px)');
  const update = () => {
    if (phone.matches) { header.dataset.navLayout = 'compact'; return; }
    header.dataset.navLayout = 'wide';
    const barStyle = getComputedStyle(bar);
    const available = bar.clientWidth - parseFloat(barStyle.paddingLeft) - parseFloat(barStyle.paddingRight);
    // A wrapper without a box of its own (display: contents, e.g. a component's host element) counts by its children.
    const parts = Array.from(nav.children)
      .flatMap((part) => (getComputedStyle(part).display === 'contents' ? Array.from(part.children) : [part]))
      .filter((part) => part.getClientRects().length > 0);
    const gap = parseFloat(getComputedStyle(nav).columnGap) || 0;
    const menu = parts.reduce((width, part) => width + part.getBoundingClientRect().width, 0) + gap * Math.max(parts.length - 1, 0);
    const needed = brand.getBoundingClientRect().width + (parseFloat(barStyle.columnGap) || 0) + menu;
    if (needed > available + 0.5) header.dataset.navLayout = 'compact';
  };
  const resize = new ResizeObserver(update);
  resize.observe(bar);
  const logo = brand.querySelector('img');
  if (logo) resize.observe(logo);
  new MutationObserver(update).observe(nav, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
  document.fonts?.ready.then(update);
  update();
})();
