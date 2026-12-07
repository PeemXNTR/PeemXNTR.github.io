const navigation = document.getElementById('navigation');
const menu = document.getElementById('menuToggle');
const themeButton = document.getElementById('themeToggle');
const copyButton = document.getElementById('copyEmail');
const copyStatus = document.getElementById('copyStatus');
const emailLink = document.querySelector('a[href^="mailto:"]');

function setMenu(open) {
  navigation.classList.toggle('active', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', (event) => {
  const open = menu.getAttribute('aria-expanded') === 'false';
  setMenu(open);
  if (open && event.detail === 0) navigation.querySelector('a').focus();
});
document.addEventListener('click', (event) => {
  if (!event.target.closest('.nav-content') || event.target.closest('#navigation a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width: 45rem)').addEventListener('change', () => setMenu(false));

function updateTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  themeButton.setAttribute('aria-pressed', String(dark));
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).getPropertyValue('--surface').trim();
}
updateTheme(document.documentElement.dataset.theme === 'dark');
themeButton.addEventListener('click', () => {
  const dark = themeButton.getAttribute('aria-pressed') === 'false';
  updateTheme(dark);
  try { localStorage.setItem('portfolio-theme', dark ? 'dark' : 'light'); } catch {}
});

function selectEmail() {
  const range = document.createRange();
  range.selectNodeContents(emailLink.lastElementChild);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
}
copyButton.addEventListener('click', async () => {
  const email = emailLink.getAttribute('href').slice('mailto:'.length);
  let copied = false;
  try {
    await navigator.clipboard.writeText(email);
    copied = true;
  } catch {
    selectEmail();
    try { copied = document.execCommand('copy'); } catch {}
    if (copied) window.getSelection().removeAllRanges();
  }
  const english = document.documentElement.lang === 'en';
  if (copied) copyStatus.textContent = english ? 'Email copied.' : 'คัดลอกอีเมลแล้ว';
  else copyStatus.textContent = english ? 'Email selected. Use your device’s Copy command.' : 'เลือกอีเมลแล้ว กรุณาใช้คำสั่งคัดลอกของอุปกรณ์';
});
document.addEventListener('portfolio:language', () => { copyStatus.textContent = ''; });

const sectionLinks = new Map();
for (const link of navigation.querySelectorAll('a[href^="#"]')) {
  const section = document.getElementById(link.hash.slice(1));
  if (section) sectionLinks.set(section, link);
}
function markCurrentSection() {
  const headerOffset = document.querySelector('.site-header').offsetHeight + 24;
  let current;
  for (const section of sectionLinks.keys()) {
    if (section.getBoundingClientRect().top <= headerOffset) current = section;
  }
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
    current = document.getElementById('contact');
  }
  for (const [section, link] of sectionLinks) {
    if (section === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
let updateQueued = false;
function queueSectionUpdate() {
  if (updateQueued) return;
  updateQueued = true;
  requestAnimationFrame(() => { markCurrentSection(); updateQueued = false; });
}
window.addEventListener('scroll', queueSectionUpdate, { passive: true });
window.addEventListener('resize', queueSectionUpdate);
window.addEventListener('load', queueSectionUpdate);
document.addEventListener('portfolio:language', queueSectionUpdate);
markCurrentSection();
