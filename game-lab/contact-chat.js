/* Use the same mini-assistant and delivery endpoint as the main portfolio. */
(async () => {
  const profiles = [
    {name: 'Telegram', handle: '@EyeAnton', href: 'https://t.me/EyeAnton'},
    {name: 'Email', handle: 'leritosha@gmail.com', href: 'mailto:leritosha@gmail.com'},
  ];
  let profile = {};
  try {
    const response = await fetch('/site.json');
    if (response.ok) profile = (await response.json()).profile || {};
  } catch { /* Existing widget's mail fallback remains available. */ }
  const cv = Object.fromEntries(Object.entries(profile.cv || {}).map(([lang, href]) => [lang, new URL(href, location.origin).href]));
  window.FEEDBACK_CHAT = {
    lang: 'ru',
    endpoint: profile.chat?.endpoint || '',
    name: 'Антон Егоров',
    initials: 'AE',
    button: 'Написать мне',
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
    } },
  };
  const widget = document.createElement('script');
  widget.src = '/feedback-chat/chat.js';
  document.body.append(widget);
})();
