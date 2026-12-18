(() => {
const lang = new URLSearchParams(location.search).get('lang');
const i18n={
en:['Back to the catalogue','Free · no Telegram needed','A greeting from Father Frost','Create a short video card with a synthesised Russian voice. Enter the name in Cyrillic. The name stays in your browser.','Recipient name','Name','Create a greeting','Up to 10 videos per day in this browser. Keep this tab open and visible while the video is being made.','Download video','Share video','Synthesiser licence'],
ka:['კატალოგში დაბრუნება','უფასო · Telegram არ არის საჭირო','თოვლის ბაბუის მილოცვა','შექმენით მოკლე ვიდეობარათი სინთეზირებული რუსული ხმით. შეიყვანეთ სახელი კირილიცით. სახელი არ იგზავნება სერვერზე.','მიმღების სახელი','სახელი','შექმენით მილოცვა','ამ ბრაუზერში დღეში 10 ვიდეომდე. ვიდეოს შექმნისას ჩანართი ღია დატოვეთ.','ვიდეოს ჩამოტვირთვა','ვიდეოს გაზიარება','სინთეზატორის ლიცენზია'],
hy:['Վերադառնալ ցանկին','Անվճար · Telegram պետք չէ','Շնորհավորանք Ձմեռ պապից','Ստեղծեք կարճ տեսաբացիկ՝ ռուսերեն սինթեզված ձայնով։ Անունը գրեք կիրիլիցայով։ Անունը չի ուղարկվում սերվերին։','Ստացողի անունը','Անուն','Ստեղծել շնորհավորանք','Այս դիտարկիչում՝ օրական մինչև 10 տեսանյութ։ Ստեղծման ընթացքում ներդիրը բաց պահեք։','Ներբեռնել տեսանյութը','Կիսվել տեսանյութով','Սինթեզատորի լիցենզիա']
};
if (!Object.hasOwn(i18n,lang)) return;
const t=i18n[lang], q=s=>document.querySelector(s);
document.documentElement.lang=lang; document.title=t[2]+' · EyeFrame'; q('section>a').href='../?lang='+lang;
for(const [s,i] of [['section>a',0],['.tag',1],['h1',2],['h1+p',3],['label',4],['form>button',6],['form+small',7],['#download',8],['#share',9],['small>a',10]])q(s).textContent=t[i];
q('#free-name').placeholder=t[5];
})();
