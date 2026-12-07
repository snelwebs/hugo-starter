(() => {
  const root = document.documentElement;
  const control = document.querySelector('[data-appearance-control]');
  if (control) {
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
  }

  const header = document.querySelector('.site-header');
  const bar = header?.querySelector('.nav-bar');
  const brand = bar?.querySelector('.brand');
  const nav = bar?.querySelector('.nav');
  if (!header || !bar || !brand || !nav) return;

  const chooseLayout = () => {
    header.dataset.navLayout = 'compact';
    if (innerWidth <= 860) return;
    header.dataset.navLayout = 'wide';
    const barStyle = getComputedStyle(bar);
    const available = bar.clientWidth - parseFloat(barStyle.paddingLeft) - parseFloat(barStyle.paddingRight);
    const controls = [...nav.children].filter((child) => !child.hidden);
    const links = controls.reduce((width, child) => width + child.getBoundingClientRect().width, 0);
    const gap = parseFloat(getComputedStyle(nav).columnGap);
    const needed = brand.getBoundingClientRect().width + parseFloat(barStyle.columnGap) + links + gap * (controls.length - 1);
    if (needed > available) header.dataset.navLayout = 'compact';
  };
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(chooseLayout);
    observer.observe(bar);
    const logo = brand.querySelector('img');
    if (logo) observer.observe(logo);
  }
  document.fonts?.ready.then(chooseLayout);
  chooseLayout();
})();
