(() => {
  const q = new URLSearchParams(location.search);
  let saved = '';
  try { saved = localStorage.getItem('lang') || ''; } catch {}
  const valid = x => x === 'ru' || x === 'en';
  const lang = valid(q.get('lang')) ? q.get('lang') : valid(saved) ? saved : ((navigator.language || 'ru').toLowerCase().startsWith('ru') ? 'ru' : 'en');
  document.documentElement.lang = lang;
  const picker = document.getElementById('lang');
  if (picker) {
    picker.dataset.lang = lang;
    picker.querySelectorAll('[data-l]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.l === lang));
      button.addEventListener('click', () => {
        try { localStorage.setItem('lang', button.dataset.l); localStorage.setItem('view', ''); } catch {}
        if (button.dataset.l === lang) return;
        const url = new URL(location.href);
        url.searchParams.set('lang', button.dataset.l);
        // Reload coherently so the referral modal, chat widget and novel player get the same language.
        location.assign(url.href);
      });
    });
  }
  if (valid(q.get('lang'))) try { localStorage.setItem('lang', lang); } catch {}
  if (lang === 'en') {
    document.querySelectorAll('[data-en]').forEach(node => { node.textContent = node.dataset.en; });
    for (const attr of ['aria-label', 'alt']) {
      document.querySelectorAll('[data-en-' + attr + ']').forEach(node => node.setAttribute(attr, node.getAttribute('data-en-' + attr)));
    }
    document.title = 'Anton Egorov · Design, Game Development & Advertising Production';
    const meta = {
      'meta[name="description"]': 'Anton Egorov: game assets, AI production workflows and advertising videos. Interactive case studies and contact details.',
      'meta[property="og:title"]': 'Anton Egorov · Game Development & Advertising Production',
      'meta[property="og:description"]': 'Game assets, AI workflows and marketing videos. Three roles, examples and contact details.',
    };
    for (const [selector, content] of Object.entries(meta)) document.querySelector(selector)?.setAttribute('content', content);
    document.querySelectorAll('[data-share-link]').forEach(link => {
      const url = 'https://eyeanton.github.io/game-lab/?lang=en';
      link.href = url; link.textContent = url;
    });
  }
  const cv = document.getElementById('cvTop');
  if (cv) {
    const file = 'Anton-Egorov-AI-Creative-Technologist-' + lang.toUpperCase() + '.pdf';
    cv.href = './cv/' + file; cv.download = file;
  }
})();
