/* Targeted QA fixes layered onto the first prototype without replacing its working features. */
(() => {
  'use strict';

  const originalRender = window.render;
  const norm = value => String(value || '').trim().toLocaleLowerCase();
  const lookup = value => {
    const query = norm(value);
    return (window.places || []).find(place => norm(place) === query)
      || (window.places || []).find(place => norm(place).includes(query) || query.includes(norm(place)));
  };

  // Do not suggest a direct trip unless both selected places occur on the same
  // sample route. Preserve the route's demonstrated stop order; reverse travel
  // is deliberately not inferred from unverified route data.
  window.journeyResults = function journeyResults(from, to) {
    const origin = lookup(from);
    const destination = lookup(to);
    if (!origin || !destination || norm(origin) === norm(destination)) {
      return '<div class="empty-state">Choose two different places from the suggestions to see matching sample routes.</div>';
    }
    const candidates = (window.routes || []).filter(route => {
      const a = route.stops.findIndex(stop => norm(stop) === norm(origin));
      const b = route.stops.findIndex(stop => norm(stop) === norm(destination));
      return a >= 0 && b > a;
    });
    if (!candidates.length) {
      return '<div class="empty-state">No direct sample route is shown for these places. Try a different pair. Transfers and reverse directions are not modeled in this demo.</div>';
    }
    return `<p class="small-muted">${window.tr('routeOptions')} · ${window.tr('demoShort')}</p>${candidates.slice(0, 3).map(route => {
      const fromStop = (window.stops || []).find(stop => norm(stop.name) === norm(origin));
      const toStop = (window.stops || []).find(stop => norm(stop.name) === norm(destination));
      return `<article class="journey-card"><div class="journey-top"><span class="route-pill">SAMPLE ROUTE ${route.id}</span><span class="journey-time">${route.time} · estimate</span></div><div class="journey-steps"><div><strong>Walk to:</strong> ${fromStop ? fromStop.name : origin} sample stop · walking distance not verified</div><div><strong>Board:</strong> Route ${route.id} toward ${route.to}</div><div><strong>Get off:</strong> ${toStop ? toStop.name : destination} sample stop</div></div><span class="small-muted">Illustrative only · no official schedule or live arrival data</span></article>`;
    }).join('')}`;
  };

  // Improve suggestion behavior: keyboard selection, expanded state, and a
  // persistent outside-click handler (the previous handler was one-shot).
  let outsideClickInstalled = false;
  window.bindAutocomplete = function bindAutocomplete(input) {
    const field = document.getElementById(input);
    const box = document.querySelector(`[data-suggestions="${input}"]`);
    if (!field || !box) return;
    const close = () => { box.classList.remove('open'); field.setAttribute('aria-expanded', 'false'); };
    const update = () => {
      const query = norm(field.value);
      if (!query) { close(); box.innerHTML = ''; return; }
      const matches = (window.places || []).filter(place => norm(place).includes(query)).slice(0, 6);
      box.innerHTML = matches.map(place => `<div class="suggestion" role="option" tabindex="-1" data-pick="${window.esc(place)}"><span class="suggestion-pin" aria-hidden="true">◎</span>${window.esc(place)}</div>`).join('');
      box.classList.toggle('open', matches.length > 0);
      field.setAttribute('aria-expanded', matches.length ? 'true' : 'false');
      field.setAttribute('aria-autocomplete', 'list');
    };
    field.setAttribute('aria-haspopup', 'listbox');
    field.addEventListener('input', update);
    field.addEventListener('focus', update);
    field.addEventListener('keydown', event => {
      const options = [...box.querySelectorAll('[data-pick]')];
      if (event.key === 'ArrowDown' && options.length) { event.preventDefault(); options[0].focus(); }
      if (event.key === 'Escape') close();
      if (event.key === 'Enter' && box.classList.contains('open') && options.length) {
        event.preventDefault(); field.value = options[0].dataset.pick; close();
      }
    });
    box.addEventListener('click', event => {
      const option = event.target.closest('[data-pick]');
      if (!option) return;
      field.value = option.dataset.pick;
      close();
      field.focus();
    });
    box.addEventListener('keydown', event => {
      const options = [...box.querySelectorAll('[data-pick]')];
      const index = options.indexOf(document.activeElement);
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const next = event.key === 'ArrowDown' ? Math.min(index + 1, options.length - 1) : Math.max(index - 1, 0);
        options[next]?.focus();
      } else if (event.key === 'Enter' && options[index]) {
        event.preventDefault(); field.value = options[index].dataset.pick; close(); field.focus();
      } else if (event.key === 'Escape') { close(); field.focus(); }
    });
    if (!outsideClickInstalled) {
      document.addEventListener('click', event => {
        document.querySelectorAll('.suggestions.open').forEach(openBox => {
          const owner = document.getElementById(openBox.dataset.suggestions);
          if (!openBox.contains(event.target) && owner && !owner.contains(event.target)) {
            openBox.classList.remove('open'); owner.setAttribute('aria-expanded', 'false');
          }
        });
      });
      outsideClickInstalled = true;
    }
  };

  function enhanceRenderedPage() {
    document.querySelectorAll('.nav-link').forEach(link => {
      if (link.classList.contains('active')) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    document.querySelectorAll('.location-input').forEach(field => {
      const list = document.querySelector(`[data-suggestions="${field.id}"]`);
      if (list) { list.id = `${field.id}-suggestions`; list.setAttribute('role', 'listbox'); field.setAttribute('aria-controls', list.id); field.setAttribute('aria-expanded', 'false'); }
    });
    document.querySelectorAll('.map-marker').forEach(marker => marker.setAttribute('aria-pressed', marker.querySelector('circle')?.getAttribute('r') === '10' ? 'true' : 'false'));
    const pageTitle = document.querySelector('#main h1')?.textContent?.trim();
    document.title = pageTitle ? `${pageTitle} — City Bus Phnom Penh` : 'City Bus — Phnom Penh, made easier';
    const menu = document.getElementById('mobile-menu');
    const nav = document.getElementById('main-nav');
    if (menu && nav && !menu.dataset.qaBound) {
      menu.dataset.qaBound = 'true';
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && nav.classList.contains('open')) {
          nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.focus();
        }
      });
      document.addEventListener('click', event => {
        if (nav.classList.contains('open') && !nav.contains(event.target) && !menu.contains(event.target)) {
          nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  // Patch the existing renderer after its first render; the original page
  // components and interaction handlers remain in use.
  if (typeof originalRender === 'function') {
    window.render = function enhancedRender() { originalRender(); enhanceRenderedPage(); };
    window.render();
  }

  // Capture before the original handler so theme toggles happen exactly once,
  // persist safely, and expose the current state to assistive technology.
  const themeButton = document.getElementById('theme-toggle');
  if (themeButton) {
    themeButton.addEventListener('click', event => {
      event.stopImmediatePropagation();
      document.body.classList.toggle('theme-dark');
      const dark = document.body.classList.contains('theme-dark');
      try { localStorage.setItem('citybus-theme', dark ? 'dark' : 'light'); } catch (_) { /* storage may be disabled */ }
      themeButton.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      themeButton.title = dark ? 'Switch to light theme' : 'Switch to dark theme';
    }, true);
    const dark = document.body.classList.contains('theme-dark');
    themeButton.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  }
})();
