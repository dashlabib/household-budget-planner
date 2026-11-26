// Hearth — app entry: hash router. Renders the page for the current
// hash route, marks the active nav link, and tells the screenshot
// driver when the page is ready.

import { ROUTES } from './views.js';

const app = document.getElementById('app');

function currentRoute() {
  const hash = window.location.hash || '#/';
  const path = hash.slice(1).split('?')[0] || '/';
  return ROUTES[path] ? path : '/';
}

function render() {
  const path = currentRoute();
  const route = ROUTES[path];
  app.innerHTML = route.render();
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === path);
  });
  document.title = `Hearth — ${route.title} · Household Budget Planner`;
  if (route.bind) route.bind(render);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
