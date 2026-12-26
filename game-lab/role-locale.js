// Localized role cases use the same persisted RU/EN preference as Game Lab.
(() => {
 const pairs = [
 ['Main portfolio','Основное портфолио'],['Role pages','Ролевые кейсы'],['CV language','Язык страницы'],['Language','Язык страницы'],
 ['AI Creative Technologist · Anton Egorov','AI Creative Technologist · Антон Егоров'],
 ['AI Artist · Anton Egorov','AI Artist · Антон Егоров'],['Motion Designer · Anton Egorov','Motion Designer · Антон Егоров'],
 ['Interactive portfolio for game creative production, by Anton Egorov.','Интерактивное портфолио Антона Егорова: креативный продакшн для игр.'],
 ['AI Creative Technologist · Creative production / growth tooling','AI Creative Technologist · Креативный продакшн и инструменты масштабирования'],
 ['Make creative iteration repeatable.','Превращаю творческие итерации в повторяемый процесс.'],
 ['I create graphic design, typography and visual systems. I automate repetitive production tasks to reduce time spent on technical work and improve design quality. My workflows keep artists in control of each stage and individual shot.','Создаю графический дизайн, типографику и визуальные системы. Автоматизирую повторяющиеся задачи продакшна, чтобы сократить время на техническую работу и повысить качество дизайна. В моих процессах художник контролирует каждый этап и отдельный кадр.'],
 ['Playable work','Играбельные работы'],['Try the result first','Сначала попробуйте результат'],
 ['Start a real novel, then see how an approval gate and variant planner would help a creative team.','Запустите настоящую новеллу, а затем посмотрите, как согласование этапов и планирование вариантов помогают креативной команде.'],
 ['Romance · 5 min','Романтика · 5 мин'],['Comedy · 6 min','Комедия · 6 мин'],['Thriller · 15 min','Триллер · 15 мин'],['Talk on the Plane','Разговор в самолёте'],['Stuck in the Elevator','Застряли в лифте'],['Room 313','Комната 313'],['Play now','Играть'],
 ['Open the original Visual Novels case','Открыть исходный кейс визуальных новелл'],
 ['Interactive workflow demo','Интерактивная демонстрация процесса'],['Approve first. Generate second.','Сначала согласование. Затем генерация.'],
 ['Approve a character and location, then the first frame. Changing a reference invalidates the frame. This is a simulation, not a live generation service.','Утвердите персонажа и локацию, затем первый кадр. При изменении референса согласование кадра сбрасывается. Это симуляция, а не сервис генерации.'],
 ['Approve character','Утвердить персонажа'],['Approve location','Утвердить локацию'],['Approve first frame','Утвердить первый кадр'],['Simulate video run','Симулировать генерацию видео'],['Revise character','Изменить персонажа'],
 ['Waiting for character and location approval.','Ждём согласования персонажа и локации.'],
 ['Ready for simulated video run.','Можно запустить симуляцию генерации видео.'],['References approved. Review the first frame.','Референсы утверждены. Проверьте первый кадр.'],['Simulated job queued. No model call or charge.','Задача добавлена в симуляцию. Вызова модели и списания нет.'],['Character changed. First-frame approval reset.','Персонаж изменён. Согласование первого кадра сброшено.'],
 ['Plan creative coverage','Планирование вариантов креатива'],['Hooks','Варианты начала'],['Placements','Площадки'],['Languages','Языки'],['planned outputs','запланированных вариантов'],['per language','на каждый язык'],['Planning model, not a measured business outcome.','Модель планирования, а не измеренный бизнес-результат.'],
 ['What I’ve already done','Что я уже сделал'],[': portfolio case documents 29 novels, structured dialogue and a reusable visual production flow.',': кейс описывает 29 новелл, структурированные диалоги и повторяемый процесс создания графики.'],
 ['EyeFrame workflow demo','Демонстрация процесса EyeFrame'],[': shot-level revision, human approval and reuse.',': правки отдельных кадров, согласование человеком и повторное использование.'],
 ['Built automation for Virtual Gifts and wrote team materials for producing and checking source recordings.','Автоматизировал производство Virtual Gifts и подготовил материалы для команды по созданию и проверке исходных записей.'],
 ['Ad Adaptation Lab','Лаборатория адаптации рекламы'],[': review format and language combinations.',': проверка сочетаний форматов и языков.'],
 ['A useful first task','С чего можно начать'],['Audit a repetitive step in your creative pipeline, build one reusable template with review gates, and hand it off with a short operating guide.','Провести аудит повторяющегося этапа продакшна, создать переиспользуемый шаблон с согласованием этапов и передать его команде с короткой инструкцией.'],
 ['AI Artist · Art production / stylized assets','AI Artist · Визуальный продакшн и стилизованные ассеты'],
 ['Keep a visual style consistent as the asset list grows.','Сохраняю единый визуальный стиль при росте числа ассетов.'],
 ['I develop stylized objects and visual variants, then review silhouettes, edges and small-size readability before handoff.','Создаю стилизованные объекты и визуальные варианты, затем проверяю силуэты, края и читаемость в маленьком размере перед передачей.'],
 ['Original work','Авторские работы'],['From location to key art','От локации до ключевого арта'],
 ['Scenes and character samples from the Visual Novels project. Open a piece to inspect it in full resolution.','Сцены и персонажи проекта Visual Novels. Откройте пример, чтобы рассмотреть его в полном разрешении.'],
 ['Location','Локация'],['Character','Персонаж'],['Key art','Ключевой арт'],
 ['Original visual novel location','Оригинальная локация новеллы'],['Original visual novel character','Оригинальный персонаж новеллы'],['Original visual novel key art','Оригинальный ключевой арт новеллы'],
 ['Existing portfolio assets','Ассеты из портфолио'],['Inspect at actual use sizes','Проверка в реальном размере'],
 ['Glass heart · presentation view','Стеклянное сердце · презентация'],['Glass heart','Стеклянное сердце'],['Crown','Корона'],['Panda','Панда'],['presentation view','презентация'],['64 px UI view','интерфейс, 64 px'],
 ['Asset review','Проверка ассетов'],['Switch objects, then view them at UI scale. The same silhouette has to work when the details disappear.','Выберите объект и посмотрите на него в масштабе интерфейса. Силуэт должен читаться, даже когда детали исчезают.'],
 ['Heart','Сердце'],['Presentation','Презентация'],['UI size (64 px)','Размер UI (64 px)'],
 ['Check if the contour survives the refractive highlights.','Проверьте, остаётся ли контур читаемым за бликами преломления.'],['Check if the crown points remain distinct at small size.','Проверьте, различимы ли зубцы короны в малом размере.'],['Check if the face and heart stay readable at small size.','Проверьте, читаются ли лицо и сердце в малом размере.'],
 ['These are Virtual Gifts assets. They show visual production, not shipped game art.','Это ассеты Virtual Gifts. Они демонстрируют визуальный продакшн, а не графику выпущенной игры.'],
 ['See the art in context','Посмотрите арт в контексте'],['The scenes and characters work together in an actual playable format.','Сцены и персонажи соединяются в полноценном игровом формате.'],
 [': stylized assets, background removal and export automation for web and app.',': стилизованные ассеты, удаление фона и автоматизация экспорта для веба и приложения.'],
 ['AI generation with visual review and cleanup; Blender and Photoshop in the production toolkit.','AI-генерация с визуальным контролем и обработкой; Blender и Photoshop в инструментарии продакшна.'],
 ['Design goal: consistent materials, legible silhouettes and clean export edges.','Цель: единые материалы, читаемые силуэты и чистые края при экспорте.'],
 ['Take one style reference and a brief for one asset family. Deliver a compact set of variants, a small-size QA pass and organized exports.','Взять один стилевой референс и бриф на группу ассетов. Подготовить компактный набор вариантов, проверить читаемость в малом размере и организовать экспорт.'],
 ['Motion Designer · Game marketing / user acquisition','Motion Designer · Игровой маркетинг и привлечение пользователей'],
 ['Cut more testable ads from one creative idea.','Создаю больше тестируемых рекламных вариантов из одной идеи.'],
 ['I make motion and ad variants for different placements, with safe-area checks and editing choices that hold up on mobile.','Создаю моушн и рекламные варианты для разных площадок, проверяя безопасные зоны и монтаж на мобильных экранах.'],
 ['Interactive spec','Интерактивная демонстрация'],['One master, three openings','Один мастер-ролик, три начала'],
 ['Anti-Café, original portfolio footage. Select three alternative openings. Layout guides are for preview, not exported into the video.','Антикафе, исходный ролик из портфолио. Выберите три альтернативных начала. Направляющие доступны для проверки и не экспортируются в видео.'],
 ['Build a test variant','Соберите тестовый вариант'],['Play three extracts from the original film. Compare how each opening reads in vertical, square-ish feed and widescreen crops.','Посмотрите три фрагмента исходного ролика. Сравните, как каждое начало читается в вертикальном формате, ленте и широком кадре.'],
 ['Ad hook','Начало рекламы'],['Format','Формат'],['Opening','Начало'],['Atmosphere','Атмосфера'],['Play opening','Воспроизвести начало'],['Guides on','Направляющие вкл.'],['Guides off','Направляющие выкл.'],['Opening · 16:9 output','Начало · 16:9'],
 ['Tap Play to start the preview.','Нажмите «Воспроизвести», чтобы начать просмотр.'],['Anti-Café portfolio footage','Ролик «Антикафе» из портфолио'],
 ['Creative production experience: campaigns contributed to subscriptions and creatives went through A/B testing. Marketing owned measurement.','Опыт креативного продакшна: кампании способствовали подпискам, креативы проходили A/B-тестирование. За измерение отвечал маркетинг.'],
 [': compare placements, hooks and localization.',': сравнение площадок, вариантов начала и локализаций.'],
 [': production example for pacing and photoreal AI video, not a shipped game ad.',': пример работы с темпом монтажа и фотореалистичным AI-видео, а не выпущенная игровая реклама.'],
 ['Take one approved gameplay capture and deliver three openings for testing. Adapt the chosen cut for the target placements and keep the CTA inside their safe zones.','Взять один утверждённый фрагмент геймплея и подготовить три начала для тестирования. Адаптировать выбранный монтаж под площадки и сохранить кнопку призыва в безопасной зоне.'],
 ['Remote from Armenia · Anton Egorov','Удалённо из Армении · Антон Егоров'],['CV preview','Предпросмотр CV'],['Download CV','Скачать CV'],['Open PDF','Открыть PDF'],
 ];
 const ruToEn = {
 'Для рекомендации':'For referrals',
 'Скопировать подпись и ссылку':'Copy message and link',
 'Нужен человек, который разгрузит продакшен: строю AI-пайплайны, автоматизирую вариации и оставляю контроль качества художнику.':'Looking for someone to make production more efficient: I build AI pipelines, automate variants and keep quality control with the artist.',
 'Нужен AI Artist в арт-команду: делаю стилизованные варианты ассетов и довожу их для выдачи, не оставляю сырую генерацию.':'Looking for an AI Artist for the art team: I create stylized asset variants and refine them for delivery, rather than handing off raw generations.',
 'Нужен человек в UA / creative marketing: делаю моушн, разные первые секунды и платформенные версии для тестов.':'Looking for someone in UA / creative marketing: I make motion, alternative opening seconds and platform variants for testing.'
 };
 const map = Object.fromEntries(pairs);
 let saved = ''; try { saved = localStorage.getItem('lang'); } catch {}
 const query = new URLSearchParams(location.search).get('lang');
 const language = [query,saved,(navigator.language||'en').toLowerCase().startsWith('ru')?'ru':'en'].find(x=>['en','ru'].includes(x));
 document.documentElement.lang = language;
 if (['en','ru'].includes(query)) try { localStorage.setItem('lang', language); } catch {}
 window.roleText = text => language==='ru' ? map[text] || text : ruToEn[text] || text;
 const convert = text => text.replace(/^(\s*)(.*?)(\s*)$/s,(_,before,core,after)=>before+window.roleText(core)+after);
 const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
 while(walker.nextNode()) { const n=walker.currentNode; if(!n.parentElement.closest('script,style')) n.nodeValue=convert(n.nodeValue); }
 for (const node of document.querySelectorAll('[aria-label],[alt],[title],meta[name="description"]')) for(const attr of ['aria-label','alt','title','content']) if(node.hasAttribute(attr)) node.setAttribute(attr,convert(node.getAttribute(attr)));
 document.title = window.roleText(document.title);
 if(language==='en') document.querySelectorAll('[lang="ru"]').forEach(n=>n.lang='en');
 // Carry the current language through internal role / Game Lab links.
 document.querySelectorAll('.role-switcher a,.cv-role-header .brand').forEach(a=>{const url=new URL(a.href,location.href);url.searchParams.set('lang',language);a.href=url.href;});
})();
