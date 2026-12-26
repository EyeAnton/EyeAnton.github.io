/* Use the same mini-assistant and delivery endpoint as the main portfolio. */
(async () => {
  const profiles = [
    {name: 'Telegram', handle: '@EyeAnton', href: 'https://t.me/EyeAnton'},
    {name: 'Email', handle: 'eyeantonstudio@gmail.com', href: 'mailto:eyeantonstudio@gmail.com'},
  ];
  let profile = {};
  try {
    const response = await fetch('/site.json');
    if (response.ok) profile = (await response.json()).profile || {};
  } catch { /* Existing widget's mail fallback remains available. */ }
  const lang = document.documentElement.lang === 'en' ? 'en' : 'ru';
  const role = document.body.dataset.cvRole || 'AI-Creative-Technologist';
  const cv = Object.fromEntries(['ru','en'].map(l=>[l,new URL('/game-lab/cv/Anton-Egorov-'+role+'-'+l.toUpperCase()+'.pdf',location.origin).href]));
  window.FEEDBACK_CHAT = {
    lang,
    endpoint: profile.chat?.endpoint || '',
    name: lang === 'en' ? 'Anton Egorov' : 'Антон Егоров',
    initials: 'AE',
    button: document.body.classList.contains('game-lab-role') ? (lang === 'en' ? 'Message the author' : 'Написать автору') : (lang === 'en' ? 'Message me' : 'Написать мне'),
    cv,
    channels: [
      ...(profile.channels?.length ? profile.channels : profiles),
      {name: 'WhatsApp', href: 'https://wa.me/79161946080'},
      {name: 'LinkedIn', href: 'https://www.linkedin.com/in/anton-egorov-61670a453/'},
    ],
    texts: { ru: {
      hello: 'Привет! Я мини-ассистент Антона. Чем помочь?',
      askQuestion: 'Напишите, с какой вакансией, проектом или вопросом хотите обратиться к Антону.',
      sent: 'Готово, сообщение доставлено Антону.',
    }, en: {
      hello: 'Hi! I’m Anton’s assistant. How can I help?',
      askQuestion: 'Tell me what role, project or question you’d like to discuss with Anton.',
      sent: 'Done, your message has been sent to Anton.',
    } },
  };
  const widget = document.createElement('script');
  widget.src = '/feedback-chat/chat.js';
  document.body.append(widget);
})();
