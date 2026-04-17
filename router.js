const routes = { '/':'dashboard','/samples':'samples','/upload':'upload','/settings':'settings' };
function currentRoute(){ const hash = location.hash.replace(/^#/,'') || '/'; return routes[hash]?hash:'/'; }
export function initRouter(onChange){ function update(){ onChange(currentRoute()); highlight(currentRoute()); }
  window.addEventListener('hashchange', update); document.addEventListener('DOMContentLoaded', update); update(); }
function highlight(route){ document.querySelectorAll('#nav .tab').forEach(a=>a.classList.toggle('active', a.getAttribute('data-route')===route)); }
