/* Combined Yachting — migrate fixed bottom navigation into existing header action menu.
   No Firebase imports, no modifications to inspection state or draft storage. */
(() => {
  'use strict';
  const targets = [
    { label: 'Dashboard', href: './index.html' },
    { label: 'Weekly', href: './weekly.html' },
    { label: 'Monthly', href: './monthly.html' }
  ];

  const styleId = 'cy-nav-inside-menu-css';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      /* Always exclude navigation from client printouts. */
      @media print {
        #cyUnifiedNavigation, .cy-navigation-menu-link { display: none !important; }
      }
      header .cy-navigation-menu-link {
        display: inline-flex; align-items: center; justify-content: center;
        min-height: 42px; padding: 9px 12px; white-space: nowrap;
        color: #fff; text-decoration: none; font-weight: 700;
        background: #1c2b40; border: 1px solid #657a92; border-radius: 9px;
        font: 700 12px/1.25 system-ui, sans-serif;
      }
      header .cy-navigation-menu-link:hover { background: #2d435e; }
      header .cy-navigation-menu-link:focus-visible { outline: 3px solid #84c8ff; outline-offset: 2px; }
      @media(max-width:767px) {
        header .cy-toolbar .actions > .cy-navigation-menu-link {
          display:flex !important; width:100% !important; min-width:0 !important;
          white-space:normal !important; padding:11px 8px !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  let complete = false;
  let attempt = 0;
  function move() {
    if (complete) return true;
    attempt++;
    // Wait for header-polish and mobile-menu.js to create the shared action toolbar.
    const actions = document.querySelector('header .cy-toolbar .actions');
    if (!actions) return false;

    const oldBar = document.getElementById('cyUnifiedNavigation');
    const oldLinks = oldBar ? Array.from(oldBar.querySelectorAll('a')) : [];
    for (const target of targets) {
      const existing = Array.from(actions.querySelectorAll('a')).some(a =>
        new URL(a.getAttribute('href') || '', location.href).pathname ===
        new URL(target.href, location.href).pathname
      );
      if (existing) continue;
      let link = oldLinks.find(a =>
        new URL(a.getAttribute('href') || '', location.href).pathname ===
        new URL(target.href, location.href).pathname
      );
      if (!link) {
        link = document.createElement('a');
        link.href = target.href;
        link.textContent = target.label;
      }
      link.removeAttribute('style');
      link.classList.add('cy-navigation-menu-link');
      link.setAttribute('aria-label', 'Go to ' + target.label);
      actions.appendChild(link);
    }
    // Removing the old element ensures no floating overlay on mobile or in PDF.
    oldBar?.remove();
    complete = true;
    return true;
  }

  function boot() {
    if (move()) return;
    let tries = 0;
    const timer = setInterval(() => {
      if (move() || ++tries > 80) clearInterval(timer);
    }, 150);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
