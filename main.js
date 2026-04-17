import { initRouter } from './router.js';
import { render } from './views.js';

const themeBtn = document.getElementById('themeToggle');
const darkKey = 'sensoplast-theme-dark';
function applyTheme(){ const dark = localStorage.getItem(darkKey) === '1'; document.documentElement.style.setProperty('--bg', dark?'#0a0f1a':'#f7fafc'); document.documentElement.style.setProperty('--panel', dark?'#0e1622':'#ffffff'); document.documentElement.style.setProperty('--text', dark?'#e8f0ff':'#0b1020'); document.documentElement.style.setProperty('--muted', dark?'#98a6bd':'#5c6b85'); themeBtn.textContent = dark ? '🌙' : '✨'; }
themeBtn.addEventListener('click', ()=>{ const dark = localStorage.getItem(darkKey) === '1'; localStorage.setItem(darkKey, dark?'0':'1'); applyTheme(); });
applyTheme();

window.addEventListener('hashchange', ()=> localStorage.setItem('last-route', location.hash));
window.addEventListener('DOMContentLoaded', ()=>{ const last = localStorage.getItem('last-route'); if(last && !location.hash) location.hash = last; });

initRouter((route)=>{ render(route); });

