// Reuse the portfolio's original guest cursor and CV preview, with a CV per role.
const cvParams = new URLSearchParams(location.search);
const cvRole = document.body.dataset.cvRole;
const cvLang = () => {
  let saved = '';
  try { saved = localStorage.getItem('lang'); } catch {}
  return [cvParams.get('lang'), saved, document.documentElement.lang, 'en'].find(x => ['en', 'ru'].includes(x));
};
let lang = cvLang();
const cvName = l => 'Anton-Egorov-' + cvRole + '-' + l.toUpperCase() + '.pdf';
const PROFILE = {
  guestDelay: 7,
  guestSessionKey: 'gameLabGuest:' + location.pathname + ':' + cvRole,
  cv: Object.fromEntries(['ru', 'en'].map(l => [l, '/game-lab/cv/' + cvName(l)]))
};
const PAGE = document.body.classList.contains('game-lab-home') ? 'home' : 'project';
if (cvRole && (!document.body.hasAttribute('data-cv-context') || cvParams.get('from') === 'game-lab')) {
  const cv = document.getElementById('cvTop');
  if (cv) {
    cv.hidden = false;
    cv.href = PROFILE.cv[lang];
    cv.download = cvName(lang);
    cv.setAttribute('aria-label', lang === 'ru' ? 'Скачать резюме (PDF)' : 'Download résumé (PDF)');
  }
  // Role detail pages are already English-language cases; these switches only choose CV language.
  const picker = document.getElementById('cv-language');
  if (picker) {
    picker.querySelectorAll('[data-cv-language]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.cvLanguage === lang));
      button.addEventListener('click', () => {
        const url = new URL(location.href);
        url.searchParams.set('lang', button.dataset.cvLanguage);
        try { localStorage.setItem('lang', button.dataset.cvLanguage); } catch {}
        location.assign(url.href);
      });
    });
  }
  if(document.body.classList.contains('game-lab-role')) {
    const preview = document.querySelector('.role-cv-preview');
    if(preview) {
      preview.href = PROFILE.cv[lang];
      preview.querySelector('img').src = PROFILE.cv[lang].replace(/\.pdf$/, '-full.jpg');
      const download = document.querySelector('.role-cv-download');
      download.href = PROFILE.cv[lang];
      download.download = cvName(lang);
    }
    // The portfolio cursor stays within the reserved CV rail, never covers the case text.
    const rail = document.querySelector('.role-cv-sticky');
    if(rail && matchMedia('(min-width: 1000px) and (hover: hover) and (pointer: fine)').matches &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTimeout(() => rail.classList.add('cv-arrive'), 700);
    }
  } else startGuest();
}
