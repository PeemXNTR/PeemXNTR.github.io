// Thai is rendered in the source so the portfolio remains readable without scripts.
const languageButton = document.getElementById('langToggle');
const localized = [];
for (const [selector, attribute] of [
  ['data-en', null],
  ['data-en-alt', 'alt'],
  ['data-en-aria-label', 'aria-label'],
  ['data-en-title', 'title'],
]) {
  for (const element of document.querySelectorAll('[' + selector + ']')) {
    localized.push({
      element,
      attribute,
      th: attribute ? element.getAttribute(attribute) : element.textContent,
      en: element.getAttribute(selector),
    });
  }
}
const pageMeta = document.querySelector('meta[name="description"]');
const thaiTitle = document.title;
const thaiDescription = pageMeta.content;

function setLanguage(language) {
  document.documentElement.lang = language;
  for (const binding of localized) {
    const value = binding[language];
    if (binding.attribute) binding.element.setAttribute(binding.attribute, value);
    else binding.element.textContent = value;
  }
  const english = language === 'en';
  const nextLanguage = english ? 'th' : 'en';
  const buttonText = languageButton.querySelector('span');
  buttonText.textContent = english ? 'ไทย' : 'EN';
  buttonText.lang = nextLanguage;
  languageButton.setAttribute('aria-label', english ? 'เปลี่ยนเป็นภาษาไทย' : 'Switch to English');
  languageButton.lang = nextLanguage;
  document.title = english ? 'Chawanakorn Nontarit | PEEMIT Portfolio' : thaiTitle;
  pageMeta.content = english
    ? 'Chawanakorn Nontarit’s IT support, web development, networking, and multimedia portfolio, with work experience and a bilingual CV.'
    : thaiDescription;
  try { localStorage.setItem('portfolio-language', language); } catch {}
  document.dispatchEvent(new CustomEvent('portfolio:language', { detail: language }));
}

let initialLanguage = 'th';
try {
  if (localStorage.getItem('portfolio-language') === 'en') initialLanguage = 'en';
} catch {}
setLanguage(initialLanguage);
languageButton.addEventListener('click', () => {
  setLanguage(document.documentElement.lang === 'th' ? 'en' : 'th');
});
